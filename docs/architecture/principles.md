# Principles

These coding standards apply to every folder: the engine, the games, and the session layer, shell and server that the multiplayer work adds. The [ECS rules](ecs/README.md) add to them for `src/engine` and `src/games`.

## Design

- **Single responsibility.** Each file, class and function has one reason to change. If you can't state its purpose in one sentence, split it.
- **Folder cohesion.** Every file in a folder is a sibling in responsibility. When that stops being true, make subfolders.
- **Open/closed.** Add behaviour by plugging in a new implementation (a new system, a new game in the registry, a new transport, a new join policy). Don't add a `switch` or `if` branch to stable, working code.
- **Small interfaces.** Each interface serves one kind of caller. No caller depends on members it doesn't use. Prefer several narrow interfaces over one broad contract.
- **Composition over inheritance.** Inheritance only for a real "is-a" relationship.
- **Depend on interfaces, not implementations,** wherever a part can be swapped (a transport, a gamepad provider, a physics model). Build the concrete parts in one place: a game's `main.ts`, or the shell.

## A pure core with orchestration around it

- The **core** is the engine and each game's simulation. It's plain data plus logic. It never touches the DOM, `window`, `navigator`, timers, storage or the network.
- **Orchestration** around it owns the clock, devices, transports, seats and menus, and calls into the core.
- This keeps the core testable without a browser, and lets it run in a Web Worker or on a server.

## Dependency direction

- **Imports only point inward.** `src/engine` imports nothing outside itself. `npm run check:engine` enforces this, and it also runs in `npm run build`.
- New layers get their rules added to the same check before they get code. See the [README](README.md) for the planned layers.
- Never break a rule to get around the check. If a dependency seems unavoidable, the design is wrong: discuss it first.

## Code

- **Never use `any`.**
- **One class, type or interface per file.**
- **Files stay under 100 lines.** Split functions and classes early.
- **No hacks and no half-finished implementations.** If a task doesn't fit the existing architecture cleanly, ask before inventing a new pattern.
- **No `try/catch` clutter in core logic.** Handle errors at the edge where they can be dealt with: a transport, a loader, the shell.

## Tests

Three layers. Each behaviour is tested at one layer only.

| Layer | What it covers | How |
|-------|----------------|-----|
| Unit | Pure logic: systems, maths, the seat state machine, join policies | Vitest under `tests/`, no DOM, no network. The default |
| Integration | Parts working together: host, clients and relay over loopback or a local socket | Vitest, everything in one process |
| End-to-end | A handful of golden paths in a real browser against the deployed stack | Added with online play; kept small |

## Dependencies and decisions

- **New dependencies are discussed first:** npm packages, services, tools. Say why they're needed and what alternatives were considered.
- **Architectural decisions are discussed first:** a new layer, a new cross-cutting pattern, a new container.

## After every change

- **Update the docs** that describe what changed, in the same change.
- **Add or update the tests** for it.
- Run `npm run build` (import check + bundle) and `npm test`.
