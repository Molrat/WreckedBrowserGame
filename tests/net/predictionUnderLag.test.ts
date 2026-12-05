import { describe, it, expect } from 'vitest';
import type { GameState } from '@/games/void-racer/state/GameState';
import type { GameEvent } from '@/games/void-racer/events/eventTypes/GameEvent';
import type { GamepadState } from '@/engine/state/input/GamepadState';
import type { HostToClient } from '@/session/net/HostToClient';
import type { ClientToHost } from '@/session/net/ClientToHost';
import type { RelayConnection } from '@/session/net/RelayConnection';
import type { SessionState } from '@/session/state/SessionState';
import type { ClientState } from '@/session/state/ClientState';
import type { LocalDevices } from '@/session/input/LocalDevices';
import type { PoseSnapshot } from '@/engine/deviceOutput/graphics/interpolation/PoseSnapshot';
import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { OtherSeatPrediction } from '@/session/contract/OtherSeatPrediction';
import { Simulation } from '@/engine/core/Simulation';
import { withSimulationContext } from '@/engine/core/withSimulationContext';
import { FixedStepAccumulator } from '@/engine/core/FixedStepAccumulator';
import { createNeutralGamepad } from '@/engine/state/input/createNeutralGamepad';
import { capturePoses } from '@/engine/deviceOutput/graphics/interpolation/capturePoses';
import { applyInterpolatedPoses } from '@/engine/deviceOutput/graphics/interpolation/applyInterpolatedPoses';
import { StateInitializer } from '@/games/void-racer/state/StateInitializer';
import { createSystems } from '@/games/void-racer/game/createSystems';
import { addPlayerSeat } from '@/games/void-racer/game/seats/addPlayerSeat';
import { RemoteInputStore } from '@/session/input/RemoteInputStore';
import { SnapshotEncoder } from '@/session/net/SnapshotEncoder';
import { applySnapshot } from '@/session/net/applySnapshot';
import { InputSender } from '@/session/net/InputSender';
import { packPad, unpackPad } from '@/session/net/padPacking';
import { ClientPrediction } from '@/session/net/prediction/ClientPrediction';
import { SNAPSHOT_SECONDS } from '@/session/net/HostNetwork';

// A host and a guest of Void Racer, both racing and steering all the time, joined by a link with delay and
// jitter that keeps messages in order (as TCP does). For every frame the guest draws, it compares both cars
// with where they really were at that moment of the race on the host. Set MEASURE=1 to print the numbers.

// The round's countdown (3 s, then 0.5 s of "go") holds the cars: measure after it.
const MEASURE_FROM_MS = 4000;
const SEATS = ['host-1', 'guest-1'] as const;
type Seat = typeof SEATS[number];
type Point = { x: number; y: number };
type Scenario = { oneWayMs: number; jitterMs: number; guestHz: number; seconds: number; others: OtherSeatPrediction };

function rng(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Full throttle around a circle (so the car stays on the platform), weaving, now and then a sharp flick.
function driver(seatId: string, phase: number): (t: number) => GamepadState {
  return t => {
    const flick = Math.sin(t * 0.9 + phase) > 0.95 ? 0.5 : 0;
    const x = 0.4 + Math.sin(t * 1.4 + phase) * 0.25 - flick;
    return { ...createNeutralGamepad(seatId), rightTrigger: 1, leftStick: { x: Math.round(x * 1000) / 1000, y: 0 } };
  };
}

class Link<T> {
  private queue: { at: number; message: T }[] = [];
  private last = 0;
  constructor(private readonly scenario: Scenario, private readonly random: () => number) {}
  send(now: number, message: T): void {
    const at = Math.max(this.last, now + this.scenario.oneWayMs + this.random() * this.scenario.jitterMs);
    this.last = at;
    this.queue.push({ at, message: JSON.parse(JSON.stringify(message)) as T });
  }
  receive(now: number): T[] {
    const due = this.queue.filter(m => m.at <= now);
    this.queue = this.queue.filter(m => m.at > now);
    return due.map(m => m.message);
  }
}

function carAt(entities: Identifiable[], seatId: string): Point | null {
  const car = entities.find(e => (e as { seatId?: string }).seatId === seatId) as { position: Point } | undefined;
  return car ? { ...car.position } : null;
}

const percentile = (values: number[], p: number) => [...values].sort((a, b) => a - b)[Math.floor(values.length * p)] ?? NaN;
const stats = (values: number[]) => ({ median: +percentile(values, 0.5).toFixed(3), p90: +percentile(values, 0.9).toFixed(3) });

function run(scenario: Scenario) {
  const random = rng(7);
  const simulation = new Simulation<GameState, GameEvent>(createSystems());
  const host = StateInitializer.createInitialGameState(false, 12345);
  withSimulationContext(host, () => SEATS.forEach((seatId, i) => addPlayerSeat(host, { seatId, name: seatId, colorIndex: i })));
  host.ui.openMenu = null;

  let now = 0;
  const toHost = new Link<ClientToHost>(scenario, random);
  const toGuest = new Link<HostToClient>(scenario, random);
  const remote = new RemoteInputStore();
  const encoder = new SnapshotEncoder();
  const hostClock = new FixedStepAccumulator();
  const hostDrives = driver('host-1', 0);
  const guestDrives = driver('guest-1', 1.3);
  // Per guest input seq: where both cars were after the host's first step with it. The guest's frame for that
  // input shows the same moment of the race.
  const truth = new Map<number, Record<Seat, Point | null>>();
  let hostStep = 0;
  let sinceSnapshot = 0;

  const session = { phase: 'inGame', seats: [{ seatId: 'guest-1' }] } as unknown as SessionState;
  const client = { clientId: 'g', bindings: [{ seatId: 'guest-1', deviceId: 'pad' }], pauseMenu: null } as unknown as ClientState;
  let guestPad = createNeutralGamepad('guest-1');
  const devices = { find: () => guestPad } as unknown as LocalDevices;
  const relay = { send: (m: { payload: ClientToHost }) => toHost.send(now, m.payload) } as unknown as RelayConnection;
  const sender = new InputSender(relay);
  const prediction = new ClientPrediction<GameState, GameEvent>(simulation, session, client, scenario.others);
  let guest: GameState | null = null;
  let snapshotPoses: PoseSnapshot = new Map();
  let snapshotAt = 0;
  let guestStep = 0;
  let lastSeq = 0;
  const frames: { seq: number; alpha: number; dt: number; cars: Record<Seat, Point | null> }[] = [];

  let nextHost = 0;
  let nextGuest = 0;
  while (now < scenario.seconds * 1000) {
    if (nextHost <= nextGuest) {
      // Host frame: take arrived input, step (one queued input per step), now and then send a snapshot.
      const frame = 1000 / 60 + (random() - 0.5) * 4;
      now = nextHost;
      nextHost += frame;
      for (const m of toHost.receive(now)) {
        if (m.type === 'input') remote.push('g', m.seq, m.inputs.map(p => ({ seatId: p.seatId, pad: unpackPad(p.seatId, p.pad)! })));
      }
      for (let i = hostClock.advance(frame / 1000); i > 0; i--) {
        remote.nextStep();   // as SessionSeatRouter does, which also sets only "current"
        const pads: Record<Seat, GamepadState> = { 'host-1': hostDrives(hostStep / 60), 'guest-1': remote.get('guest-1') ?? createNeutralGamepad('guest-1') };
        for (const seatId of SEATS) {
          const input = host.seatInputs.find(s => s.seatId === seatId);
          if (input) input.current = pads[seatId];
          else host.seatInputs.push({ seatId, connected: true, current: pads[seatId], previous: { ...pads[seatId] } });
        }
        simulation.step(host, hostClock.stepSeconds);
        hostStep++;
        const used = remote.inputAcks.g;
        if (used !== undefined && !truth.has(used)) truth.set(used, { 'host-1': carAt(host.entities, 'host-1'), 'guest-1': carAt(host.entities, 'guest-1') });
      }
      sinceSnapshot += frame / 1000;
      if (sinceSnapshot >= SNAPSHOT_SECONDS) {
        sinceSnapshot = 0;
        const seats = host.seatInputs.map(s => ({ seatId: s.seatId, pad: packPad(s.current), connected: true }));
        toGuest.send(now, { type: 'snapshot', snapshot: encoder.encode(host, []), inputAcks: remote.inputAcks, seats });
      }
    } else {
      // Guest frame, in the order RemoteClientLoop runs it.
      const frame = 1000 / scenario.guestHz + (random() - 0.5) * 3;
      now = nextGuest;
      nextGuest += frame;
      guestPad = guestDrives(guestStep / 60);
      const steps = sender.update(session, client, devices, frame / 1000);
      guestStep += steps.length;
      lastSeq = steps[steps.length - 1]?.seq ?? lastSeq;
      for (const m of toGuest.receive(now)) {
        if (m.type !== 'snapshot') continue;
        if (guest) snapshotPoses = capturePoses(guest.entities);
        guest ??= structuredClone(host);   // shape only: the first snapshot is a keyframe and replaces it
        applySnapshot(guest, m.snapshot);
        snapshotAt = now;
        prediction.onSnapshot(guest, m.inputAcks, m.seats);
      }
      prediction.onFrame(frame / 1000, steps, sender.alpha);
      if (!guest) continue;
      const shown = prediction.show(guest, snapshotPoses);
      const restore = applyInterpolatedPoses(guest.entities, shown.poses, Math.min(1, (now - snapshotAt) / 1000 / SNAPSHOT_SECONDS));
      if (now > MEASURE_FROM_MS) {
        frames.push({ seq: lastSeq, alpha: sender.alpha, dt: frame / 1000, cars: { 'host-1': carAt(guest.entities, 'host-1'), 'guest-1': carAt(guest.entities, 'guest-1') } });
      }
      restore();
      shown.restore();
    }
  }

  const result: Record<string, unknown> = {};
  for (const seat of SEATS) {
    // Error: the drawn car against the host's car at the same moment (between the steps of seq-1 and seq).
    const errors: number[] = [];
    for (const { seq, alpha, cars } of frames) {
      const a = truth.get(seq - 1)?.[seat];
      const b = truth.get(seq)?.[seat];
      const drawn = cars[seat];
      if (!a || !b || !drawn) continue;
      errors.push(Math.hypot(a.x + (b.x - a.x) * alpha - drawn.x, a.y + (b.y - a.y) * alpha - drawn.y));
    }
    // Smoothness: how much the drawn speed changes from one frame to the next (m/s).
    const jerks: number[] = [];
    const speeds: number[] = [];
    for (let i = 2; i < frames.length; i++) {
      const [p0, p1, p2] = [frames[i - 2].cars[seat], frames[i - 1].cars[seat], frames[i].cars[seat]];
      if (!p0 || !p1 || !p2) continue;
      const v1 = { x: (p1.x - p0.x) / frames[i - 1].dt, y: (p1.y - p0.y) / frames[i - 1].dt };
      const v2 = { x: (p2.x - p1.x) / frames[i].dt, y: (p2.y - p1.y) / frames[i].dt };
      jerks.push(Math.hypot(v2.x - v1.x, v2.y - v1.y));
      speeds.push(Math.hypot(v2.x, v2.y));
    }
    result[seat === 'guest-1' ? 'ownCar' : 'otherCar'] = { speed: +percentile(speeds, 0.5).toFixed(1), error: stats(errors), speedChange: stats(jerks) };
  }
  return result as Record<'ownCar' | 'otherCar', { speed: number; error: { median: number; p90: number }; speedChange: { median: number; p90: number } }>;
}

describe('prediction under delay and jitter', () => {
  const scenarios: Scenario[] = [
    { oneWayMs: 40, jitterMs: 20, guestHz: 60, seconds: 10, others: 'repeatInput' },
    { oneWayMs: 40, jitterMs: 20, guestHz: 144, seconds: 10, others: 'repeatInput' },
  ];
  for (const scenario of scenarios) {
    it(`draws both cars close to where they are while racing (${scenario.guestHz} Hz guest)`, () => {
      const result = run(scenario);
      if (process.env.MEASURE) console.log(JSON.stringify({ scenario, ...result }));
      expect(result.ownCar.speed).toBeGreaterThan(15);
      expect(result.otherCar.speed).toBeGreaterThan(15);
      expect(result.ownCar.error.p90).toBeLessThan(0.1);
      expect(result.otherCar.error.p90).toBeLessThan(0.5);
      expect(result.ownCar.speedChange.p90).toBeLessThan(2);
      expect(result.otherCar.speedChange.p90).toBeLessThan(2);
    });
  }

  // Neutral input guesses other cars worse while they steer; the own car is only off where they bump into it.
  it('still predicts the guest\'s own car when the game predicts other players on neutral input', () => {
    const scenario: Scenario = { oneWayMs: 40, jitterMs: 20, guestHz: 60, seconds: 10, others: 'neutralInput' };
    const result = run(scenario);
    if (process.env.MEASURE) console.log(JSON.stringify({ scenario, ...result }));
    expect(result.ownCar.error.median).toBeLessThan(0.05);
    expect(result.otherCar.error.median).toBeLessThan(1);
  });
});
