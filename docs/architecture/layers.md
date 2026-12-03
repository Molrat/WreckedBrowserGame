# Layers

The code under `src/` is split into layers. **Imports only point inward**, towards the engine. `npm run check:layers` ([scripts/check-layers.mjs](../../scripts/check-layers.mjs)) enforces the table below and runs in `npm run build`. Keep the two in step.

| Folder | What it is | May import from |
|--------|------------|-----------------|
| `src/engine/` | The pure ECS kernel: state types, systems, physics, render APIs, the `Simulation` and the `Presentation` | `src/engine` only |
| `src/protocol/` | Messages shared by the browser and the relay server | `src/protocol` only |
| `src/session/` | Everything around a game that every game shares: lobby, seats, commands, input routing, session screens, the clock, online play. See [session/](session/README.md) and [networking/](networking/README.md) | `src/engine`, `src/protocol`, `src/session` |
| `src/session/contract/` | The types every game implements for the session | same as `src/session` |
| `src/games/<game>/` | One game: its simulation, presentation and menus | `src/engine`, `src/session/contract`, its own folder |
| `src/app/` | The shell: the one page of the site. Home, the game registry, the game canvas, the DOM menus | everything under `src/` |
| `server/src/` | The relay server (Node) | `server/src`, `src/protocol` |

A file in a folder the script doesn't know fails the check: add a rule (and a row here) before you add a new top-level folder.

## Why

- The **engine** must run anywhere: in the browser, in a Web Worker, in a test, on a server. So it knows nothing about devices, clocks, networks or players' seats.
- The **session** owns everything around the simulation that is the same for every game: when it steps, where input comes from, who is playing.
- A **game** only describes its own rules and looks. It reaches the session only through the contract, so the session never needs to know which game it runs.
- The **shell** is the composition root of the site: it builds the gamepad providers and render APIs and starts a game from the registry. It is the only layer that knows every game.
