Three.js 0.188.0, locally hosted from the official npm package.
Upstream: https://github.com/mrdoob/three.js
License: MIT (see LICENSE). OrbitControls import is changed to the local three.module.js.

`three.bundle.min.js` is what the site loads: only the exports listed in `entry.js`, tree-shaken and minified.
Rebuild after changing `entry.js` (rollup 3+, terser 5+):
`rollup entry.js --format es --file bundle.js && terser bundle.js --module -c passes=2 -m -o three.bundle.min.js`
