# Wedding procession revision

User-approved scope: mirror bride venue to marked opposite side; parking at both homes; six outgoing vehicles (wedding,3sedans,2x29-seat coaches), ten returning (add2sedans,2coaches); independent lane changes/turn/parking per vehicle; groom meets bride, guests board, return unloading and walk to ceremony; usable fullscreen/orbit/pan/zoom and redesigned journey controls.

- Replace rigid convoy rotation with per-vehicle timed itineraries through site forecourts, drop-off bays, lanes and assigned parking slots. Six leave groom, four wait at bride. Route state and lead icon remain shared across2D/3D. End at parked groom site rather than teleport-loop.
- Add pure site-layout and procession actors with tests for counts, opposite venue side, finite poses, continuous individual paths, parking separation, boarding-before-departure and arrival choreography.
- Add coach model and articulated pedestrians; batch guests with instancing, distinct family palettes. Reuse existing figures for seated couple.
- Mirror bride procedural data and regenerate deterministic scene; render two marked lots and driveways, clear scenery in event areas.
- Replace chapter row with accessible scrubber and clear phase shortcuts. Real Fullscreen API with reversible fixed-layer fallback, restore scroll/parent, fit camera by bounds, damped orbit + explicit zoom controls, desktop wheel zoom and two-finger mobile scene gestures.
- Verify Node suite/build and local desktop/mobile UI including fullscreen, phase scrubbing, both venues,6/10counts, parking and people. Then deploy approved revision and verify public assets/UI.

## Verification
- Replaced the old rigid queue implementation with independent, lane-offset vehicle trajectories. Six outbound vehicles and four waiting at bride venue; ten return. 405-second scrub/replay ends with all vehicles parked.
- Shape-aware vehicle-envelope test samples the full journey every 100 ms; no intersections. Continuous-position and marquee-clearance tests pass. Actor transition continuity also covered after independent review found and fixed a welcome-phase jump.
- Full test suite passes (16 test files); Vercel build passes. Browser checked 390px mobile layout, scrubbing/boarding crowd, 2D/3D time preservation, zoom/orbit, and fullscreen fallback covering exactly 1920×1080, then restoring one map instance.
- Native Fullscreen API attempted first; browser fallback tested. No authentication, guest data, or database changes.
