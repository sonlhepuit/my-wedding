const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function segmentDistance(point, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dz) / (dx * dx + dz * dz || 1)));
  return distance(point, [a[0] + dx * t, a[1] + dz * t]);
}

test('illustrated scene generation is deterministic and keeps buildings clear of every road segment', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'wedding-scene-test-'));
  try {
    const output = path.join(directory, 'scene.json');
    const result = spawnSync('python3', ['scripts/generate-wedding-scene.py', '--output', output], { cwd: root, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr || 'scene generator must succeed');
    const text = fs.readFileSync(output, 'utf8');
    assert.equal(text, fs.readFileSync(path.join(root, 'dist/wedding-scene.json'), 'utf8'));
    const scene = JSON.parse(text);
    assert.equal(scene.version, 1);
    assert.equal(scene.illustration, true);
    assert.equal(scene.sceneScale, 0.3);
    assert.ok(scene.buildings.length >= 90 && scene.buildings.length <= 130);
    assert.ok(scene.trees.length >= 150 && scene.trees.length <= 220);
    const routes = Object.values(scene.routes);
    const roadDistance = point => Math.min(...routes.flatMap(route => route.slice(1).map((end, index) => segmentDistance(point, route[index], end))));
    for (const building of scene.buildings) {
      const radius = Math.hypot(building.width, building.depth) / 2 * 0.7 / scene.sceneScale;
      assert.ok(roadDistance(building.position) * scene.sceneScale >= 13 + radius * scene.sceneScale - 0.02, 'building footprint must keep clear of the exaggerated diorama road');
      assert.ok(building.height <= 13, 'rural scene must stay low rise');
      for (const home of Object.values(scene.homes)) assert.ok(distance(building.position, home.position) * scene.sceneScale >= 45);
    }
    for (const tree of scene.trees) {
      assert.ok(roadDistance(tree.position) * scene.sceneScale >= 11.4);
      for (const home of Object.values(scene.homes)) assert.ok(distance(tree.position, home.position) * scene.sceneScale >= 45);
    }
    assert.equal(scene.homes.groom.title, 'LỄ THÀNH HÔN');
    assert.equal(scene.homes.bride.title, 'LỄ VU QUY');
    // Twice the earlier 470-unit drive, dead straight for 100 units either side of both gates.
    const length = scene.routes.out.slice(1).reduce((sum, point, i) => sum + distance(scene.routes.out[i], point), 0) * scene.sceneScale - 300;
    assert.ok(length > 850, `drive is only ${length} units`);
    for (const home of Object.values(scene.homes)) {
      const c = Math.cos(home.rotation), s = Math.sin(home.rotation);
      for (const x of [-100, -50, 0, 50, 100]) {
        const point = [home.position[0] + (c * x + s * 46) / scene.sceneScale, home.position[1] + (-s * x + c * 46) / scene.sceneScale];
        assert.ok(roadDistance(point) * scene.sceneScale < 0.05, 'road bends in front of a home');
      }
    }
    assert.deepEqual(scene.routes.back[0], scene.routes.out.at(-1));
    assert.ok(scene.routes.out.every(point => point.every(Number.isFinite)));
    assert.ok(scene.origin[0] > 20 && scene.origin[0] < 21);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
