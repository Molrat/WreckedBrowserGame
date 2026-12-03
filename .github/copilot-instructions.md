# Instructions for AI assistants

Read [docs/architecture/README.md](../docs/architecture/README.md) first. It is the full, authoritative description of the architecture and its rules:

- [principles.md](../docs/architecture/principles.md): coding standards for every folder.
- [ecs/](../docs/architecture/ecs/README.md): the ECS engine (`src/engine`) and how to build a game on it (`src/games/<game>`).

When code disagrees with those docs, the docs win: don't copy the deviation, and fix it if you touch that code.

## The rules you must never break

- **ECS.** All game data lives in one plain-data state object, built only from `type`s joined with `&`. No classes or methods in state.
- **Systems** hold the logic. They find entities only through queries (`queries/X/isX.ts` + `IX.ts`) and work only on the query's interface.
- **Events are for side effects only** (sound, visual effects). Nothing that reads events may change state.
- **Renderers never call `CanvasRenderingContext2D` directly.** Add a static helper in `deviceOutput/graphics/common/` instead.
- **Imports only point inward** ([layers.md](../docs/architecture/layers.md)). `npm run check:layers` enforces this.
- **Simulation code uses `random()` and `nextId()` from `src/engine/utils`, never `Math.random()`.** Systems read input only from `state.seatInputs`.
- **Never use `any`.** One class, type or interface per file. Files under 100 lines.
- **New dependencies and architectural changes are discussed first.**
- **After every change,** update the docs and tests that cover it.
