// Lightweight, reusable models for the illustrated wedding journey.
// All measurements are metres. Vehicles and venue entrances face local +Z.
const libraries = new WeakMap();

function library(THREE) {
  if (libraries.has(THREE)) return libraries.get(THREE);
  const geometries = new Map();
  const materials = new Map();
  const geometry = (key, create) => {
    if (!geometries.has(key)) geometries.set(key, create());
    return geometries.get(key);
  };
  const material = (color, extra = {}) => {
    const key = JSON.stringify([color, extra]);
    if (!materials.has(key)) materials.set(key, new THREE.MeshStandardMaterial({ color, roughness: .76, ...extra }));
    return materials.get(key);
  };
  const box = geometry('box', () => new THREE.BoxGeometry(1, 1, 1));
  const sphere = geometry('sphere', () => new THREE.SphereGeometry(1, 10, 7));
  const cylinder = geometry('cylinder', () => new THREE.CylinderGeometry(1, 1, 1, 12));
  const cone = geometry('cone', () => new THREE.ConeGeometry(1, 1, 12));
  const rounded = geometry('rounded', () => {
    const shape = new THREE.Shape();
    const r = .08, lo = -.4, hi = .4;
    shape.moveTo(lo + r, lo);
    shape.lineTo(hi - r, lo); shape.quadraticCurveTo(hi, lo, hi, lo + r);
    shape.lineTo(hi, hi - r); shape.quadraticCurveTo(hi, hi, hi - r, hi);
    shape.lineTo(lo + r, hi); shape.quadraticCurveTo(lo, hi, lo, hi - r);
    shape.lineTo(lo, lo + r); shape.quadraticCurveTo(lo, lo, lo + r, lo);
    const result = new THREE.ExtrudeGeometry(shape, { depth: .8, bevelEnabled: true, bevelThickness: .1, bevelSize: .1, bevelSegments: 2, steps: 1, curveSegments: 3 });
    result.translate(0, 0, -.4);
    return result;
  });
  const roof = geometry('gable-roof', () => {
    const result = new THREE.BufferGeometry();
    result.setAttribute('position', new THREE.Float32BufferAttribute([
      -.5, 0, .5, .5, 0, .5, 0, 1, .5,
      .5, 0, -.5, -.5, 0, -.5, 0, 1, -.5,
      -.5, 0, -.5, -.5, 0, .5, 0, 1, .5, 0, 1, -.5,
      .5, 0, .5, .5, 0, -.5, 0, 1, -.5, 0, 1, .5,
      -.5, 0, -.5, .5, 0, -.5, .5, 0, .5, -.5, 0, .5,
    ], 3));
    result.setIndex([0, 1, 2, 3, 4, 5, 6, 7, 8, 6, 8, 9, 10, 11, 12, 10, 12, 13, 14, 15, 16, 14, 16, 17]);
    result.computeVertexNormals();
    return result;
  });
  const palette = {
    ivory: material('#f9edd9'), white: material('#fff9ef'), wine: material('#681d31'),
    rose: material('#a33b50'), gold: material('#bf9857', { metalness: .55, roughness: .4 }),
    chrome: material('#e5ddd0', { metalness: .8, roughness: .24 }),
    dark: material('#262631'), tyre: material('#292930', { roughness: .95 }),
    glass: material('#9bb9b8', { metalness: .18, transparent: true, opacity: .6, roughness: .2, depthWrite: false }),
    green: material('#697c50'), deepGreen: material('#435a41'), skin: material('#d6a07d'),
    hair: material('#302629'), paving: material('#d5c7ad'),
  };
  function mesh(parent, geo, mat, position, scale, rotation) {
    const item = new THREE.Mesh(geo, mat);
    if (position) item.position.set(...position);
    if (scale) item.scale.set(...scale);
    if (rotation) item.rotation.set(...rotation);
    item.castShadow = true;
    item.receiveShadow = true;
    parent.add(item);
    return item;
  }
  function instances(parent, geo, mat, records) {
    if (!records.length) return;
    const result = new THREE.InstancedMesh(geo, mat, records.length);
    const transform = new THREE.Object3D();
    records.forEach((entry, index) => {
      transform.position.set(...entry.p);
      transform.scale.set(...entry.s);
      transform.rotation.set(...(entry.r || [0, 0, 0]));
      transform.updateMatrix();
      result.setMatrixAt(index, transform.matrix);
    });
    result.castShadow = true;
    result.receiveShadow = true;
    parent.add(result);
    return result;
  }
  function flowers(parent, centers) {
    const red = [], cream = [], leaves = [], middles = [];
    centers.forEach((center, index) => {
      const [x, y, z, radius = .18] = center;
      const petals = index % 3 ? red : cream;
      for (let petal = 0; petal < 5; petal++) {
        const angle = petal * Math.PI * 2 / 5;
        petals.push({ p: [x + Math.cos(angle) * radius * .47, y + Math.sin(angle) * radius * .47, z], s: [radius * .58, radius * .58, radius * .4] });
      }
      middles.push({ p: [x, y, z + radius * .28], s: [radius * .28, radius * .28, radius * .3] });
      leaves.push({ p: [x - radius * .85, y - radius * .5, z - radius * .15], s: [radius * .8, radius * .3, radius * .3], r: [0, 0, -.55] });
      leaves.push({ p: [x + radius * .8, y + radius * .25, z - radius * .15], s: [radius * .8, radius * .3, radius * .3], r: [0, 0, .7] });
    });
    instances(parent, sphere, palette.wine, red);
    instances(parent, sphere, palette.white, cream);
    instances(parent, sphere, palette.gold, middles);
    instances(parent, sphere, palette.deepGreen, leaves);
  }
  function beam(parent, start, end, width, mat) {
    const a = new THREE.Vector3(...start), b = new THREE.Vector3(...end);
    const length = a.distanceTo(b);
    const item = mesh(parent, cylinder, mat, a.clone().add(b).multiplyScalar(.5).toArray(), [width, length, width]);
    item.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize());
    return item;
  }
  function compact(parent) {
    const batches = new Map();
    for (const child of [...parent.children]) {
      if (!child.isMesh || child.isInstancedMesh || child.children.length || Array.isArray(child.material)) continue;
      const key = child.geometry.uuid + '/' + child.material.uuid;
      if (!batches.has(key)) batches.set(key, []);
      batches.get(key).push(child);
    }
    for (const children of batches.values()) {
      if (children.length < 2) continue;
      const batch = new THREE.InstancedMesh(children[0].geometry, children[0].material, children.length);
      children.forEach((child, index) => {
        child.updateMatrix();
        batch.setMatrixAt(index, child.matrix);
        parent.remove(child);
      });
      batch.castShadow = children.some(child => child.castShadow);
      batch.receiveShadow = children.some(child => child.receiveShadow);
      parent.add(batch);
    }
  }
  const result = { geometry, material, box, rounded, sphere, cylinder, cone, roof, palette, mesh, instances, flowers, beam, compact };
  libraries.set(THREE, result);
  return result;
}

function passenger(THREE, bride = false) {
  const { mesh, sphere, rounded, cone, palette, flowers, compact } = library(THREE);
  const person = new THREE.Group();
  person.name = bride ? 'Cô dâu' : 'Chú rể';
  mesh(person, rounded, bride ? palette.white : palette.dark, [0, .11, 0], [.34, .4, .25]);
  if (bride) {
    mesh(person, cone, palette.white, [0, -.1, .05], [.31, .45, .29]);
    const veil = mesh(person, sphere, palette.ivory, [0, .47, -.1], [.21, .35, .11]);
    veil.name = 'Voan cưới';
    flowers(person, [[-.075, .66, .02, .045], [.02, .68, .025, .045], [.09, .65, .02, .04]]);
    flowers(person, [[0, .09, .24, .08], [-.06, .05, .26, .065], [.06, .04, .25, .065]]);
  } else {
    mesh(person, rounded, palette.white, [0, .22, .135], [.1, .2, .02]);
    mesh(person, rounded, palette.wine, [0, .23, .155], [.14, .045, .035]);
    mesh(person, sphere, palette.rose, [.12, .22, .15], [.035, .035, .025]);
  }
  mesh(person, sphere, palette.hair, [0, .46, -.012], [.185, .205, .17]);
  mesh(person, sphere, palette.skin, [0, .43, .065], [.147, .16, .14]);
  // Tiny contrasting features remain visible in the close follow-camera view.
  mesh(person, sphere, palette.hair, [-.055, .46, .19], [.012, .014, .008]);
  mesh(person, sphere, palette.hair, [.055, .46, .19], [.012, .014, .008]);
  for (const x of [-.23, .23]) {
    const arm = mesh(person, rounded, bride ? palette.white : palette.dark, [x, .08, .075], [.11, .32, .12], [-.7, 0, x > 0 ? -.15 : .15]);
    mesh(arm, sphere, palette.skin, [0, -.42, .12], [.7, .22, .7]);
  }
  compact(person);
  return person;
}

export function createVehicle(THREE, { kind = 'wedding', color } = {}) {
  if (kind === 'coach') return createCoach(THREE, color);
  const { mesh, box, rounded, sphere, cylinder, palette, material, flowers, beam, compact } = library(THREE);
  const car = new THREE.Group();
  car.name = kind === 'wedding' ? 'Xe hoa' : kind === 'van' ? 'Xe đưa đón' : 'Xe khách mời';
  const wedding = kind === 'wedding';
  const van = kind === 'van';
  const paint = material(color || (wedding ? '#f7eedc' : van ? '#a18a72' : '#6d777c'), { metalness: .27, roughness: .36 });
  const leather = wedding ? palette.wine : palette.dark;
  mesh(car, rounded, palette.dark, [0, .42, 0], [1.85, .34, 4.25]);
  mesh(car, rounded, paint, [0, .77, 0], [2.07, .59, 4.55]);
  mesh(car, rounded, paint, [0, 1.03, 1.35], [2.02, .34, 1.65]);
  mesh(car, rounded, paint, [0, 1.02, -1.78], [2.03, .34, .89]);
  for (const x of [-1.04, 1.04]) {
    mesh(car, rounded, paint, [x, 1.02, -.12], [.13, .47, 2.35]);
    mesh(car, box, palette.chrome, [x * 1.012, 1.2, -.12], [.035, .045, 2.5]);
    mesh(car, rounded, palette.chrome, [x * 1.018, 1.03, -.73], [.055, .065, .27]);
    mesh(car, rounded, paint, [x * 1.025, 1.29, .65], [.17, .14, .23]);
  }
  // Open cabin lets both characters read clearly from the overview and follow cameras.
  mesh(car, rounded, leather, [0, 1.04, -.38], [1.74, .18, 1.9]);
  for (const x of [-.43, .43]) {
    mesh(car, rounded, leather, [x, 1.2, -.69], [.65, .48, .22], [-.15, 0, 0]);
    mesh(car, rounded, leather, [x, 1.47, -.7], [.37, .22, .18]);
  }
  const windshield = mesh(car, box, palette.glass, [0, 1.48, .63], [1.81, .66, .035], [-.25, 0, 0]);
  windshield.castShadow = false;
  for (const x of [-.93, .93]) beam(car, [x, 1.16, .71], [x, 1.8, .55], .035, palette.chrome);
  beam(car, [-.93, 1.8, .55], [.93, 1.8, .55], .035, palette.chrome);
  mesh(car, rounded, palette.chrome, [0, .57, 2.29], [1.97, .1, .12]);
  mesh(car, rounded, palette.chrome, [0, .58, -2.29], [1.95, .1, .12]);
  mesh(car, rounded, palette.dark, [0, .9, 2.276], [.78, .31, .035]);
  for (let x = -.32; x < .39; x += .13) mesh(car, box, palette.chrome, [x, .9, 2.3], [.027, .26, .018]);
  for (const x of [-.77, .77]) {
    mesh(car, rounded, palette.white, [x, .96, 2.23], [.39, .2, .08]);
    mesh(car, rounded, palette.rose, [x, .88, -2.26], [.37, .14, .055]);
  }
  const wheels = [];
  for (const x of [-1.025, 1.025]) for (const z of [-1.47, 1.47]) {
    const wheel = new THREE.Group();
    wheel.position.set(x, .47, z);
    mesh(wheel, cylinder, palette.tyre, [0, 0, 0], [.455, .25, .455], [0, 0, Math.PI / 2]);
    mesh(wheel, cylinder, palette.chrome, [Math.sign(x) * .132, 0, 0], [.305, .025, .305], [0, 0, Math.PI / 2]);
    mesh(wheel, cylinder, palette.dark, [Math.sign(x) * .15, 0, 0], [.115, .026, .115], [0, 0, Math.PI / 2]);
    for (let spoke = 0; spoke < 5; spoke++) {
      const angle = spoke * Math.PI * 2 / 5;
      mesh(wheel, box, palette.gold, [Math.sign(x) * .16, Math.sin(angle) * .18, Math.cos(angle) * .18], [.025, .055, .27], [angle, 0, 0]);
    }
    compact(wheel);
    car.add(wheel); wheels.push(wheel);
  }
  const groom = passenger(THREE, false), bride = passenger(THREE, true);
  groom.position.set(-.43, 1.3, -.24);
  bride.position.set(.43, 1.3, -.24);
  car.add(groom, bride);
  groom.visible = wedding;
  bride.visible = false;
  if (wedding) {
    // Satin ribbons lead into a low floral spray on the long ivory bonnet.
    beam(car, [-.88, 1.205, 2.1], [0, 1.235, 1.28], .025, palette.wine);
    beam(car, [.88, 1.205, 2.1], [0, 1.235, 1.28], .025, palette.wine);
    const spray = new THREE.Group(); spray.rotation.x = -Math.PI / 2; spray.position.set(0, 1.26, 1.32);
    flowers(spray, [[0, 0, 0, .16], [-.2, 0, -.015, .14], [.2, 0, -.015, .14], [-.1, .19, 0, .13], [.12, -.16, 0, .13], [-.34, .08, -.02, .11], [.34, .06, -.02, .11]]);
    car.add(spray);
    for (const x of [-1.08, 1.08]) {
      mesh(car, sphere, palette.white, [x, 1.24, -.65], [.045, .17, .15], [0, 0, .4]);
      mesh(car, sphere, palette.wine, [x, 1.24, -.65], [.06, .06, .06]);
    }
  } else if (van) {
    mesh(car, rounded, paint, [0, 1.52, -.47], [1.94, 1.03, 2.58]);
    mesh(car, box, palette.glass, [0, 1.66, .83], [1.72, .57, .035], [-.12, 0, 0]);
    for (const x of [-.98, .98]) for (const z of [-1.15, -.3]) mesh(car, rounded, palette.glass, [x, 1.66, z], [.025, .48, .65]);
  } else {
    mesh(car, rounded, paint, [0, 1.62, -.24], [1.77, .14, 1.82]);
    mesh(car, box, palette.glass, [0, 1.41, -.99], [1.7, .42, .035], [.35, 0, 0]);
    for (const x of [-.87, .87]) for (const z of [-.64, .17]) mesh(car, box, palette.glass, [x, 1.42, z], [.025, .36, .69]);
  }
  car.userData.wheels = wheels;
  car.userData.groom = groom;
  car.userData.bride = bride;
  car.userData.setPassengers = ({ groom: showGroom = false, bride: showBride = false } = {}) => {
    groom.visible = Boolean(showGroom);
    bride.visible = Boolean(showBride);
  };
  compact(car);
  return car;
}

function titleSign(THREE, title, subtitle, width, height) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1536; canvas.height = 384;
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.fillStyle = '#681d31'; context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = '#d8b875'; context.lineWidth = 5;
  context.strokeRect(20, 20, 1496, 344);
  context.lineWidth = 1; context.strokeRect(31, 31, 1474, 322);
  context.textAlign = 'center'; context.textBaseline = 'middle';
  context.fillStyle = '#ddc69c'; context.font = '29px Georgia, serif';
  context.fillText(subtitle, 768, 93);
  context.fillStyle = '#fff6e5'; context.font = 'bold 104px Georgia, "Times New Roman", serif';
  context.fillText(title, 768, 208, 1390);
  context.fillStyle = '#ddc69c'; context.font = '26px Georgia, serif';
  context.fillText('HỒNG SƠN  &  LAN ANH', 768, 307);
  const texture = new THREE.CanvasTexture(canvas);
  if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace;
  const result = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide }));
  result.name = title;
  return result;
}

export function createVenue(THREE, { side = 'groom', title } = {}) {
  const { mesh, box, rounded, sphere, cylinder, roof, palette, material, flowers, beam, instances, geometry, compact } = library(THREE);
  const venue = new THREE.Group();
  const brideSide = side === 'bride' || side === 'Nhà gái';
  const heading = title || (brideSide ? 'LỄ VU QUY' : 'LỄ THÀNH HÔN');
  venue.name = heading;
  mesh(venue, rounded, palette.paving, [0, .16, 0], [42, .3, 28]);
  mesh(venue, rounded, palette.ivory, [0, .35, 1.5], [38, .25, 23]);
  mesh(venue, box, palette.wine, [0, .51, 4], [5.5, .04, 22]);
  mesh(venue, box, palette.gold, [-2.83, .54, 4], [.07, .025, 22]);
  mesh(venue, box, palette.gold, [2.83, .54, 4], [.07, .025, 22]);

  // The family house anchors the marquee, instead of leaving a disconnected tent.
  mesh(venue, rounded, material(brideSide ? '#f0dbc9' : '#e6ddc6'), [0, 4.35, -9], [25, 8, 7.5]);
  mesh(venue, roof, palette.wine, [0, 8.35, -9], [27, 3.4, 9]);
  const windows = [];
  for (const x of [-8.6, -4.4, 4.4, 8.6]) for (const y of [3.3, 6.4]) {
    mesh(venue, rounded, palette.ivory, [x, y, -5.18], [2.5, 2.3, .15]);
    windows.push({ p: [x, y, -5.07], s: [2.12, 1.9, .04] });
    mesh(venue, box, palette.gold, [x, y, -5.02], [.065, 1.96, .04]);
    mesh(venue, box, palette.gold, [x, y, -5.02], [2.16, .065, .04]);
  }
  instances(venue, box, palette.glass, windows);
  mesh(venue, rounded, palette.wine, [0, 2.3, -5.13], [3, 4.3, .17]);
  mesh(venue, rounded, palette.gold, [0, 4.35, -5.02], [3.2, .12, .17]);

  // High ivory canopy, supported by slim columns with gathered wine drapes.
  mesh(venue, roof, palette.ivory, [0, 7.4, 1.6], [39, 4.1, 22.8]);
  for (const x of [-18.4, 18.4]) {
    mesh(venue, box, palette.wine, [x, 7.36, 1.6], [.22, .5, 23]);
    for (const z of [-8.3, -1.5, 5.2, 11.5]) {
      mesh(venue, cylinder, palette.ivory, [x, 3.8, z], [.18, 6.6, .18]);
      mesh(venue, cylinder, palette.gold, [x, .9, z], [.4, .75, .4]);
      mesh(venue, rounded, palette.wine, [x, 4.7, z], [.92, 5.2, .8]);
      mesh(venue, rounded, palette.gold, [x, 3.15, z], [1.03, .22, .9]);
      mesh(venue, sphere, palette.ivory, [x, 7.15, z], [.75, .25, .55]);
    }
  }
  for (const z of [-9.8, 13]) {
    beam(venue, [-19.5, 7.4, z], [0, 11.5, z], .13, palette.gold);
    beam(venue, [0, 11.5, z], [19.5, 7.4, z], .13, palette.gold);
  }
  mesh(venue, rounded, palette.wine, [0, 7.35, 13.05], [38.6, .8, .3]);
  mesh(venue, rounded, palette.gold, [0, 7.78, 13.05], [38.9, .12, .36]);
  // The sign sits above the opening and faces approaching guests (+Z).
  const sign = titleSign(THREE, heading, brideSide ? 'TƯ GIA NHÀ GÁI' : 'TƯ GIA NHÀ TRAI', 22.5, 4);
  if (sign) { sign.position.set(0, 8.7, 13.3); venue.add(sign); }

  // Floral gate: two generous arrangements with a light garland across the arch.
  const arch = geometry('portal-arch', () => new THREE.TorusGeometry(1, .026, 5, 32, Math.PI));
  mesh(venue, arch, palette.deepGreen, [0, 3.1, 13.7], [11.3, 3.05, 1]);
  for (const x of [-11.3, 11.3]) {
    mesh(venue, cylinder, palette.gold, [x, 2.1, 13.7], [.13, 3.2, .13]);
    mesh(venue, rounded, palette.ivory, [x, .85, 13.7], [1.7, .7, 1.7]);
  }
  const floral = [];
  for (let i = 0; i < 19; i++) {
    const t = i / 18 * Math.PI;
    floral.push([Math.cos(t) * 11.3, 3.1 + Math.sin(t) * 3.05, 13.78, .44 + (i % 3) * .065]);
  }
  for (const x of [-11.3, 11.3]) for (let i = 0; i < 6; i++) {
    floral.push([x + Math.sin(i * 2.4) * .45, 1.6 + i * .42, 13.87, .56]);
  }
  flowers(venue, floral);
  // Round banquet tables and wine chairs read as a celebration from above.
  for (const x of [-10, 10]) for (const z of [-2.5, 5.7]) {
    mesh(venue, cylinder, palette.gold, [x, 1.25, z], [.18, 1.4, .18]);
    mesh(venue, cylinder, palette.white, [x, 2.05, z], [2.25, .2, 2.25]);
    mesh(venue, cylinder, palette.gold, [x, 1.91, z], [2.27, .08, 2.27]);
    mesh(venue, sphere, palette.wine, [x, 2.32, z], [.5, .26, .5]);
    for (let j = 0; j < 4; j++) {
      const angle = j * Math.PI / 2;
      const cx = x + Math.cos(angle) * 3, cz = z + Math.sin(angle) * 3;
      mesh(venue, rounded, palette.wine, [cx, 1.2, cz], [1, .25, 1]);
      const chair = mesh(venue, rounded, palette.ivory, [cx + Math.cos(angle) * .4, 1.75, cz + Math.sin(angle) * .4], [1, 1.4, .18]);
      chair.rotation.y = Math.PI / 2 - angle;
      mesh(venue, cylinder, palette.gold, [cx, .85, cz], [.1, .7, .1]);
    }
  }
  // A pair of warm lanterns and low planters finish the arrival apron.
  for (const x of [-16, 16]) {
    mesh(venue, cylinder, palette.gold, [x, 2.1, 14.2], [.08, 3.1, .08]);
    mesh(venue, rounded, palette.gold, [x, 3.8, 14.2], [.8, 1.1, .8]);
    mesh(venue, rounded, material('#ffe2a2', { emissive: '#b77b28', emissiveIntensity: .28 }), [x, 3.8, 14.2], [.59, .85, .59]);
  }
  venue.userData.side = brideSide ? 'bride' : 'groom';
  venue.userData.title = heading;
  compact(venue);
  return venue;
}

export function createTree(THREE) {
  const { mesh, sphere, cylinder, palette, material } = library(THREE);
  const tree = new THREE.Group();
  tree.name = 'Cây ven đường';
  mesh(tree, cylinder, material('#917653'), [0, 1.8, 0], [.25, 3.6, .25]);
  mesh(tree, sphere, palette.green, [0, 5.1, 0], [2.15, 2.6, 2.05]);
  mesh(tree, sphere, palette.deepGreen, [-1.05, 4.45, .15], [1.4, 1.65, 1.4]);
  mesh(tree, sphere, material('#879166'), [1, 5.35, .35], [1.4, 1.75, 1.35]);
  return tree;
}

export function createBuilding(THREE, { width = 12, depth = 10, height = 8, color = '#e2d6bd' } = {}) {
  const { mesh, box, rounded, roof, palette, material, instances } = library(THREE);
  const house = new THREE.Group();
  house.name = 'Nhà trong sa bàn';
  const w = Math.max(3, width), d = Math.max(3, depth), h = Math.max(3, height);
  const roofHeight = Math.min(h * .25, 3.5);
  mesh(house, rounded, material(color), [0, h / 2, 0], [w, h, d]);
  mesh(house, box, palette.ivory, [0, .4, 0], [w + .25, .8, d + .25]);
  mesh(house, roof, material('#b78e79'), [0, h, 0], [w + 1.2, roofHeight, d + 1.2]);
  const windows = [], frames = [];
  const floors = Math.max(1, Math.min(3, Math.floor(h / 3)));
  const columns = Math.max(1, Math.min(4, Math.floor(w / 3.7)));
  for (let row = 0; row < floors; row++) for (let col = 0; col < columns; col++) {
    const x = (col - (columns - 1) / 2) * w / (columns + .4);
    const y = (row + .55) * h / floors;
    frames.push({ p: [x, y, d / 2 + .035], s: [1.55, 1.75, .11] });
    windows.push({ p: [x, y, d / 2 + .105], s: [1.25, 1.45, .04] });
  }
  instances(house, box, palette.ivory, frames);
  instances(house, box, material('#8dada9', { metalness: .08, roughness: .35 }), windows);
  mesh(house, rounded, material('#8f765b'), [0, 1.15, d / 2 + .14], [1.35, 2.3, .12]);
  return house;
}


// A mid-sized 29-seat coach, with a tall cabin and seven window bays.
function createCoach(THREE,color='#c6b69b') {
 const {mesh,rounded,box,cylinder,palette,material,compact}=library(THREE);
 const bus=new THREE.Group(),paint=material(color,{roughness:.45});bus.name='Xe 29 chỗ';
 mesh(bus,rounded,paint,[0,1.85,0],[2.65,2.8,8.7]);
 mesh(bus,rounded,palette.ivory,[0,3.31,0],[2.55,.17,8.4]);
 mesh(bus,box,palette.glass,[0,2.55,4.36],[2.36,1.1,.035]);
 mesh(bus,box,palette.wine,[0,.83,4.37],[2.45,.18,.045]);
 for(const x of [-1.334,1.334]) {
  mesh(bus,box,palette.wine,[x,1.25,0],[.025,.16,8.3]);
  for(let i=0;i<7;i++)mesh(bus,rounded,palette.glass,[x,2.56,-3.45+i*1.05],[.025,.91,.87]);
 }
 mesh(bus,rounded,palette.dark,[1.35,1.53,3.25],[.03,2.05,.8]);
 mesh(bus,box,palette.gold,[1.37,1.55,3.25],[.03,.05,.7]);
 for(const x of [-.93,.93])mesh(bus,rounded,palette.white,[x,.93,4.39],[.45,.22,.05]);
 const wheels=[];
 for(const x of [-1.28,1.28])for(const z of [-2.8,2.7]){const wheel=new THREE.Group();wheel.position.set(x,.65,z);mesh(wheel,cylinder,palette.tyre,[0,0,0],[.63,.28,.63],[0,0,Math.PI/2]);mesh(wheel,cylinder,palette.chrome,[Math.sign(x)*.15,0,0],[.4,.025,.4],[0,0,Math.PI/2]);bus.add(wheel);wheels.push(wheel);}
 const label=titleSign(THREE,'29 CHỖ','ĐƯA ĐÓN HAI HỌ',1.55,.48);if(label){label.position.set(0,1.63,4.4);bus.add(label);}
 compact(bus);bus.userData.wheels=wheels;return bus;
}

export function createWalker(THREE,{kind='guest',family=0}={}) {
 const {mesh,rounded,sphere,cone,palette,material,compact}=library(THREE),person=new THREE.Group();
 const bride=kind==='bride',groom=kind==='groom',cloth=bride?palette.ivory:groom?palette.dark:material(family?'#ac7887':'#697e86');
 mesh(person,rounded,cloth,[0,1.24,0],[.57,.76,.34]);
 mesh(person,sphere,palette.hair,[0,1.97,-.035],[.29,.32,.26]);
 mesh(person,sphere,palette.skin,[0,1.93,.065],[.24,.27,.24]);
 const legs=[];
 for(const x of [-.15,.15]){const leg=new THREE.Group();leg.position.set(x,.94,0);mesh(leg,rounded,groom?palette.dark:cloth,[0,-.43,0],[.22,.86,.24]);mesh(leg,rounded,palette.dark,[0,-.85,.07],[.24,.13,.4]);person.add(leg);legs.push(leg);}
 for(const x of [-.37,.37]){mesh(person,rounded,cloth,[x,1.2,.02],[.16,.72,.19],[0,0,x>0?.12:-.12]);mesh(person,sphere,palette.skin,[x, .82,.04],[.13,.16,.13]);}
 if(bride){mesh(person,cone,palette.ivory,[0,.65,0],[.58,1.18,.58]);mesh(person,sphere,palette.ivory,[0,1.65,-.18],[.36,.66,.15]);mesh(person,sphere,palette.rose,[.24,1.12,.35],[.24,.2,.2]);}
 if(groom){mesh(person,rounded,palette.white,[0,1.39,.18],[.17,.37,.02]);mesh(person,rounded,palette.wine,[0,1.49,.2],[.23,.07,.03]);}
 compact(person);person.userData.walk=(time,moving)=>legs.forEach((leg,i)=>leg.rotation.x=moving?Math.sin(time*.007+i*Math.PI)*.4:0);return person;
}
