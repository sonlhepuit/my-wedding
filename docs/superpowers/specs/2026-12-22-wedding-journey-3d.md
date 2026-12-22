# Wedding journey 3D prototype — approved design

Build a reviewable local prototype of the existing map with 2D/3D modes, sharing one journey clock and selected destination. Existing GPS route stays authoritative; streetscape, buildings, people and marquees are illustrative, using local JSON, not a real scan. Use Three.js only on explicit 3D activation, preserve Leaflet and actual Google directions. No account/database work.

Visual: warm ivory diorama, burgundy details, soft shadows, roadside trees/buildings, decorated wedding car with visible groom outbound and couple returning; four guest vehicles follow without overtaking. Bride pickup and arrival pauses. Groom marquee says “LỄ THÀNH HÔN”; bride marquee “LỄ VU QUY”. Overview/follow camera and manual orbit. Keep 2D/3D stage dimensions identical. Pause hidden/offscreen, cap mobile resolution, support reduced motion and 2D fallback. Prototype includes a clearly accessible way to preview outbound/pickup/return/arrival without waiting an entire loop.

Approaches: realistic geographic mesh requires unavailable footprints/heights; chosen procedural diorama reuses real road line and supplies authored/simulated context, suited to the invitation. Do not deploy until the prototype is reviewed.
