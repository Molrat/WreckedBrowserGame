import { EventBus } from "@/games/void-racer/events/EventBus";
import { GameState } from "@/games/void-racer/state/GameState";
import { PlayerConnectionState } from "@/games/void-racer/state/ui/StartMenuState";
import { justPressed } from "@/engine/state/input/gamepadButtons";
import { ISystem } from "@/games/void-racer/systems/ISystem";

export class StartMenuSystem implements ISystem {

    update(state: GameState, eventBus: EventBus, _dt: number): void {
        if (state.ui.openMenu != 'start') return;

        const connections = state.ui.startMenu.playerConnections;

        // Cross joins a seat into the first free slot; Triangle readies a joined seat.
        for (const seat of state.seatInputs) {
            if (!seat.connected) continue;
            const slot = connections.findIndex(pc => pc.seatId === seat.seatId);
            if (slot === -1) {
                if (justPressed(seat.current, seat.previous, 'cross')) {
                    this.connectPlayer(connections, seat.seatId, eventBus);
                }
            } else if (connections[slot].status === 'joined') {
                if (justPressed(seat.current, seat.previous, 'triangle')) {
                    this.readyPlayer(connections[slot], slot, eventBus, connections.length);
                }
            }
        }

        if (this.checkAllReady(connections)) {
            state.ui.openMenu = 'settingsMenu';
        }
    }

    private connectPlayer(connections: PlayerConnectionState[], seatId: string, eventBus: EventBus){
        const foundSlot = connections.findIndex(pc => pc.status === 'notJoined');
        if (foundSlot === -1) return;
        connections[foundSlot] = { status: 'joined', seatId };
        eventBus.emit({ type: 'StartMenuPlayerJoined', slot: foundSlot, totalSlots: connections.length });
    }

    private readyPlayer(slot: PlayerConnectionState, slotIndex: number, eventBus: EventBus, totalSlots: number){
        slot.status = 'ready';
        eventBus.emit({ type: 'StartMenuPlayerReady', slot: slotIndex, totalSlots });
    }

    private checkAllReady(connections: PlayerConnectionState[]): boolean{
        const anyReady = connections.some(pc => pc.status === 'ready');
        const anyNotReady = connections.some(pc => pc.status === 'joined');
        return anyReady && !anyNotReady;
    }
}
