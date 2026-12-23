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
  const petal = geometry('petal', () => new THREE.SphereGeometry(1, 7, 5));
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
    instances(parent, petal, palette.wine, red);
    instances(parent, petal, palette.white, cream);
    instances(parent, petal, palette.gold, middles);
    instances(parent, petal, palette.deepGreen, leaves);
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
  // Vehicles face +Z, so +X is the left-hand seat: the groom sits on the left.
  groom.position.set(.43, 1.3, -.24);
  bride.position.set(-.43, 1.3, -.24);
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

// Names and the wedding date on an arched board behind each stage.
function dateBackdrop(THREE, heading) {
  if (typeof document === 'undefined') return null;
  const radius = 3.95, bottom = 1.15, spring = 4, height = spring + radius - bottom, width = radius * 2;
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = Math.round(1024 * height / width);
  const context = canvas.getContext('2d');
  if (!context) return null;
  const px = 1024 / width, y = value => (spring + radius - value) * px;
  context.fillStyle = '#fbf2e2'; context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = '#bf9857'; context.lineWidth = 7;
  context.beginPath(); context.moveTo(26, canvas.height); context.lineTo(26, y(spring)); context.arc(512, y(spring), 486, Math.PI, 0); context.lineTo(998, canvas.height); context.stroke();
  context.textAlign = 'center'; context.textBaseline = 'middle';
  const line = (text, at, font, color, limit) => { context.font = font; context.fillStyle = color; context.fillText(text, 512, y(at), limit * px); };
  line(heading, 6.78, '600 38px Georgia, "Times New Roman", serif', '#a17a3c', 3.2);
  line('Hồng Sơn ♡ Lan Anh', 6.12, 'italic 600 66px Georgia, "Times New Roman", serif', '#7a2036', 4.7);
  line('23.01.2027', 5.3, 'bold 122px Georgia, "Times New Roman", serif', '#681d31', 5.7);
  line('THỨ BẢY · 16/12 NĂM BÍNH NGỌ', 4.55, '600 36px Georgia, "Times New Roman", serif', '#8a6431', 5.5);
  const texture = new THREE.CanvasTexture(canvas);
  if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace;
  const shape = new THREE.Shape();
  shape.moveTo(-radius, bottom); shape.lineTo(radius, bottom); shape.lineTo(radius, spring); shape.absarc(0, spring, radius, 0, Math.PI, false); shape.lineTo(-radius, bottom);
  const geometry = new THREE.ShapeGeometry(shape, 24), uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + radius) / width, (uv.getY(i) - bottom) / height);
  const board = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: texture }));
  board.name = 'Ngày cưới';
  return board;
}

export function createVenue(THREE, { side = 'groom', title, layout } = {}) {
  const { mesh, box, rounded, sphere, cylinder, roof, palette, material, flowers, beam, instances, geometry, compact } = library(THREE);
  const venue = new THREE.Group();
  const brideSide = side === 'bride' || side === 'Nhà gái';
  const heading = title || (brideSide ? 'LỄ VU QUY' : 'LỄ THÀNH HÔN');
  const gate = layout.gate, back = -46.5, length = gate - back, middle = (gate + back) / 2, half = 20.5;
  venue.name = heading;
  mesh(venue, box, palette.paving, [0, .13, middle - 5], [48, .26, length + 16]);
  mesh(venue, box, palette.ivory, [0, .33, middle], [half * 2, .3, length]);
  // One continuous carpet from the forecourt to the stage.
  const carpetEnd = layout.road - 9, carpetStart = layout.stageFront;
  mesh(venue, box, palette.wine, [0, .49, (gate + carpetStart) / 2], [5.6, .04, gate - carpetStart]);
  mesh(venue, box, palette.wine, [0, .25, (gate + carpetEnd) / 2], [5.6, .06, carpetEnd - gate]);
  for (const x of [-2.86, 2.86]) mesh(venue, box, palette.gold, [x, .5, (gate + carpetStart) / 2], [.1, .05, gate - carpetStart]);

  // The family house stands behind the stage; its open door leads straight onto it.
  mesh(venue, box, material(brideSide ? '#f0dbc9' : '#e6ddc6'), [0, 4.6, -58], [30, 9, 9]);
  mesh(venue, roof, palette.wine, [0, 9.1, -58], [32, 3.6, 11]);
  const windows = [];
  for (const x of [-11, -6.4, 6.4, 11]) for (const y of [3.2, 6.6]) {
    if (brideSide && x === 11 && y < 5) continue;
    mesh(venue, box, palette.ivory, [x, y, -53.45], [2.7, 2.4, .15]);
    windows.push({ p: [x, y, -53.35], s: [2.3, 2, .04] });
    mesh(venue, box, palette.gold, [x, y, -53.3], [.065, 2.05, .04]);
  }
  instances(venue, box, palette.glass, windows);
  mesh(venue, box, palette.gold, [0, 2.9, -53.46], [5.4, 5.2, .1]);
  mesh(venue, box, material('#4a2a2c'), [0, 2.75, -53.4], [4.7, 4.8, .12]);
  for (const x of [-2.75, 2.75]) mesh(venue, box, palette.wine, [x, 2.75, -52.4], [.12, 4.8, 2]);

  // Stage, open at the centre so the bride can walk through the floral arch.
  mesh(venue, box, palette.wine, [0, .75, -42], [18, .8, 10]);
  mesh(venue, box, palette.gold, [0, 1.13, -36.96], [18.1, .1, .12]);
  mesh(venue, box, palette.wine, [0, .62, -36.4], [6, .34, 1.1]);
  const stageArch = geometry('stage-arch', () => new THREE.TorusGeometry(1, .035, 6, 40, Math.PI));
  mesh(venue, stageArch, palette.gold, [0, 4, -46], [4.1, 4.1, 3]);
  for (const x of [-4.1, 4.1]) mesh(venue, cylinder, palette.gold, [x, 2.55, -46], [.14, 2.9, .14]);
  const stageFlowers = [];
  for (let i = 0; i < 17; i++) { const t = i / 16 * Math.PI; stageFlowers.push([Math.cos(t) * 4.1, 4 + Math.sin(t) * 4.1, -45.8, .5 + (i % 3) * .08]); }
  for (const x of [-4.1, 4.1]) for (let i = 0; i < 4; i++) stageFlowers.push([x + Math.sin(i * 2.4) * .35, 1.5 + i * .65, -45.75, .5]);
  for (const x of [-6.6, 6.6]) {
    mesh(venue, box, palette.ivory, [x, 3.9, -46.2], [4, 5.4, .14]);
    mesh(venue, box, palette.gold, [x, 6.65, -46.15], [4.15, .12, .2]);
    for (const dx of [-1.3, 0, 1.3]) stageFlowers.push([x + dx, 1.55, -45.7, .48]);
  }
  flowers(venue, stageFlowers);
  for (const x of [-8.2, 8.2]) {
    mesh(venue, cylinder, palette.gold, [x, 2.1, -38.4], [.09, 1.9, .09]);
    mesh(venue, sphere, palette.white, [x, 3.2, -38.4], [.62, .5, .62]);
    mesh(venue, sphere, palette.rose, [x + .2, 3.45, -38.1], [.34, .3, .34]);
  }

  const board = dateBackdrop(THREE, heading); if (board) { board.position.z = -46.08; venue.add(board); }
  if (brideSide) {
    // The bride's own door beside the stage, with a carpet round to the steps.
    const x = layout.brideDoor, frame = [];
    mesh(venue, box, palette.gold, [x, 2.75, -53.46], [4.7, 5, .1]);
    mesh(venue, box, material('#4a2a2c'), [x, 2.65, -53.4], [4.1, 4.7, .12]);
    for (const dx of [-2.3, 2.3]) for (let i = 0; i < 7; i++) frame.push([x + dx + Math.sin(i * 2.4) * .16, .9 + i * .66, -53.1, .44]);
    for (let i = 0; i < 6; i++) frame.push([x - 1.75 + i * .7, 5.25 + Math.sin(i / 5 * Math.PI) * .22, -53.1, .46]);
    mesh(venue, box, palette.wine, [x, .37, -45], [4, .28, 16.8]);
    mesh(venue, box, palette.wine, [(2.8 + x + 2) / 2, .37, -34.9], [x + 2 - 2.8, .28, 3.4]);
    for (const dx of [-1.95, 1.95]) mesh(venue, box, palette.gold, [x + dx, .5, -45], [.09, .06, 16.8]);
    for (const z of [-50.5, -46.5, -42.5, -38.5]) {
      mesh(venue, cylinder, palette.gold, [x + 2.7, 1.3, z], [.07, 1.7, .07]);
      for (let i = 0; i < 3; i++) frame.push([x + 2.7 + Math.cos(i * 2.1) * .3, 2.2 + Math.sin(i * 2.1) * .26, z + .1, .4]);
    }
    flowers(venue, frame);
  }

  // A sheer canopy: the shape reads from afar while tables and guests stay visible.
  const sheer = material('#fff6e6', { transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide });
  const canopy = mesh(venue, roof, sheer, [0, 7.6, middle], [half * 2 + 1.2, 4.2, length + 1]);
  canopy.castShadow = false; canopy.renderOrder = 4;
  const bays = 8;
  for (let i = 0; i <= bays; i++) {
    const z = back + length * i / bays, end = i === 0 || i === bays;
    beam(venue, [-half, 7.55, z], [0, 11.75, z], end ? .13 : .07, end ? palette.gold : palette.ivory);
    beam(venue, [0, 11.75, z], [half, 7.55, z], end ? .13 : .07, end ? palette.gold : palette.ivory);
    for (const x of [-half, half]) {
      mesh(venue, cylinder, palette.ivory, [x, 4, z], [.18, 7.2, .18]);
      mesh(venue, box, palette.wine, [x, 5.4, z], [.75, 4.2, .75]);
      mesh(venue, box, palette.gold, [x, 3.6, z], [.88, .22, .88]);
      mesh(venue, sphere, palette.ivory, [x, 7.4, z], [.7, .25, .55]);
    }
  }
  for (const x of [-half, half]) mesh(venue, box, palette.wine, [x, 7.4, middle], [.2, .55, length]);
  beam(venue, [0, 11.75, back], [0, 11.75, gate], .1, palette.gold);
  mesh(venue, box, palette.wine, [0, 7.5, gate + .05], [half * 2 + .6, .8, .3]);
  mesh(venue, box, palette.gold, [0, 7.93, gate + .05], [half * 2 + .9, .12, .36]);
  // The sign sits above the opening and faces approaching guests (+Z).
  const sign = titleSign(THREE, heading, brideSide ? 'TƯ GIA NHÀ GÁI' : 'TƯ GIA NHÀ TRAI', 22.5, 4.4);
  if (sign) {
    sign.material.side = THREE.FrontSide;
    sign.position.set(0, 9.4, gate + .35);
    const inside = new THREE.Mesh(sign.geometry, sign.material);
    inside.position.set(0, 9.4, gate - .35); inside.rotation.y = Math.PI;
    venue.add(sign, inside);
  }

  // Floral gate: two generous arrangements with a light garland across the arch.
  const arch = geometry('portal-arch', () => new THREE.TorusGeometry(1, .026, 5, 32, Math.PI));
  mesh(venue, arch, palette.deepGreen, [0, 3.1, gate + .7], [11.3, 3.05, 1]);
  const floral = [];
  for (let i = 0; i < 19; i++) {
    const t = i / 18 * Math.PI;
    floral.push([Math.cos(t) * 11.3, 3.1 + Math.sin(t) * 3.05, gate + .78, .44 + (i % 3) * .065]);
  }
  for (const x of [-11.3, 11.3]) {
    mesh(venue, cylinder, palette.gold, [x, 2.1, gate + .7], [.13, 3.2, .13]);
    mesh(venue, box, palette.ivory, [x, .85, gate + .7], [1.7, .9, 1.7]);
    for (let i = 0; i < 6; i++) floral.push([x + Math.sin(i * 2.4) * .45, 1.6 + i * .42, gate + .87, .56]);
  }
  flowers(venue, floral);

  // Four rows of six tables, two rows on each side of the carpet.
  for (const x of layout.tableColumns) for (const z of layout.tableRows) {
    mesh(venue, cylinder, palette.gold, [x, 1.1, z], [.18, 1.2, .18]);
    mesh(venue, cylinder, palette.white, [x, 1.78, z], [1.85, .18, 1.85]);
    mesh(venue, cylinder, palette.gold, [x, 1.66, z], [1.88, .08, 1.88]);
    mesh(venue, sphere, palette.wine, [x, 2.04, z], [.42, .24, .42]);
    for (let j = 0; j < 6; j++) {
      const angle = j * Math.PI / 3, dx = Math.cos(angle), dz = Math.sin(angle);
      const cx = x + dx * layout.chair, cz = z + dz * layout.chair;
      mesh(venue, box, palette.wine, [cx, 1.12, cz], [.95, .16, .95], [0, -angle, 0]);
      mesh(venue, box, palette.ivory, [cx + dx * .5, 1.65, cz + dz * .5], [.14, 1.3, .95], [0, -angle, 0]);
      mesh(venue, box, palette.gold, [cx, .78, cz], [.14, .6, .14]);
    }
  }
  // A pair of warm lanterns finishes the arrival apron.
  for (const x of [-16, 16]) {
    mesh(venue, cylinder, palette.gold, [x, 2.1, gate + 1.2], [.08, 3.1, .08]);
    mesh(venue, box, palette.gold, [x, 3.8, gate + 1.2], [.8, 1.1, .8]);
    mesh(venue, box, material('#ffe2a2', { emissive: '#b77b28', emissiveIntensity: .28 }), [x, 3.8, gate + 1.2], [.9, .85, .59]);
  }
  venue.userData.side = brideSide ? 'bride' : 'groom';
  venue.userData.title = heading;
  compact(venue);
  return venue;
}

// Every guest shares three instanced meshes, so a full marquee stays cheap to draw.
export function createCrowd(THREE, looks, { fixed = false } = {}) {
  const count = looks.length, group = new THREE.Group(), white = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .82 });
  const limbGeometry = new THREE.CapsuleGeometry(.5, .6, 2, 8); limbGeometry.scale(1, 1 / 1.6, 1);
  const LIMBS = 7, BALLS = 2;
  const limbs = new THREE.InstancedMesh(limbGeometry, white, count * LIMBS);
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 9, 6), white, count * BALLS);
  const gowns = new THREE.InstancedMesh(new THREE.CylinderGeometry(.5, 1, 1, 9), white, count);
  for (const mesh of [limbs, balls, gowns]) { mesh.frustumCulled = fixed; if (!fixed) mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(mesh); }
  const suits = ['#4d5a66', '#6b7f88', '#5a4f4b', '#7c8b7c', '#38424f', '#8a7a68'], gownsPalette = ['#b0697a', '#c98d6f', '#7f94a8', '#d0a25c', '#9c6f94', '#6f9482'];
  const people = looks.map((look, i) => {
    const variant = look.variant ?? i, woman = look.role === 'mother' || (look.role !== 'father' && variant % 2 === 1);
    const cloth = look.role === 'mother' ? '#8c2f45' : look.role === 'father' ? '#2f3542' : woman ? gownsPalette[(variant >> 1) % 6] : suits[(variant >> 1) % 6];
    const trousers = woman ? '#f3e8d8' : '#2c2e38';
    return { woman, colors: [cloth, trousers, trousers, trousers, trousers, cloth, cloth], cloth };
  });
  const color = new THREE.Color();
  people.forEach((p, i) => {
    p.colors.forEach((value, k) => limbs.setColorAt(i * LIMBS + k, color.set(value)));
    balls.setColorAt(i * BALLS, color.set('#2b2224')); balls.setColorAt(i * BALLS + 1, color.set('#dcaa86'));
    gowns.setColorAt(i, color.set(p.cloth));
  });
  // One reusable skeleton: body, two legs with knees, two arms, head and gown.
  const root = new THREE.Object3D(), node = (parent, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };
  const part = (parent, x, y, z, sx, sy, sz) => { const o = node(parent, x, y, z); o.scale.set(sx, sy, sz); return o; };
  const upper = node(root, 0, .95, 0), torso = part(upper, 0, .29, 0, .58, .82, .36);
  const hips = [-.15, .15].map(x => node(root, x, .92, 0)), thighs = hips.map(h => part(h, 0, -.22, 0, .24, .52, .26));
  const knees = hips.map(h => node(h, 0, -.44, 0)), shins = knees.map(k => part(k, 0, -.22, 0, .2, .5, .22));
  const shoulders = [-.36, .36].map(x => node(upper, x, .57, 0)), arms = shoulders.map(s => part(s, 0, -.33, 0, .16, .74, .18));
  const hair = part(upper, 0, 1.02, -.04, .28, .31, .26), face = part(upper, 0, .97, .06, .23, .26, .23), gown = part(root, 0, .68, 0, .3, .95, .24);
  const none = new THREE.Matrix4().makeScale(0, 0, 0), size = 1.35;
  function update(states, time = 0, settled = true) {
    states.forEach((p, i) => {
      if (!p.visible) { for (let k = 0; k < LIMBS; k++) limbs.setMatrixAt(i * LIMBS + k, none); for (let k = 0; k < BALLS; k++) balls.setMatrixAt(i * BALLS + k, none); gowns.setMatrixAt(i, none); return; }
      const sit = p.sit || 0, swing = p.walking ? Math.sin(time * .009 + i * 1.7) * .5 : 0, scale = size * (people[i].woman ? .95 : 1);
      root.position.set(p.x, p.y - sit * .47, p.z); root.rotation.y = p.heading; root.scale.setScalar(scale);
      hips.forEach((h, k) => { h.rotation.x = -sit * 1.5 + (k ? swing : -swing); knees[k].rotation.x = sit * 1.5 + (p.walking ? Math.max(0, k ? -swing : swing) * .8 : 0); });
      const raise = p.raise || 0; upper.rotation.x = p.bow || 0;
      shoulders.forEach((s, k) => { s.rotation.x = -sit * .75 + (k ? -swing : swing) * .8 - raise * 1.35 * (k ? 1 - (p.drink || 0) * .9 : 1); s.rotation.z = (k ? 1 : -1) * (.1 - Math.min(1, raise) * (.38 + (k ? -.38 : .3) * (p.drink || 0))); s.scale.y = 1 - (k ? 0 : p.drink || 0) * .33; });
      gown.scale.set(.3, .95 * (1 - sit * .55), .24); gown.position.y = .68 + sit * .32;
      root.updateMatrixWorld(true);
      [torso, ...thighs, ...shins, ...arms].forEach((o, k) => limbs.setMatrixAt(i * LIMBS + k, o.matrixWorld));
      balls.setMatrixAt(i * BALLS, hair.matrixWorld); balls.setMatrixAt(i * BALLS + 1, face.matrixWorld);
      gowns.setMatrixAt(i, people[i].woman ? gown.matrixWorld : none);
    });
    for (const mesh of [limbs, balls, gowns]) { mesh.instanceMatrix.needsUpdate = true; if (fixed && settled) mesh.computeBoundingSphere(); }
  }
  return { group, update };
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
 const {mesh,rounded,sphere,cone,palette,material,compact}=library(THREE),person=new THREE.Group(),upper=new THREE.Group();upper.position.y=.95;person.rotation.order='YXZ';
 const bride=kind==='bride',groom=kind==='groom',cloth=bride?palette.ivory:groom?palette.dark:material(family?'#ac7887':'#697e86');
 mesh(upper,rounded,cloth,[0,.29,0],[.57,.76,.34]);
 mesh(upper,sphere,palette.hair,[0,1.02,-.035],[.29,.32,.26]);
 mesh(upper,sphere,palette.skin,[0,.98,.065],[.24,.27,.24]);
 const legs=[],arms=[];
 for(const x of [-.15,.15]){const leg=new THREE.Group();leg.position.set(x,.94,0);mesh(leg,rounded,groom?palette.dark:cloth,[0,-.43,0],[.22,.86,.24]);mesh(leg,rounded,bride?palette.ivory:palette.dark,[0,-.85,.07],[.24,.13,.4]);person.add(leg);legs.push(leg);}
 for(const x of [-.37,.37]){const arm=new THREE.Group();arm.position.set(x*.92,.57,0);mesh(arm,rounded,cloth,[0,-.32,.02],[.16,.72,.19]);mesh(arm,sphere,palette.skin,[0,-.7,.04],[.13,.16,.13]);upper.add(arm);arms.push(arm);}
 if(bride){mesh(person,cone,palette.ivory,[0,.65,0],[.58,1.18,.58]);mesh(upper,sphere,palette.ivory,[0,.7,-.18],[.36,.66,.15]);}
 if(groom){mesh(upper,rounded,palette.white,[0,.44,.18],[.17,.37,.02]);mesh(upper,rounded,palette.wine,[0,.54,.2],[.23,.07,.03]);}
 person.add(upper);compact(upper);compact(person);
 person.userData.walk=(time,moving)=>legs.forEach((leg,i)=>leg.rotation.x=moving?Math.sin(time*.007+i*Math.PI)*.4:0);
 person.userData.gesture=(raise=0,bow=0,drink=0)=>{upper.rotation.x=bow;arms.forEach((arm,i)=>{arm.rotation.set(-1.35*raise*(i?1-drink*.9:1),0,(i?1:-1)*(.12-Math.min(1,raise)*(.4+(i?-.4:.3)*drink)));arm.scale.y=1-(i?0:drink)*.33;});};
 person.userData.gesture();return person;
}

// The bride's train and long veil, draped along the spine the choreography provides.
// Sizes are in scene units; the walker underneath keeps its plain short dress.
export function createGown(THREE) {
  const { material, palette, sphere } = library(THREE), group = new THREE.Group(), ACROSS = 12;
  const sheet = (rows, mat) => {
    const geometry = new THREE.BufferGeometry(), index = [], width = ACROSS + 1;
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(rows * width * 3), 3));
    for (let r = 0; r < rows - 1; r++) for (let c = 0; c < ACROSS; c++) { const n = r * width + c; index.push(n, n + width, n + 1, n + 1, n + width, n + width + 1); }
    geometry.setIndex(index);
    const item = new THREE.Mesh(geometry, mat); item.frustumCulled = false; group.add(item);
    return { item, rows, position: geometry.attributes.position };
  };
  const FLOOR_ROWS = 13;
  // [distance behind her, height, half width] from the waist or the crown down to the floor.
  const skirt = [[.3, 1.72, .24], [.52, 1.15, .5], [.78, .5, .8]], fall = [[.3, 3.05, .26], [.52, 2.45, .46], [.66, 1.75, .62], [.86, 1, .78], [1.2, .42, .9]];
  const train = sheet(skirt.length + FLOOR_ROWS, material('#fdf4e6', { side: THREE.DoubleSide, roughness: .62 }));
  const veil = sheet(fall.length + FLOOR_ROWS, material('#ffffff', { side: THREE.DoubleSide, transparent: true, opacity: .4, depthWrite: false, roughness: .5 }));
  veil.item.renderOrder = 3;
  // Lace scallops along the hem of the train.
  const EDGE = FLOOR_ROWS * 2 + ACROSS * 2 - 1, lace = new THREE.InstancedMesh(sphere, palette.white, EDGE), bead = new THREE.Object3D(); lace.frustumCulled = false; group.add(lace);
  function at(gown, distance) {
    const step = gown.length / (gown.spine.length - 1), n = Math.max(0, Math.min(gown.spine.length - 1.001, distance / step)), i = Math.floor(n), k = n - i, a = gown.spine[i], b = gown.spine[i + 1];
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k, angle: a.angle + (b.angle - a.angle) * k };
  }
  const point = [0, 0, 0];
  function edge(gown, distance, side, half, height, onFloor, fold, lean) {
    const p = at(gown, distance), cos = Math.cos(p.angle), sin = Math.sin(p.angle);
    point[0] = p.x + cos * side * half + sin * lean; point[2] = p.z - sin * side * half + cos * lean;
    point[1] = (onFloor ? p.y : gown.y) + height + fold;
    return point;
  }
  function drape(sheet, gown, profile, reach, narrow, wide, lift, folds) {
    const start = profile.at(-1)[0] + .22, width = ACROSS + 1;
    for (let r = 0; r < sheet.rows; r++) {
      const hanging = r < profile.length, k = hanging ? 0 : (r - profile.length) / (FLOOR_ROWS - 1);
      for (let c = 0; c < width; c++) {
        const side = c / ACROSS * 2 - 1, ripple = Math.sin(c * 2.1 + r * .22) * folds;
        let distance, half, height, lean = 0;
        if (hanging) { [distance, height, half] = profile[r]; distance -= side * side * half * .42; lean = Math.sin(gown.bow) * height * .55; }
        else { distance = start + (reach - start) * k * (1 - side * side * .2 * k); half = narrow + (wide - narrow) * Math.sin(k * Math.PI / 2); height = lift; }
        const p = edge(gown, Math.max(0, distance), side, half, height, !hanging, (hanging ? .35 : 1 - .5 * k) * (ripple + folds), lean);
        sheet.position.setXYZ(r * width + c, p[0], p[1], p[2]);
      }
    }
    sheet.position.needsUpdate = true; sheet.item.geometry.computeVertexNormals();
  }
  function update(gown) {
    group.visible = Boolean(gown && gown.train > .04);
    if (!group.visible) return;
    const share = gown.train, spread = .55 + .45 * share;
    drape(train, gown, skirt, 1.05 + (gown.length - .3 - 1.05) * share, .86, 1.62 * spread, .05, .05);
    drape(veil, gown, fall, 1.5 + (gown.length - 1.5) * share, .8, 1.2 * spread, .2, .035);
    const width = ACROSS + 1, first = skirt.length, last = train.rows - 1, p = train.position; let n = 0;
    const put = (x, y, z, size) => { bead.position.set(x, y + .02, z); bead.scale.set(size, size * .5, size); bead.updateMatrix(); lace.setMatrixAt(n++, bead.matrix); };
    for (let r = first; r <= last; r++) for (const c of [0, ACROSS]) put(p.getX(r * width + c), p.getY(r * width + c), p.getZ(r * width + c), .1);
    for (let c = 1; c < ACROSS * 2; c++) { const a = last * width + (c >> 1), b = a + (c & 1); put((p.getX(a) + p.getX(b)) / 2, (p.getY(a) + p.getY(b)) / 2, (p.getZ(a) + p.getZ(b)) / 2, .1); }
    lace.count = n; lace.instanceMatrix.needsUpdate = true;
  }
  return { group, update };
}

// Champagne tower and piggy bank on the groom's stage, with everything that moves during
// the ceremony: wine filling the glasses, the bottle, the toast glasses and the savings.
export function createCeremony(THREE, layout) {
  const { mesh, sphere, cylinder, cone, box, geometry, palette, material, flowers, compact } = library(THREE);
  const group = new THREE.Group(), fixed = new THREE.Group(), floor = 1.15, plinth = 1.15;
  const glass = material('#f4fbfa', { transparent: true, opacity: .42, roughness: .12, metalness: .1, depthWrite: false });
  const wine = material('#e9b445', { emissive: '#8a5a10', emissiveIntensity: .35, roughness: .3 });
  const pink = material('#ee8fa8', { roughness: .5 }), deepPink = material('#d96c8a', { roughness: .55 });
  const bowl = geometry('glass-bowl', () => new THREE.CylinderGeometry(1, .35, 1, 10, 1, true)), fill = geometry('glass-fill', () => new THREE.CylinderGeometry(1, .4, 1, 10));
  for (const [x, z] of [layout.tower, layout.piggy]) {
    mesh(fixed, cylinder, palette.ivory, [x, floor + plinth / 2, z], [1.05, plinth, 1.05]);
    mesh(fixed, cylinder, palette.gold, [x, floor + plinth, z], [1.16, .09, 1.16]);
    mesh(fixed, cylinder, palette.gold, [x, floor + .06, z], [1.16, .12, 1.16]);
    flowers(fixed, [-.7, -.35, 0, .35, .7].map((a, i) => [x + Math.sin(a) * 1.05, floor + .5 + (i % 2) * .16, z + Math.cos(a) * 1.08, .2]));
  }
  // Tower: 16, 9, 4 and 1 glasses. A top tier fills before it spills into the next one.
  const glasses = [], pitch = .42, tierHeight = .4, top = floor + plinth + .05;
  for (let tier = 0; tier < 4; tier++) { const n = 4 - tier; for (let i = 0; i < n * n; i++) glasses.push({ tier, x: layout.tower[0] + (i % n - (n - 1) / 2) * pitch, y: top + tier * tierHeight, z: layout.tower[1] + (Math.floor(i / n) - (n - 1) / 2) * pitch }); }
  const dummy = new THREE.Object3D(), none = new THREE.Matrix4().makeScale(0, 0, 0);
  const batch = (geo, mat, count, live) => { const m = new THREE.InstancedMesh(geo, mat, count); if (live) { m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); } group.add(m); return m; };
  const place = (m, i, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => { dummy.position.set(x, y, z); dummy.scale.set(sx, sy, sz); dummy.rotation.set(rx, ry, rz); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); };
  const stems = batch(cylinder, palette.chrome, glasses.length), cups = batch(bowl, glass, glasses.length), drinks = batch(fill, wine, glasses.length);
  cups.renderOrder = 3;
  glasses.forEach((g, i) => { place(stems, i, g.x, g.y + .09, g.z, .035, .18, .035); place(cups, i, g.x, g.y + .28, g.z, .19, .22, .19); });
  drinks.frustumCulled = false;
  // Bottle and stream; the spout sits just above the top glass.
  const bottle = new THREE.Group(), peak = top + 4 * tierHeight;
  mesh(bottle, cylinder, palette.deepGreen, [0, 0, 0], [.17, .75, .17]); mesh(bottle, cone, palette.deepGreen, [0, .5, 0], [.17, .3, .17]);
  mesh(bottle, cylinder, palette.gold, [0, .68, 0], [.06, .3, .06]); mesh(bottle, cylinder, palette.ivory, [0, -.05, 0], [.175, .3, .175]);
  bottle.position.set(layout.tower[0] - .78, peak + .42, layout.tower[1]); bottle.rotation.z = -1.95; group.add(bottle);
  const stream = mesh(group, cylinder, wine, [layout.tower[0] - .02, peak + .05, layout.tower[1]], [.025, .5, .025]);
  // Piggy bank, turned slightly towards the couple and the guests.
  const pig = new THREE.Group(), bank = new THREE.Group();
  mesh(pig, sphere, pink, [0, .82, 0], [.82, .72, 1]); mesh(pig, sphere, pink, [0, 1, .78], [.55, .52, .5]);
  mesh(pig, cylinder, deepPink, [0, .95, 1.24], [.24, .16, .2], [Math.PI / 2, 0, 0]);
  for (const x of [-1, 1]) {
    mesh(pig, sphere, palette.dark, [x * .09, .96, 1.33], [.045, .06, .03]); mesh(pig, sphere, palette.dark, [x * .27, 1.17, 1.16], [.065, .08, .05]);
    mesh(pig, cone, deepPink, [x * .34, 1.5, .72], [.17, .34, .1], [.2, 0, x * -.35]); mesh(pig, sphere, deepPink, [x * .42, .98, 1.08], [.12, .09, .07]);
    for (const z of [-.5, .5]) mesh(pig, cylinder, deepPink, [x * .42, .2, z], [.17, .4, .17]);
  }
  const curl = geometry('pig-tail', () => new THREE.TorusGeometry(.14, .04, 5, 12, Math.PI * 1.6)); mesh(pig, curl, deepPink, [0, 1, -1.03], null, [0, Math.PI / 2, 0]);
  mesh(pig, box, palette.dark, [0, 1.53, -.05], [.09, .03, .5]); mesh(pig, sphere, palette.rose, [-.12, 1.52, .5], [.13, .09, .1]); mesh(pig, sphere, palette.rose, [.12, 1.52, .5], [.13, .09, .1]);
  compact(pig); bank.add(pig); bank.position.set(layout.piggy[0], floor + plinth + .04, layout.piggy[1]); bank.rotation.y = .5; group.add(bank);
  compact(fixed); group.add(fixed);
  // Savings: polymer notes and gold coins travel from the giver's hands into the slot.
  const notes = batch(box, material('#5f9f86', { emissive: '#2c5a48', emissiveIntensity: .25 }), 8, true), coins = batch(cylinder, material('#e2b13c', { metalness: .5, roughness: .35, emissive: '#7a5208', emissiveIntensity: .3 }), 8, true);
  // Hand-held glasses for the parents, the couple and, for the last toast, the whole hall.
  const HANDS = 150, toast = [batch(cylinder, palette.chrome, HANDS, true), batch(bowl, glass, HANDS, true), batch(fill, wine, HANDS, true)], toastGroup = new THREE.Group(); toast[1].renderOrder = 3; toastGroup.add(...toast);
  const sip = new THREE.Object3D(); sip.rotation.order = 'YXZ';
  const hand = new THREE.Vector3(), slot = [layout.piggy[0], floor + plinth + 1.6, layout.piggy[1]];
  const reach = p => { group.updateWorldMatrix(true, false); hand.set(p.x + Math.sin(p.heading) * 1.12, p.y + 2.1, p.z + Math.cos(p.heading) * 1.12); return group.worldToLocal(hand); };
  let filled = -1;
  function update(ritual, actors, hall = []) {
    const pouring = ritual.pour > 0 && ritual.pour < 1; bottle.visible = pouring; stream.visible = pouring;
    if (ritual.pour !== filled) { filled = ritual.pour; glasses.forEach((g, i) => { const k = Math.max(0, Math.min(1, ritual.pour * 4 - (3 - g.tier))); if (k) place(drinks, i, g.x, g.y + .19 + .09 * k, g.z, .17, .18 * k, .17); else drinks.setMatrixAt(i, none); }); drinks.instanceMatrix.needsUpdate = true; }
    let bump = 0; const moving = ritual.gifts.some(g => g.progress > 0 && g.progress < 1); notes.visible = coins.visible = moving;
    if (moving) { ritual.gifts.forEach((g, i) => {
      notes.setMatrixAt(i, none); coins.setMatrixAt(i, none); if (g.progress <= 0 || g.progress >= 1) return;
      const k = g.progress, h = reach(actors.find(a => a.id === g.giver)), drop = Math.max(0, k - .75) * 4, arc = Math.sin(k * Math.PI) * .75; bump = Math.max(bump, drop);
      const x = h.x + (slot[0] - h.x) * Math.min(1, k * 1.25), z = h.z + (slot[2] - h.z) * Math.min(1, k * 1.25), y = h.y + (slot[1] + .35 - h.y) * k + arc - drop * .45;
      if (i % 3 === 2) place(coins, i, x, y, z, .24, .05, .24, Math.PI / 2, 0, .5); else place(notes, i, x, y, z, .06, .32, .66, 0, .5, (1 - k) * 1.2);
    }); notes.instanceMatrix.needsUpdate = coins.instanceMatrix.needsUpdate = true; }
    pig.scale.set(1 + bump * .05, 1 - bump * .06, 1 + bump * .05);
    let held = 0;
    for (const list of [actors, hall]) for (const p of list) {
      if (!p.visible || p.hold !== 'glass' || !(p.raise > .25) || held >= HANDS) continue;
      const angle = 1.35 * p.raise, drink = p.drink || 0, arm = .74 * (1 - drink * .33), tilt = drink * 1.05, sin = Math.sin(p.heading), cos = Math.cos(p.heading);
      const ahead = (arm * Math.sin(angle) + .06) * 1.4 + Math.sin(p.bow || 0) * .9, y = p.y - (p.sit || 0) * .63 + (1.52 - arm * Math.cos(angle)) * 1.4 - (p.bow || 0) * .55;
      sip.rotation.set(-tilt, p.heading, 0);
      const put = (m, up, sx, sy) => { const back = Math.sin(tilt) * up; sip.position.set(p.x + sin * (ahead - back), y + Math.cos(tilt) * up, p.z + cos * (ahead - back)); sip.scale.set(sx, sy, sx); sip.updateMatrix(); m.setMatrixAt(held, sip.matrix); };
      put(toast[0], .08, .03, .2); put(toast[1], .3, .15, .26); put(toast[2], .27, .12, .15 * (1 - drink * .7)); held++;
    }
    for (const m of toast) { m.count = held; m.visible = held > 0; if (held) m.instanceMatrix.needsUpdate = true; }
  }
  return { group, toast: toastGroup, update };
}

// Petal and paper cannons. Every piece is a pure function of time, so seeking stays exact.
export function createConfetti(THREE, bursts) {
  const LIFE = 7000, PIECES = 90, SLOTS = 10, group = new THREE.Group();
  const petalShape = new THREE.SphereGeometry(.5, 8, 4); petalShape.scale(1, .12, .72);
  const flat = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide });
  const kinds = { petal: { mesh: new THREE.InstancedMesh(petalShape, flat, PIECES * SLOTS), colors: ['#b51f42', '#d94a6c', '#ee93aa', '#f8ccd6', '#8f1732'] },
    paper: { mesh: new THREE.InstancedMesh(new THREE.PlaneGeometry(.62, .34), flat, PIECES * SLOTS), colors: ['#e3b341', '#f6e3a8', '#d64565', '#f3a5b8', '#fffaf0', '#c9973a'] } };
  const color = new THREE.Color(), random = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  for (const { mesh, colors } of Object.values(kinds)) { for (let i = 0; i < PIECES * SLOTS; i++) mesh.setColorAt(i, color.set(colors[i % colors.length])); mesh.frustumCulled = false; mesh.visible = false; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(mesh); }
  // Everything random is worked out once; each frame only writes the instance matrices.
  const shots = bursts.map((burst, b) => ({ ...burst, pieces: Array.from({ length: PIECES }, (_, i) => {
    const seed = b * 1000 + i * 7, turn = random(seed) * Math.PI * 2, spread = Math.sqrt(random(seed + 1)) * 9 * burst.power;
    return { dx: Math.cos(turn) * spread, dz: Math.sin(turn) * spread, lift: (13 + random(seed + 2) * 11) * burst.power, fall: 3.6 + random(seed + 3) * 1.8, size: (.36 + random(seed + 4) * .3) * (.55 + burst.power * .6), spin: 2 + random(seed + 5) * 4, phase: seed % 6.283, cos: Math.cos(seed), sin: Math.sin(seed) };
  }) }));
  function update(time) {
    for (const [kind, { mesh }] of Object.entries(kinds)) {
      const matrices = mesh.instanceMatrix.array; let count = 0;
      for (const shot of shots) {
        const age = (time - shot.time) / 1000; if (shot.kind !== kind || age <= 0 || age * 1000 >= LIFE || count + PIECES > PIECES * SLOTS) continue;
        const gone = (1 - Math.exp(-1.5 * age)) / 1.5, sway = Math.min(1, age * .6) * .55, grow = Math.min(1, age * 6) * Math.min(1, (LIFE / 1000 - age) / .9);
        for (const p of shot.pieces) {
          const y = shot.y + p.lift * gone - p.fall * (age - gone), landed = y <= .62, angle = landed ? 0 : p.phase + age * p.spin, s = p.size * grow, c = Math.cos(angle), n = Math.sin(angle), o = count++ * 16;
          // Turn about the vertical by a fixed amount, then tumble; landed pieces lie flat.
          const flat = kind === 'paper' && landed, uy = flat ? 0 : c, uz = flat ? -1 : n;
          matrices[o] = p.cos * s; matrices[o + 1] = 0; matrices[o + 2] = -p.sin * s; matrices[o + 3] = 0;
          matrices[o + 4] = p.sin * uz * s; matrices[o + 5] = uy * s; matrices[o + 6] = p.cos * uz * s; matrices[o + 7] = 0;
          matrices[o + 8] = p.sin * uy * s; matrices[o + 9] = -uz * s; matrices[o + 10] = p.cos * uy * s; matrices[o + 11] = 0;
          matrices[o + 12] = shot.x + p.dx * gone + (landed ? 0 : n * sway); matrices[o + 13] = landed ? .62 : y; matrices[o + 14] = shot.z + p.dz * gone + (landed ? 0 : c * sway); matrices[o + 15] = 1;
        }
      }
      mesh.count = count; mesh.visible = count > 0; if (count) mesh.instanceMatrix.needsUpdate = true;
    }
  }
  return { group, update };
}

// The wedding bouquet, passed from the groom to the bride.
export function createBouquet(THREE) {
  const { mesh, sphere, cone, palette } = library(THREE), group = new THREE.Group();
  mesh(group, cone, palette.deepGreen, [0, -.2, 0], [.13, .42, .13], [Math.PI, 0, 0]);
  mesh(group, sphere, palette.rose, [0, .04, 0], [.3, .25, .3]);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; mesh(group, sphere, i % 2 ? palette.white : palette.rose, [Math.cos(a) * .22, .1 + (i % 2) * .06, Math.sin(a) * .22], [.13, .12, .13]); }
  return { group, update(at) { group.visible = Boolean(at); if (at) group.position.set(...at); } };
}

// The closing fireworks: rockets climb behind the marquee, and their sparks settle into one
// message after another. Every spark repeats on its own period, so the show never runs out, yet it
// stays a function of time on the graphics card and seeking stays exact.
export function createFireworks(THREE, plan) {
  const goal = [], from = [], tint = [], info = [], lives = [], colors = { gold: [1, .78, .38], rose: [1, .42, .55], white: [1, .95, .86], pink: [1, .62, .74] };
  const TEXT = 0, BURST = 1, TRAIL = 2, TEXT_TRAIL = 3, lap = plan.step * plan.messages.length / 1000, first = (plan.first - plan.start) / 1000;
  let seed = 7; const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // Times are seconds from the start of the show: phones lose precision on large numbers.
  // info: birth, kind, size, random phase; life: how long a letter's spark stays lit.
  const add = (target, origin, color, birth, kind, size, life = 1) => { goal.push(...target); from.push(...origin); tint.push(...color); info.push(birth, kind, size, random()); lives.push(life); };
  const Z = -110, rocket = (x, y, birth, color, kind) => { for (let i = 0; i < 26; i++) add([x, y, Z], [x + (random() - .5) * 6, 4, Z], color, birth - 1 + i * .014, kind, 1.7 - i * .045); };
  const burst = (x, y, birth, color, power, count = 90) => { rocket(x, y, birth, color, TRAIL); for (let i = 0; i < count; i++) { const u = random() * 2 - 1, a = random() * Math.PI * 2, r = Math.sqrt(1 - u * u), s = power * (.82 + random() * .18); add([Math.cos(a) * r * s, u * s, Math.sin(a) * r * s * .5], [x, y, Z], random() < .22 ? colors.white : color, birth, BURST, 1.35); } };
  const canvas = typeof document === 'undefined' ? null : document.createElement('canvas'), context = canvas?.getContext('2d', { willReadFrequently: true });
  plan.messages.forEach((lines, turn) => {
    // A message holds until just before the next one, then its sparks fall away together.
    const opens = first + turn * plan.step / 1000, ends = opens + plan.step / 1000 - 1.3;
    if (context) lines.forEach((text, row) => {
      canvas.width = 1200; canvas.height = 260;
      context.font = '800 150px "Be Vietnam Pro", Arial, "Helvetica Neue", sans-serif'; context.textAlign = 'center'; context.textBaseline = 'alphabetic'; context.fillStyle = '#fff';
      context.fillText(text, 600, 195, 1160);
      const pixels = context.getImageData(0, 0, 1200, 260).data, scale = .083, base = row ? 37.5 : 56.5, centres = [-27, 0, 27], birth = opens + row * 1.1;
      for (const x of centres) rocket(x, base + 6, birth, row ? colors.rose : colors.gold, TEXT_TRAIL);
      for (let y = 3; y < 260; y += 6) for (let x = 3; x < 1200; x += 6) {
        if (pixels[(y * 1200 + x) * 4 + 3] < 120) continue;
        const px = (x - 600) * scale, py = base + (195 - y) * scale, near = centres.reduce((a, b) => Math.abs(b - px) < Math.abs(a - px) ? b : a), born = birth + random() * .16;
        add([px, py, Z], [near, base + 6, Z], random() < .2 ? colors.white : row ? colors.pink : colors.gold, born, TEXT, .92, ends - born);
      }
    });
    const heart = opens + 2.2; rocket(0, 75.5, heart, colors.rose, TEXT_TRAIL);
    for (let i = 0; i < 150; i++) { const a = i / 150 * Math.PI * 2, s = .32 * (1 - (i % 3) * .1), born = heart + random() * .12; add([16 * Math.sin(a) ** 3 * s, 75.5 + (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * s, Z], [0, 75.5, Z], i % 5 ? colors.rose : colors.white, born, TEXT, .9, ends - born); }
  });
  // [x, y, seconds, colour, power], repeating every 12 seconds around the messages.
  const show = [[-38, 62, 1.3, 'rose', 15], [36, 70, 1.8, 'gold', 16], [-20, 80, 2.5, 'pink', 13], [48, 50, 3, 'rose', 14], [-50, 44, 3.5, 'gold', 15], [22, 84, 4.1, 'white', 12], [-44, 76, 4.7, 'pink', 15], [46, 80, 5.2, 'rose', 14], [-56, 56, 5.9, 'gold', 14], [56, 62, 6.4, 'pink', 15], [-34, 88, 6.9, 'rose', 13], [36, 90, 7.3, 'gold', 14], [-54, 70, 7.7, 'pink', 14], [54, 40, 7.8, 'rose', 13], [-24, 86, 8.6, 'gold', 14], [50, 72, 9.1, 'white', 13], [-52, 52, 9.7, 'rose', 15], [28, 88, 10.2, 'pink', 14], [-46, 82, 10.9, 'gold', 15], [56, 54, 11.3, 'rose', 14], [-58, 40, 11.8, 'pink', 13], [42, 86, 12.4, 'gold', 15]];
  for (const [x, y, birth, color, power] of show) burst(x, y, birth, colors[color], power);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(goal, 3)); geometry.setAttribute('origin', new THREE.Float32BufferAttribute(from, 3));
  geometry.setAttribute('tint', new THREE.Float32BufferAttribute(tint, 3)); geometry.setAttribute('info', new THREE.Float32BufferAttribute(info, 4)); geometry.setAttribute('life', new THREE.Float32BufferAttribute(lives, 1));
  const uniforms = { clock: { value: 0 }, focal: { value: 600 }, lap: { value: lap } };
  const material = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 origin; attribute vec3 tint; attribute vec4 info; attribute float life; uniform float lap; uniform float clock; uniform float focal; varying vec4 glow;
      void main() {
        float age = clock - info.x, light = 0., size = info.z; vec3 p = position;
        if (age > 0.) age = mod(age, info.y > .5 && info.y < 2.5 ? 12. : lap);
        if (info.y < .5) { float k = clamp(age / 1.05, 0., 1.), e = 1. - pow(1. - k, 3.); p = mix(origin, position, e); p.y += sin(k * 3.14159) * 1.6; light = age < 0. ? 0. : mix(1.25, .8 + .2 * sin(clock * 5. + info.w * 40.), k); float fall = clamp((age - life + .9) / .9, 0., 1.); p.y -= fall * fall * (3. + info.w * 4.); light *= 1. - fall; }
        else if (info.y < 1.5) { float k = clamp(age / 2.1, 0., 1.); p = origin + position * (1. - exp(-age * 2.6)); p.y -= age * age * 1.5; light = age < 0. ? 0. : pow(1. - k, 1.4) * (.75 + .25 * sin(clock * 21. + info.w * 50.)); }
        else { float k = clamp(age, 0., 1.); p = mix(origin, position, 1. - pow(1. - k, 1.8)); light = age < 0. || age > 1. ? 0. : .75 * (1. - k * .4); }
        glow = vec4(tint, light); vec4 view = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * view; gl_PointSize = light > 0. ? max(1.6, size * 1.9 * focal / -view.z) : 0.;
        if (light <= 0.) gl_Position = vec4(2., 2., 2., 1.);
      }`,
    fragmentShader: `varying vec4 glow; void main() { float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard; float core = smoothstep(.55, 0., d); gl_FragColor = vec4(mix(glow.rgb, vec3(1.), core * .45), (core * .9 + pow(1. - d, 2.) * .45) * glow.a); }` });
  const points = new THREE.Points(geometry, material); points.frustumCulled = false; points.renderOrder = 6; points.visible = false;
  return { points, update(time, focal) { points.visible = time > plan.start; const seconds = (time - plan.start) / 1000; uniforms.clock.value = seconds < 2 * lap ? seconds : lap + seconds % lap; uniforms.focal.value = focal; } };
}
