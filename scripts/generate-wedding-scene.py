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
# Route metres to scene units. The route shape is kept; only its length on the diorama grows.
SCENE_SCALE = 0.34
# Extra scene units on the straight between the groom's gate and the first (left) turn.
GROOM_APPROACH = 180
BUILDING_SCALE = 0.7
TREE_SCALE = 0.7
# Scene units. Each site has a straight road; u runs along it towards the car park,
# z runs from the road (HOME_OFFSET) back to the marquee gate, stage and house.
HOME_OFFSET = 46
ROAD_BEYOND = 150
EVENT_AREA = {'u': (-45, 158), 'z': (-82, 78)}
ROAD_CLEARANCE = 13
CORNER_RADIUS = 20
BUILDING_COUNT, TREE_COUNT = 128, 216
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


def simplify(points, tolerance):
    """Drop GPS jitter while keeping the real bends (Douglas-Peucker)."""
    if len(points) < 3:
        return points
    index = max(range(1, len(points) - 1), key=lambda i: segment_distance(points[i], points[0], points[-1]))
    if segment_distance(points[index], points[0], points[-1]) <= tolerance:
        return [points[0], points[-1]]
    return simplify(points[:index + 1], tolerance)[:-1] + simplify(points[index:], tolerance)


def round_corners(points, radius):
    result = [points[0]]
    for before, corner, after in zip(points, points[1:], points[2:]):
        reach = min(radius, distance(before, corner) * 0.48, distance(corner, after) * 0.48)
        start = [corner[k] + (before[k] - corner[k]) * reach / distance(before, corner) for k in (0, 1)]
        end = [corner[k] + (after[k] - corner[k]) * reach / distance(corner, after) for k in (0, 1)]
        for step in range(13):
            t = step / 12
            result.append([(1 - t) ** 2 * start[k] + 2 * (1 - t) * t * corner[k] + t * t * end[k] for k in (0, 1)])
    return result + [points[-1]]


def site_coordinates(home, side, point):
    """Return scene-unit (u, z); the bride's site mirrors the groom's."""
    dx, dz = ((point[k] - home['position'][k]) * SCENE_SCALE for k in (0, 1))
    c, s = math.cos(home['rotation']), math.sin(home['rotation'])
    return [(dx * c - dz * s) * (1 if side == 'groom' else -1), dx * s + dz * c]


def in_event_area(homes, point, radius=0):
    for side, home in homes.items():
        u, z = site_coordinates(home, side, point)
        if EVENT_AREA['u'][0] - radius < u < EVENT_AREA['u'][1] + radius and EVENT_AREA['z'][0] - radius < z < EVENT_AREA['z'][1] + radius:
            return True
    return False


def generate_scene():
    source = json.loads((ROOT / 'dist/wedding-route.json').read_text())
    origin = [sum(home[index] for home in GEO_HOMES.values()) / 2 for index in (0, 1)]
    longitude_scale = 111320 * math.cos(math.radians(origin[0]))

    def local(coords):
        return [(coords[1] - origin[1]) * longitude_scale, (origin[0] - coords[0]) * 111320]

    gps = [local(point) for point in source['out']['points']]
    lengths = [0]
    for start, end in zip(gps, gps[1:]):
        lengths.append(lengths[-1] + distance(start, end))
    # The real road is almost straight for ~430 m outside both homes. Make it exactly
    # straight there, and continue it past each home so the whole convoy can line up.
    middle = simplify([point for point, along in zip(gps, lengths) if 440 < along < lengths[-1] - 490], 14)
    ends = {}
    for key, gate, bend in (('groom', gps[0], middle[0]), ('bride', gps[-1], middle[-1])):
        length = distance(gate, bend)
        away = [(gate[k] - bend[k]) / length for k in (0, 1)]
        if key == 'groom':
            gate = [gate[k] + away[k] * GROOM_APPROACH / SCENE_SCALE for k in (0, 1)]
        ends[key] = (gate, away, [gate[k] + away[k] * ROAD_BEYOND / SCENE_SCALE for k in (0, 1)])
    route = round_corners([ends['groom'][2], *middle, ends['bride'][2]], CORNER_RADIUS / SCENE_SCALE)
    points = [rounded(point) for point in route]
    routes = {'out': points, 'back': points[::-1]}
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
    for key, (gate, away, _) in ends.items():
        # Both houses stand on the right-hand side of the outbound lane.
        travel = away if key == 'bride' else [-away[0], -away[1]]
        right = [-travel[1], travel[0]]
        homes[key] = {
            'position': rounded([gate[k] + right[k] * HOME_OFFSET / SCENE_SCALE for k in (0, 1)]),
            'title': 'LỄ THÀNH HÔN' if key == 'groom' else 'LỄ VU QUY',
            'rotation': round(math.atan2(-right[0], -right[1]), 6),
            'geographicPosition': GEO_HOMES[key],
            'routeEndpoint': rounded(gate),
        }

    rng = random.Random(SEED)
    buildings, trees = [], []

    def candidate_position():
        center, tangent = sample(rng.uniform(0, lengths[-1]))
        offset = rng.uniform(14, 85) / SCENE_SCALE * rng.choice((-1, 1))
        return [center[0] - tangent[1] * offset, center[1] + tangent[0] * offset], tangent

    for _ in range(40000):
        if len(buildings) == BUILDING_COUNT:
            break
        position, tangent = candidate_position()
        width, depth, height = rng.uniform(11, 20), rng.uniform(12, 25), rng.uniform(4.5, 11)
        radius = math.hypot(width, depth) / 2 * BUILDING_SCALE / SCENE_SCALE
        if road_distance(position, routes) < ROAD_CLEARANCE / SCENE_SCALE + radius:
            continue
        if in_event_area(homes, position, radius * SCENE_SCALE):
            continue
        if any(distance(position, other['position']) < radius + math.hypot(other['width'], other['depth']) / 2 * BUILDING_SCALE / SCENE_SCALE + 6 for other in buildings):
            continue
        buildings.append({
            'position': rounded(position), 'width': round(width, 2), 'depth': round(depth, 2),
            'height': round(height, 2), 'color': rng.choice(PALETTE),
            'rotation': round(math.atan2(tangent[0], tangent[1]) + rng.uniform(-0.09, 0.09), 6),
        })

    for _ in range(40000):
        if len(trees) == TREE_COUNT:
            break
        position, _ = candidate_position()
        if road_distance(position, routes) < (ROAD_CLEARANCE - 1.5) / SCENE_SCALE:
            continue
        if in_event_area(homes, position, 2):
            continue
        if any(distance(position, building['position']) < math.hypot(building['width'], building['depth']) / 2 * BUILDING_SCALE / SCENE_SCALE + 8 for building in buildings):
            continue
        if any(distance(position, tree['position']) < 17 for tree in trees):
            continue
        trees.append({'position': rounded(position), 'scale': round(rng.uniform(0.85, 1.65), 3)})

    extents = [(point, 0) for route in routes.values() for point in route]
    # Renderer intentionally exaggerates models relative to the true GPS line.
    # Bounds include their rendered footprints converted back to route meters.
    extents += [(home['position'], 150 / SCENE_SCALE) for home in homes.values()]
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
    assert len(scene['buildings']) == BUILDING_COUNT and len(scene['trees']) == TREE_COUNT, 'Unable to place enough clear scenery'
    routes, homes = scene['routes'], scene['homes']
    for key, home in homes.items():
        assert abs(distance(home['position'], home['routeEndpoint']) * SCENE_SCALE - HOME_OFFSET) < 0.02, 'Venue must keep its forecourt depth'
        for u in (-125, 0, ROAD_BEYOND - 1):
            c, s = math.cos(home['rotation']), math.sin(home['rotation'])
            x = u * (1 if key == 'groom' else -1)
            on_road = [home['position'][0] + (c * x + s * HOME_OFFSET) / SCENE_SCALE, home['position'][1] + (-s * x + c * HOME_OFFSET) / SCENE_SCALE]
            assert road_distance(on_road, routes) * SCENE_SCALE < 0.05, 'Road must stay straight in front of ' + key
    for building in scene['buildings']:
        radius = math.hypot(building['width'], building['depth']) / 2 * BUILDING_SCALE / SCENE_SCALE
        assert road_distance(building['position'], routes) >= ROAD_CLEARANCE / SCENE_SCALE + radius - 0.02, 'Building overlaps road clearance'
        assert not in_event_area(homes, building['position'], radius * SCENE_SCALE - 0.02), 'Building overlaps event area'
    for tree in scene['trees']:
        assert road_distance(tree['position'], routes) >= (ROAD_CLEARANCE - 1.5) / SCENE_SCALE - 0.02, 'Tree overlaps road clearance'
        assert not in_event_area(homes, tree['position']), 'Tree overlaps event area'


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=ROOT / 'dist/wedding-scene.json')
    args = parser.parse_args()
    generated = generate_scene()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(generated, ensure_ascii=False, indent=2) + '\n')
    print(f"Generated {len(generated['buildings'])} buildings and {len(generated['trees'])} trees; bounds {generated['bounds']}")
