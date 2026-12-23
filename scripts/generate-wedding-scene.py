#!/usr/bin/env python3
"""Build an illustrated rural streetscape around the saved wedding GPS route.

No network or real building footprints are used. Re-run after updating the route;
the fixed seed makes the generated asset reviewable and reproducible.
"""

import argparse
import bisect
import json
import math
from pathlib import Path
import random


ROOT = Path(__file__).resolve().parents[1]
SEED = 20261222
SCENE_SCALE = 0.15
BUILDING_SCALE = 0.7
TREE_SCALE = 0.7
GEO_HOMES = {
    'groom': [20.191528, 106.280546],
    'bride': [20.170797, 106.266756],
}
PALETTE = ['#dcc8ad', '#c5b397', '#e5d7c2', '#beaaa4', '#bdc1a8', '#c9b9a4']


def distance(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])


def segment_distance(point, start, end):
    dx, dz = end[0] - start[0], end[1] - start[1]
    squared = dx * dx + dz * dz
    t = max(0, min(1, ((point[0] - start[0]) * dx + (point[1] - start[1]) * dz) / squared)) if squared else 0
    return distance(point, [start[0] + dx * t, start[1] + dz * t])


def road_distance(position, routes):
    return min(segment_distance(position, a, b) for route in routes.values() for a, b in zip(route, route[1:]))


def rounded(point):
    return [round(value, 3) for value in point]


def generate_scene():
    source = json.loads((ROOT / 'dist/wedding-route.json').read_text())
    origin = [sum(home[index] for home in GEO_HOMES.values()) / 2 for index in (0, 1)]
    longitude_scale = 111320 * math.cos(math.radians(origin[0]))

    def local(coords):
        return rounded([(coords[1] - origin[1]) * longitude_scale, (origin[0] - coords[0]) * 111320])

    routes = {key: [local(point) for point in source[key]['points']] for key in ('out', 'back')}
    points = routes['out']
    lengths = [0]
    for start, end in zip(points, points[1:]):
        lengths.append(lengths[-1] + distance(start, end))

    def sample(along):
        index = max(0, min(len(points) - 2, bisect.bisect_right(lengths, along) - 1))
        start, end = points[index:index + 2]
        length = lengths[index + 1] - lengths[index]
        dx, dz = (end[0] - start[0]) / length, (end[1] - start[1]) / length
        return [start[0] + dx * (along - lengths[index]), start[1] + dz * (along - lengths[index])], [dx, dz]

    homes = {}
    for key, endpoint, near in [('groom', points[0], points[1]), ('bride', points[-1], points[-2])]:
        angle = math.atan2(near[1] - endpoint[1], near[0] - endpoint[0]) + math.pi / 2
        candidates = ([endpoint[0] + math.cos(angle + offset) * 230, endpoint[1] + math.sin(angle + offset) * 230]
                      for offset in ((math.pi, 0, math.pi * 3 / 4, -math.pi * 3 / 4, math.pi / 4, -math.pi / 4) if key == 'bride' else (0, math.pi, math.pi / 4, -math.pi / 4, math.pi * 3 / 4, -math.pi * 3 / 4)))
        position = next((candidate for candidate in candidates if road_distance(candidate, routes) >= 200), None)
        if position is None:
            raise ValueError('No clear illustrated venue position near ' + key)
        homes[key] = {
            'position': rounded(position),
            'title': 'LỄ THÀNH HÔN' if key == 'groom' else 'LỄ VU QUY',
            'rotation': round(math.atan2(endpoint[0] - position[0], endpoint[1] - position[1]), 6),
            'geographicPosition': GEO_HOMES[key],
            'routeEndpoint': endpoint,
        }

    rng = random.Random(SEED)
    buildings, trees = [], []

    def candidate_position():
        center, tangent = sample(rng.uniform(24, lengths[-1] - 24))
        offset = rng.uniform(112, 330) * rng.choice((-1, 1))
        return [center[0] - tangent[1] * offset, center[1] + tangent[0] * offset], tangent

    for _ in range(20000):
        if len(buildings) == 68:
            break
        position, tangent = candidate_position()
        width, depth, height = rng.uniform(11, 20), rng.uniform(12, 25), rng.uniform(4.5, 11)
        radius = math.hypot(width, depth) / 2 * BUILDING_SCALE / SCENE_SCALE
        if road_distance(position, routes) < 100 + radius:
            continue
        if any(distance(position, home['position']) < 200 + radius for home in homes.values()):
            continue
        if any(distance(position, other['position']) < radius + math.hypot(other['width'], other['depth']) / 2 * BUILDING_SCALE / SCENE_SCALE + 12 for other in buildings):
            continue
        buildings.append({
            'position': rounded(position), 'width': round(width, 2), 'depth': round(depth, 2),
            'height': round(height, 2), 'color': rng.choice(PALETTE),
            'rotation': round(math.atan2(tangent[0], tangent[1]) + rng.uniform(-0.09, 0.09), 6),
        })

    for _ in range(20000):
        if len(trees) == 96:
            break
        position, _ = candidate_position()
        if road_distance(position, routes) < 65.01:
            continue
        if any(distance(position, home['position']) < 200.01 for home in homes.values()):
            continue
        if any(distance(position, building['position']) < math.hypot(building['width'], building['depth']) / 2 * BUILDING_SCALE / SCENE_SCALE + 25 for building in buildings):
            continue
        if any(distance(position, tree['position']) < 34 for tree in trees):
            continue
        trees.append({'position': rounded(position), 'scale': round(rng.uniform(0.85, 1.65), 3)})

    extents = [(point, 0) for route in routes.values() for point in route]
    # Renderer intentionally exaggerates models relative to the true GPS line.
    # Bounds include their rendered footprints converted back to route meters.
    extents += [(home['position'], 27 / SCENE_SCALE) for home in homes.values()]
    extents += [(building['position'], math.hypot(building['width'], building['depth']) / 2 * BUILDING_SCALE / SCENE_SCALE) for building in buildings]
    extents += [(tree['position'], 5 * tree['scale'] * TREE_SCALE / SCENE_SCALE) for tree in trees]
    bounds = {
        'min': [round(min(point[axis] - radius for point, radius in extents) - 35, 3) for axis in (0, 1)],
        'max': [round(max(point[axis] + radius for point, radius in extents) + 35, 3) for axis in (0, 1)],
    }
    scene = {
        'version': 1, 'illustration': True, 'sceneScale': SCENE_SCALE, 'units': 'meters', 'axes': {'x': 'east', 'z': 'south'},
        'origin': origin, 'roadWidth': 12, 'bounds': bounds,
        'source': {'route': 'wedding-route.json', 'provider': source['source'], 'retrieved': source['retrieved'],
                   'context': 'Procedural diorama; scenery and venue positions are illustrated, and model sizes are exaggerated relative to the true GPS route.', 'seed': SEED},
        'routes': routes, 'homes': homes, 'buildings': buildings, 'trees': trees,
    }
    validate_scene(scene)
    return scene


def validate_scene(scene):
    def finite_values(value):
        if isinstance(value, dict):
            return all(finite_values(item) for item in value.values())
        if isinstance(value, list):
            return all(finite_values(item) for item in value)
        return not isinstance(value, (int, float)) or math.isfinite(value)

    assert finite_values(scene), 'Scene must have finite coordinates and dimensions'
    assert len(scene['buildings']) == 68 and len(scene['trees']) == 96, 'Unable to place enough clear scenery'
    routes, homes = scene['routes'], scene['homes']
    for key, endpoint in [('groom', routes['out'][0]), ('bride', routes['out'][-1])]:
        assert abs(distance(homes[key]['position'], endpoint) - 230) < 0.02, 'Illustrated venue must remain 230 m from route endpoint'
        assert road_distance(homes[key]['position'], routes) >= 199.99, 'Exaggerated venue footprint must keep road clear'
    for building in scene['buildings']:
        radius = math.hypot(building['width'], building['depth']) / 2 * BUILDING_SCALE / SCENE_SCALE
        assert road_distance(building['position'], routes) >= 100 + radius - 0.02, 'Building overlaps road clearance'
        assert all(distance(building['position'], home['position']) >= 200 + radius - 0.02 for home in homes.values()), 'Building overlaps venue clearing'
    for tree in scene['trees']:
        assert road_distance(tree['position'], routes) >= 65, 'Tree overlaps road clearance'
        assert all(distance(tree['position'], home['position']) >= 200 for home in homes.values()), 'Tree overlaps venue clearing'


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=ROOT / 'dist/wedding-scene.json')
    args = parser.parse_args()
    generated = generate_scene()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(generated, ensure_ascii=False, indent=2) + '\n')
    print(f"Generated {len(generated['buildings'])} buildings and {len(generated['trees'])} trees; bounds {generated['bounds']}")
