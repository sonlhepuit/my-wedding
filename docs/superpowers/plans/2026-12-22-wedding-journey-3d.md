# Wedding Journey 3D Implementation Plan

> For agentic workers: use subagent-driven-development / executing-plans task by task.

**Goal:** Reviewable local 2D/3D wedding convoy with two ceremonial marquees.
**Architecture:** Leaflet and a lazily imported Three.js renderer consume one trip clock; route frame and convoy spacing are pure tested functions. Locally hosted Three.js modules; scene context in static JSON. Procedural models generated in code.
**Spec:** ../specs/2026-12-22-wedding-journey-3d.md

- [x] Models: create dist/wedding-scene-models.js, exported createVehicle(THREE,{kind,color}), createVenue(THREE,{side,title}), createTree(THREE), createBuilding(THREE,{width,depth,height,color}); vehicle group userData.wheels array, groom/bride meshes and setPassengers({groom,bride}). Forward = local +Z. Standard vehicle dimensions ~2.2 x 1.8 x 4.8.
- [x] Data: create dist/wedding-scene.json plus deterministic generator. Schema origin:[lat,lng], routes:{out:[[x,z]],back:[[x,z]]}, homes:{groom:{position:[x,z],title},bride:{...}}, buildings:[{position:[x,z],width,depth,height,color,rotation}], trees:[{position:[x,z],scale}]. Units meters, x=east, z=south. Keep road/venue clearance.
- [x] Core/integration: pure convoyFrame(ms,index) delays followers by travel-distance on current leg, supports pickup/home parking, no teleport on leg change. Add shared renderer adapter to wedding-map, mode/follow/preview controls, route loading error fallback. Tests first for route sampling, spacing, passenger phases and mode persistence.
- [x] Renderer: dist/wedding-scene.js imports local vendor modules/models, road strip from JSON, buildings/trees, venues/labels/convoy; render(frame) accepts trip elapsed and side. Lifecycle resize, render on demand when paused, context fallback/dispose.
- [x] Verify: Node tests, module syntax, base-path static build, browser desktop/mobile 2D/3D toggles, follow camera, both venue signs, outbound/return passengers, hidden/reduced motion fallback and screenshot. Fresh agent code review before delivery. Keep local prototype unpushed.

Review focus: import failure/WebGL loss leaves 2D usable; one active animation clock; no convoy overtaking or snapping at phase transitions; mobile touch scroll; paths work under /my-wedding/; no browser requests contain guest data.

## Verification and review

- All Node test files pass; scene generation deterministic, model/module syntax and diff whitespace checked.
- Fresh review found destination camera helper scope, parked vehicle overlap and mobile scroll trapping. Fixed helper scope; geometric convoyPose adds distance-spaced queues, continuous turn arcs and positive turns clear both venues. Tests cover real route each100ms, separation>=10.5sceneunits and venue distance>=25. One-finger vertical touch remains page scroll; two-finger scene rotate/zoom.
- Browser: both venue tabs update selection/directions and front-facing camera; return chapter shows couple; 2D→3D→2D retains elapsed93500ms. Mobile390px has no horizontal overflow, stage422px in both modes; desktop stage552px in both modes. Standalone preview console has no warnings/errors.
- Static base build at /my-wedding/ keeps route/data paths and local module imports correct.
- Prototype performance choice: static village geometry batched, 3D capped24fps/DPR1.25mobile, inexpensive contact shadows instead of dynamic shadow maps.
- Local review URL http://localhost:4195/journey-preview.html; integrated invitation http://localhost:4195/opened.html. Main/production untouched.
