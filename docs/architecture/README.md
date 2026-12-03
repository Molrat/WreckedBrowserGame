# Architecture

Polygoniac is a set of browser games built on one engine. These docs hold the architecture and the coding standards for all of it. They are written for whoever works on the code, human or AI. **The rules here are mandatory.** When code disagrees with these docs, the docs win: don't copy the deviation, and fix it if you touch that code.

## Read first

| Doc | What it covers |
|-----|----------------|
| [principles.md](principles.md) | Coding standards that apply to every folder |
| [layers.md](layers.md) | The top-level folders and which may import which |
| [ecs/](ecs/README.md) | The ECS engine (`src/engine`) and how to build a game on it (`src/games/<game>`) |
| [session/](session/README.md) | Lobby, seats, joining, pausing and the clock: everything around a game that every game shares |

## Coming with the multiplayer work

These docs are written in the phase that introduces the code they describe.

| Doc | What it will cover | Phase |
|-----|--------------------|-------|
| `networking/` | Protocol messages, netcode, the relay server, deployment | 4 |

## Decisions so far

- **The engine stays a pure simulation kernel.** It has no clock, network, seats or menus. Orchestration lives in a separate session layer.
- **A local game is an online session with no remote players.** Joining, lobby, spectating, drop-out and reconnect are written once.
- **Online play:** the host is a player's browser and its state is authoritative. The server is a game-agnostic relay (Node + TypeScript + `ws`, in this repo).
- **No frontend framework.** Plain DOM + TypeScript for browse pages; canvas for screens driven by several gamepads.
