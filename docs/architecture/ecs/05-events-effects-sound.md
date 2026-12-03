# 5. Events, visual effects and sound

Events carry **side effects that must not change the game**: sounds, particles, flashes, screen shake. Gameplay never depends on them.

```
systems ──emit──▶ EventQueue ──drain once per frame──▶ sound players
                                                    └─▶ effect renderers
```

## Defining events

The engine's events ([EngineEvent.ts](../../../src/engine/core/EngineEvent.ts)) are a discriminated union on `type`:

```ts
export type EngineEvent =
  | { type: 'ProjectileFired'; projectileType: string; position: Vector2 }
  | { type: 'HitByProjectile'; projectileType: string; position: Vector2; color: string; damage: number }
  | { type: 'Collision'; position: Vector2; impulseMagnitude: number }
  | ...;
```

A game defines its own union that **includes** `EngineEvent`, so engine systems can emit into the game's bus:

```ts
// games/<game>/events/eventTypes/GameEvent.ts
export type GameEvent =
  | EngineEvent
  | { type: 'PlayerDied'; playerId: string; placement: number; position: Vector2; color: string }
  | { type: 'CountdownTick'; step: number };
```

Rules:
- Events are `type`s, past tense, named after what happened (`PlayerDied`, `ProjectileFired`), not after the reaction (`PlayExplosionSound`).
- Put everything a listener needs **in the event**: positions in world meters, colors, ids, amounts. Listeners can't read state.
- Engine systems emit only `EngineEvent`s. Game-specific happenings get game events.

## Emitting

Systems receive an `EventBus<E>` that only has `emit`:

```ts
eventBus.emit({ type: 'ProjectileFired', projectileType: weapon.projectileType, position: origin });
```

The game loop owns the `EventQueue` (which also has `drain()`), created in `main.ts` as `new EventQueue<GameEvent>()`.

## Sound

Two kinds of player ([deviceOutput/audio/](../../../src/engine/deviceOutput/audio/)):

| Interface | Input | Use for | Example |
|-----------|-------|---------|---------|
| `ISoundPlayer<E>` | `play(events: E[])` | one-shot sounds triggered by something happening | gunshot on `ProjectileFired`, explosion on `HitByProjectile` |
| `IContinuousSoundPlayer<S>` | `play(state: S)` | sound that follows the current state | music per menu/level, engine hum that follows speed |

```ts
export class WeaponSoundPlayer implements ISoundPlayer<GameEvent> {
  constructor(private audioCache: AudioCache) {}
  play(events: GameEvent[]): void {
    for (const ev of events) {
      if (ev.type === 'ProjectileFired') this.playSound(fireSoundFor(ev.projectileType));
    }
  }
}
```

- Sound players may keep private playback state (current track, fades). That's output state, not game state.
- Continuous players only **read** state.
- Browsers block audio until a user gesture; swallow the `play()` rejection.
- Assets live in `games/<game>/assets/`. Load them once into a shared cache passed to every player.

## Visual effects

An effect renderer implements `IEffectRenderer<E>`:

```ts
export interface IEffectRenderer<E extends AnyEvent = EngineEvent> {
  render(events: E[]): void;
}
```

It gets **events only, no state**. It receives a render API through its **constructor**: `ICameraRenderAPI` for effects in the world (explosion at a world position), `IScreenRenderAPI` for UI effects (a menu slot flashing).

Because an event arrives in one frame only, an effect that lasts longer keeps its own animation list. The pattern is always **ingest → draw → prune** (from [PlayerDeathEffectRenderer.ts](../../../src/games/void-racer/deviceOutput/graphics/effects/deathExplosion/PlayerDeathEffectRenderer.ts)):

```ts
export class PlayerDeathEffectRenderer implements IEffectRenderer<GameEvent> {
  private effects: DeathExplosionEffect[] = [];   // private visual state, a `type`

  constructor(private draw: ICameraRenderAPI) {}

  render(events: GameEvent[]): void {
    const now = performance.now();
    this.ingestEvents(events, now);   // PlayerDied → push { position, color, startTime, duration, particles }
    this.renderEffects(this.draw, now); // t = (now - startTime) / duration, draw each at progress t
    this.pruneExpiredEffects(now);    // drop effects with t >= 1
  }
}
```

- Use `performance.now()` for effect timing; effects don't use game time because they aren't gameplay.
- Effects draw **after** all state rendering, so they're always on top.
- If a visual must interact with gameplay (a hitbox, a pickup, a projectile), it's not an effect. Make it an entity.

## When to use what

| You want... | Use |
|-------------|-----|
| Something that affects gameplay (damage, score, movement, spawning) | a **system** changing **state** |
| A sound when something happens | system **emits an event** → `ISoundPlayer` |
| A sound that follows a situation (music, engine hum) | `IContinuousSoundPlayer` reading state |
| A short visual when something happens | system **emits an event** → `IEffectRenderer` |
| Something always visible while a condition holds | a world or screen **renderer** reading state |
