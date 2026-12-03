# 4. Coordinates and rendering

There are two coordinate systems. Mixing them up is the most common bug.

| | **World** | **Screen** |
|---|-----------|-----------|
| Units | meters | CSS pixels on the canvas |
| Origin | anywhere; the camera decides what's visible | top-left corner of the canvas |
| **+Y points** | **up** (math orientation) | **down** (canvas orientation) |
| Angle 0 | +X (right) | +X (right) |
| Positive angle | **counterclockwise** | clockwise on screen |
| Used by | all state: positions, velocities, shapes, physics, camera | HUD, menus, overlays |
| Drawn through | `ICameraRenderAPI` from an `IRenderer` | `IScreenRenderAPI` from an `IScreenRenderer` |

## World coordinates: Y is up

All gameplay state is in world coordinates and follows normal math conventions:
- `{ x: 0, y: 1 }` is **up** on the screen. Gravity, if a game wants it, is `{ x: 0, y: -9.81 }`.
- `orientation` is in radians, counterclockwise from +X. `angleToUnitVector(0)` is `{ x: 1, y: 0 }`, `angleToUnitVector(Math.PI / 2)` is `{ x: 0, y: 1 }` (up).
- Positive `angularVelocity` turns counterclockwise. Torque is the 2D cross product `r.x * F.y - r.y * F.x`; positive means counterclockwise.
- `rotate(v, angle)` from `@/engine/math/Vector2` rotates counterclockwise.
- **Shapes** (`Physical.shape`) are polygons in the entity's local frame, in meters, around its `position`. The entity's "forward" is **local +X**: a car or a gun is drawn pointing along +X, and `orientation` rotates it.

Never flip Y in game code. The camera render API is the only place where world Y becomes screen Y:

```ts
// CameraRenderAPI.toPixelVector
x: (world.x - camLeft) * scale,
y: canvas.height - (world.y - camBottom) * scale,   // the flip
```

## The camera

`state.camera` ([Camera.ts](../../../src/engine/state/components/camera/Camera.ts)) is plain state in world units:

```ts
export type Camera = {
  position: Vector2; // center of the view, meters
  width: number;     // meters visible horizontally
  height: number;    // meters visible vertically
  velocity: Vector2; widthVelocity: number; heightVelocity: number; // smoothing state
};
```

- `scale = canvas.width / camera.width` pixels per meter. Keep `width / height` equal to `state.aspectRatio`, or the vertical scale won't match.
- `CameraSystem(config)` moves the camera every frame: it frames all entities with the `CameraTarget` component (plus a margin that grows with speed in the direction of travel) and eases toward that box with `smoothDamp`. Config (`marginMeters`, `smoothTime`, `rearMarginFraction`, `sideMarginFraction`) comes from the game.
- A game that wants a different camera writes its own camera system that sets `state.camera`. Renderers never move the camera.
- The presentation calls `cameraDraw.beginFrame(state.camera)` before world renderers, so every world draw call in a frame uses the same camera.

## Two kinds of renderer

### World renderers: `IRenderer<S>` + `ICameraRenderAPI`

```ts
export interface IRenderer<S extends EngineState = EngineState> {
  render(gameState: S, draw: ICameraRenderAPI): void;
}
```

Everything you pass in is in **world meters**; the API projects through the camera.

| Method | Notes |
|--------|-------|
| `clear()`, `fillBackground(color)` | whole canvas |
| `drawPolygon(obj: IRenderable)` | shape rotated by `orientation`, placed at `position` |
| `drawLine`, `drawArrow`, `drawLineSequence(points, color, width, usePixelCoords)` | points in meters (or pixels if the last arg is `true`) |
| `drawGrid(stepMeters, color, width)` | world-aligned grid that scrolls with the camera |
| `drawWorldText(text, pos, sizeMeters, color)` | text that scales with zoom |
| `drawText(text, pos, color, font)` | text at a world position with a fixed pixel font |
| `getWidth()`, `getHeight()` | canvas size in pixels |

**`DepthSortedRenderer`** is the default world renderer. It draws every entity that matches `isRenderable` (has `Physical`) and every `Textable` entity, sorted by `depth` / `textDepth`, lowest first. **Any entity with `Physical` is drawn automatically**; you only write a world renderer for things that are not entities (backgrounds, debug overlays, trails).

### Screen renderers: `IScreenRenderer<S>` + `IScreenRenderAPI`

```ts
export interface IScreenRenderer<S extends EngineState = EngineState> {
  render(gameState: S, draw: IScreenRenderAPI): void;
}
```

Everything is in **pixels, Y down, origin top-left**. No camera. Use for menus, HUD, countdowns, scoreboards. Lay things out relative to `draw.getWidth()` / `draw.getHeight()` so they work at any window size.

| Method | Notes |
|--------|-------|
| `clear()`, `fillBackground(color)` | whole canvas: use when the screen fully covers the world (menus) |
| `drawPolygon(obj)` | shape in pixels; `orientation` turns **clockwise** on screen because Y is down |
| `drawLine`, `drawArrow`, `drawGrid` | pixels |
| `drawText(text, pos, color, font)` | left/baseline aligned |
| `drawCenteredText(text, pos, color, font)` | centered on `pos` |
| `drawLink(text, x, y, color, font)` | underlined text, returns its `LinkRect` for hit testing |

`NeonTextDrawer.drawNeonText(draw, text, x, y, fontColor, glowColor, font, outer, middle, inner)` draws glowing centered text on the screen API.

## Rendering rules

- Renderers **read state only**. They never change state and never emit events.
- Renderers **never call `CanvasRenderingContext2D`** and never receive a `ctx`. If you need a new primitive:
  1. add a static helper class in `deviceOutput/graphics/common/` that takes `ctx` (like `PolygonDrawer`, `LineDrawer`),
  2. add a method for it to `ICameraRenderAPI` and/or `IScreenRenderAPI`,
  3. implement it in `CameraRenderAPI` (convert meters → pixels first) and/or `ScreenRenderAPI`.
  Put it in the engine if any game could use it; otherwise in `games/<game>/deviceOutput/graphics/common/`, built on the API methods.
- Repeated drawing (a car, a slot box, a controller diagram) becomes a static drawer in `common/` that takes the API, e.g. `ControllerDiagramDrawer.draw(draw, x, y)`.
- World renderers go in `deviceOutput/graphics/gameState/world/`, screen renderers in `deviceOutput/graphics/gameState/ui/`.
- The shell creates **one** `CameraRenderAPI` and **one** `ScreenRenderAPI` on the game canvas and hands both to the game (`GameCreateContext`).
