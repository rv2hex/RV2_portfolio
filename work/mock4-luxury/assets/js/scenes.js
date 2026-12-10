/* ============================================================================
   MAISON VERDANT — story scenes
   Seven WebGL vignettes, each with its own camera, light and update loop.
   ============================================================================ */

import * as THREE from 'three';
import {
  C, V3, clamp01, lerp, easeInOut, rnd, rrange, pick,
  isMobile, glowTex, laceTex,
  createSky, createSilkMaterial, createMotes, withTime,
  createMannequin, poseSit, poseDance, animateWalk, addGown,
  createCar, meadowHeight, createGrassField, createTree, createCloud,
  makeWindowTexture, makeMonogramTexture, RoundedBoxGeometry
} from './lib.js';

/* ----------------------------------------------------------------------------
   Scene 0 — Overture: a single green silk swatch floating in the dark
---------------------------------------------------------------------------- */

function createIntroScene() {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 60);

  const clothMat = createSilkMaterial({ a: '#1f4a2e', b: '#8fcf74', sheen: 1.1, amp: 0.16, speed: 1.1 });
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 2.25, 90, 60), clothMat);
  cloth.position.set(0, 1.35, 0);
  scene.add(cloth);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(2.15, 0.008, 6, 120),
    new THREE.MeshBasicMaterial({ color: 0xc8a46a, transparent: true, opacity: 0.35 })
  );
  halo.position.set(0, 1.35, -0.3);
  scene.add(halo);

  scene.add(new THREE.AmbientLight(0xffffff, 0.12));
  const key = new THREE.PointLight(0xffe2b0, 26, 22, 2);
  key.position.set(2.6, 3.2, 3.2);
  scene.add(key);
  const rim = new THREE.PointLight(0xc8a46a, 20, 20, 2);
  rim.position.set(-2.4, 1.6, -2.4);
  scene.add(rim);

  scene.add(createMotes({
    count: isMobile ? 110 : 240,
    color: '#e8d9b0', size: 0.035, area: [10, 6, 8], speed: 0.08, opacity: 0.55, range: 6
  }));

  const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: 0xffe9c0, transparent: true, opacity: 0.55,
    blending: THREE.AdditiveBlending, depthWrite: false
  }));
  sunSprite.position.set(3.5, 3.5, -4);
  sunSprite.scale.set(4, 4, 1);
  scene.add(sunSprite);

  function update(time, p) {
    cloth.rotation.y = Math.sin(time * 0.18) * 0.16;
    cloth.rotation.z = Math.sin(time * 0.23 + 1) * 0.05;
    halo.rotation.z = time * 0.05;
    const dolly = lerp(5.4, 3.9, easeInOut(p));
    camera.position.set(Math.sin(time * 0.12) * 0.28, 1.35 + Math.sin(time * 0.22) * 0.05, dolly);
    camera.lookAt(0, 1.32, 0);
  }

  return { scene, camera, update, fabricA: C('#1f4a2e'), fabricB: C('#8fcf74'), bloom: 0.72 };
}

/* ----------------------------------------------------------------------------
   Scene 1 — The Green Silk: meadow, car, and a date between mannequins
---------------------------------------------------------------------------- */

function createMeadowScene(roomEnv) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, innerWidth / innerHeight, 0.1, 400);
  scene.environment = roomEnv;

  scene.add(createSky({ top: '#83aacb', horizon: '#f4e5c5', bottom: '#9fae8c' }));
  scene.fog = new THREE.Fog(0xdfe6cf, 28, 118);

  scene.add(new THREE.HemisphereLight(0xdcecff, 0x35462b, 1.15));

  const sun = new THREE.DirectionalLight(0xffe4b0, 3.4);
  sun.position.set(24, 30, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
  sun.shadow.camera.left = -26;
  sun.shadow.camera.right = 26;
  sun.shadow.camera.top = 26;
  sun.shadow.camera.bottom = -26;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 100;
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  scene.add(sun.target);

  const rim = new THREE.DirectionalLight(0xbfd8ff, 0.75);
  rim.position.set(-24, 12, -18);
  scene.add(rim);

  const terrainGeo = new THREE.PlaneGeometry(260, 260, 150, 150);
  terrainGeo.rotateX(-Math.PI / 2);
  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cLo = C('#314a26');
  const cHi = C('#5f7f3f');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h = meadowHeight(x, z);
    pos.setY(i, h);
    const t = clamp01((h + 3.2) / 6.8);
    const col = cLo.clone().lerp(cHi, t);
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();
  const terrain = new THREE.Mesh(terrainGeo, new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 1, metalness: 0
  }));
  terrain.receiveShadow = true;
  scene.add(terrain);

  scene.add(createGrassField(isMobile ? 9000 : 26000));

  for (let i = 0; i < 14; i++) {
    const rad = rrange(20, 62);
    const ang = rrange(0, Math.PI * 2);
    const x = Math.cos(ang) * rad;
    const z = Math.sin(ang) * rad;
    if (Math.abs(z) < 6) continue;
    const tree = createTree();
    tree.position.set(x, meadowHeight(x, z), z);
    tree.scale.setScalar(rrange(0.8, 1.5));
    scene.add(tree);
  }

  for (let i = 0; i < 6; i++) {
    const cloud = createCloud();
    cloud.position.set(rrange(-70, 70), rrange(18, 30), rrange(-70, 70));
    cloud.scale.setScalar(rrange(1.2, 2.4));
    scene.add(cloud);
  }

  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: 0xffe9c0, transparent: true, opacity: 0.85,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false
  }));
  sunGlow.position.set(70, 42, -60);
  sunGlow.scale.set(34, 34, 1);
  scene.add(sunGlow);

  const car = createCar();
  scene.add(car);

  const driver = createMannequin();
  const passenger = createMannequin();
  poseSit(driver);
  poseSit(passenger);
  driver.position.set(-0.22, -0.13, -0.26);
  passenger.position.set(-0.22, -0.13, 0.26);
  driver.rotation.y = Math.PI / 2;
  passenger.rotation.y = Math.PI / 2;
  driver.userData.torso.rotation.y = -0.3;
  passenger.userData.torso.rotation.y = 0.3;
  driver.userData.head.rotation.y = -0.55;
  passenger.userData.head.rotation.y = 0.55;
  driver.userData.shoulderR.rotation.x = -1.15;
  driver.userData.elbowR.rotation.x = -1.35;
  driver.userData.shoulderR.rotation.z = 0.25;
  car.add(driver);
  car.add(passenger);

  const trail = createMotes({
    count: isMobile ? 70 : 150,
    color: '#e9d7ae', size: 0.05, area: [10, 2.6, 6], speed: 0.1, opacity: 0.28, range: 2.6
  });
  scene.add(trail);

  const wideOff = V3(-12, 6.5, 15);
  const closeOff = V3(2.4, 2.05, 2.1);
  const offset = new THREE.Vector3();
  const lookAt = new THREE.Vector3();
  let carX = -26;
  let lastX = -26;

  function update(time, p, dt) {
    carX = lerp(-26, 30, p);
    const gY = meadowHeight(carX, 0);
    const ahead = meadowHeight(carX + 1.3, 0);
    car.position.set(carX, gY + 0.02, 0);
    car.rotation.z = -Math.atan2(ahead - gY, 1.3) * 0.55;
    car.rotation.y = 0;

    const dx = carX - lastX;
    lastX = carX;
    for (const wheel of car.userData.wheels) wheel.rotation.z -= dx / 0.33;

    const t = time;
    driver.userData.head.rotation.y = -0.55 + Math.sin(t * 0.6) * 0.12;
    passenger.userData.head.rotation.y = 0.55 + Math.sin(t * 0.52 + 1.4) * 0.1;
    driver.userData.torso.rotation.x = Math.sin(t * 0.5) * 0.02;
    passenger.userData.torso.rotation.x = Math.sin(t * 0.42 + 1.2) * 0.02;
    driver.userData.shoulderR.rotation.x = -1.15 + Math.sin(t * 0.8) * 0.16;
    driver.userData.elbowR.rotation.x = -1.35 + Math.sin(t * 0.9 + 0.6) * 0.12;
    passenger.userData.shoulderL.rotation.x = -0.55 + Math.sin(t * 0.75 + 0.8) * 0.18;
    passenger.userData.elbowL.rotation.x = -0.9 + Math.sin(t * 0.7) * 0.15;

    const k = easeInOut(clamp01((p - 0.3) / 0.5));
    offset.copy(wideOff).lerp(closeOff, k);
    offset.x += Math.sin(time * 0.25) * 0.35 * (1 - k);
    offset.y += Math.sin(time * 0.4 + 1) * 0.1 * (1 - k);
    camera.position.copy(car.position).add(offset);
    lookAt.set(car.position.x + 0.1, car.position.y + 1.0, 0);
    camera.lookAt(lookAt);

    sun.position.set(carX + 24, 30, 14);
    sun.target.position.set(carX, 0, 0);
    trail.position.set(carX - 1.8, gY + 0.3, 0);
  }

  return { scene, camera, update, fabricA: C('#2d5c38'), fabricB: C('#a7d07a'), bloom: 0.34 };
}

/* ----------------------------------------------------------------------------
   Scene 2 — Red satin: rooftop, skyline, a dance
---------------------------------------------------------------------------- */

function createCityScene(roomEnv) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 500);
  scene.environment = roomEnv;

  scene.add(createSky({ top: '#141a38', horizon: '#e78a55', bottom: '#2a1420' }));
  scene.fog = new THREE.Fog(0x2c1a26, 40, 190);

  scene.add(new THREE.HemisphereLight(0xffb37a, 0x141420, 0.55));
  const moon = new THREE.DirectionalLight(0x9fb7ff, 1.2);
  moon.position.set(-18, 26, 16);
  scene.add(moon);
  const warm = new THREE.PointLight(0xff9d5c, 90, 40, 2);
  warm.position.set(4, 5, 2);
  scene.add(warm);

  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: 0xff9d5a, transparent: true, opacity: 0.85,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false
  }));
  sunGlow.position.set(-55, 10, -90);
  sunGlow.scale.set(60, 60, 1);
  scene.add(sunGlow);

  const windowTextures = [0, 1, 2, 3].map((i) => makeWindowTexture(i));
  for (let i = 0; i < 80; i++) {
    const ang = rnd() * Math.PI * 2;
    const rad = rrange(24, 115);
    const x = Math.cos(ang) * rad;
    const z = Math.sin(ang) * rad;
    if (z > 9) continue;
    const w = rrange(3, 10);
    const d = rrange(3, 10);
    const h = rrange(5, 34) * (rad > 60 ? 1.4 : 1);
    const tex = pick(windowTextures).clone();
    tex.needsUpdate = true;
    tex.repeat.set(Math.max(1, Math.round(w / 4)), Math.max(2, Math.round(h / 6)));
    const mat = new THREE.MeshStandardMaterial({
      color: 0x0c1018,
      roughness: 0.85,
      metalness: 0.15,
      map: tex,
      emissive: 0xffc98a,
      emissiveMap: tex,
      emissiveIntensity: 1.1
    });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    b.position.set(x, h / 2 - 1.5, z);
    scene.add(b);
  }

  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(700 * 3);
  for (let i = 0; i < 700; i++) {
    const a = rnd() * Math.PI * 2;
    const r = rrange(60, 190);
    starPos[i * 3] = Math.cos(a) * r;
    starPos[i * 3 + 1] = rrange(30, 150);
    starPos[i * 3 + 2] = Math.sin(a) * r;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
    color: 0xffe9c8, size: 0.32, transparent: true, opacity: 0.85, depthWrite: false
  })));

  const floorMat = new THREE.MeshStandardMaterial({ color: 0x191b1f, roughness: 0.55, metalness: 0.35 });
  const floor = new THREE.Mesh(new RoundedBoxGeometry(22, 0.5, 16, 3, 0.1), floorMat);
  floor.position.set(0, -0.25, 0);
  floor.receiveShadow = true;
  scene.add(floor);

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xc8a46a, metalness: 1, roughness: 0.3 });
  [[0, 8.05, 22, 0.08], [0, -8.05, 22, 0.08], [11.05, 0, 0.08, 16]].forEach(([x, z, w, d]) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), goldMat);
    strip.position.set(x, 0.02, z);
    scene.add(strip);
  });

  [[0, 8.3, 22, 0.4], [0, -8.3, 22, 0.4], [11.3, 0, 0.4, 16.6], [-11.3, 0, 0.4, 16.6]].forEach(([x, z, w, d]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.9, d), floorMat);
    p.position.set(x, 0.45, z);
    scene.add(p);
  });

  const platform = new THREE.Mesh(
    new THREE.CylinderGeometry(2.4, 2.55, 0.12, 64),
    new THREE.MeshStandardMaterial({ color: 0x24262b, roughness: 0.35, metalness: 0.5 })
  );
  platform.position.set(0, 0.06, -0.4);
  scene.add(platform);
  const platformRim = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.02, 8, 100), goldMat);
  platformRim.rotation.x = Math.PI / 2;
  platformRim.position.set(0, 0.12, -0.4);
  scene.add(platformRim);

  const her = createMannequin();
  const him = createMannequin();
  poseDance(her);
  poseDance(him);
  addGown(her, { color: '#c2473e', length: 1.18, radius: 0.6 });
  her.position.set(0.55, 0.1, -0.4);
  him.position.set(-0.55, 0.1, -0.4);
  scene.add(her);
  scene.add(him);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.045, 4.2, 12),
    new THREE.MeshStandardMaterial({ color: 0x2a2a2e, metalness: 0.8, roughness: 0.35 })
  );
  pole.position.set(4.2, 2.1, 2.2);
  scene.add(pole);

  const flagMat = createSilkMaterial({ a: '#7a1524', b: '#ff6a55', sheen: 1.2, amp: 0.18, speed: 1.4 });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.5, 60, 30), flagMat);
  flag.position.set(5.55, 3.35, 2.2);
  scene.add(flag);

  const goldTip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), goldMat);
  goldTip.position.set(4.2, 4.25, 2.2);
  scene.add(goldTip);

  for (const side of [-1, 1]) {
    const chair = new THREE.Mesh(
      new RoundedBoxGeometry(1.5, 0.35, 0.8, 3, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x3a2426, roughness: 0.8 })
    );
    chair.position.set(side * 5.5, 0.3, 4.6);
    chair.rotation.y = side * 0.5;
    scene.add(chair);
  }

  const camFrom = V3(0.8, 1.75, 10.5);
  const camTo = V3(-0.2, 5.0, 7.6);
  const cameraPos = new THREE.Vector3();
  const target = new THREE.Vector3();

  function update(time, p) {
    const a = time * 0.22;
    const r = 0.5;
    her.position.set(Math.cos(a) * r + 0.1, 0.1 + Math.sin(time * 1.2) * 0.015, Math.sin(a) * r - 0.4);
    him.position.set(-Math.cos(a) * r + 0.1, 0.1 + Math.sin(time * 1.2 + 1) * 0.015, -Math.sin(a) * r - 0.4);
    her.rotation.y = Math.atan2(him.position.x - her.position.x, him.position.z - her.position.z);
    him.rotation.y = Math.atan2(her.position.x - him.position.x, her.position.z - him.position.z);

    her.userData.torso.rotation.z = Math.sin(time * 0.9) * 0.07;
    him.userData.torso.rotation.z = Math.sin(time * 0.9 + Math.PI) * 0.07;
    her.userData.head.rotation.z = Math.sin(time * 0.7) * 0.05;
    him.userData.head.rotation.z = Math.sin(time * 0.8 + 2) * 0.05;
    if (her.userData.gown) her.userData.gown.rotation.z = Math.sin(time * 0.8) * 0.035;

    flag.rotation.y = Math.sin(time * 0.4) * 0.06;

    cameraPos.copy(camFrom).lerp(camTo, easeInOut(p));
    cameraPos.x += Math.sin(time * 0.2) * 0.3;
    camera.position.copy(cameraPos);
    target.set(0.1, 1.35 + p * 0.2, -0.4);
    camera.lookAt(target);
  }

  return { scene, camera, update, fabricA: C('#5c1220'), fabricB: C('#e0766a'), bloom: 0.62 };
}

/* ----------------------------------------------------------------------------
   Scene 3 — Indigo denim: ocean, sailboat, descent into kelp
---------------------------------------------------------------------------- */

function createOceanScene(roomEnv) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, innerWidth / innerHeight, 0.1, 500);

  scene.add(createSky({ top: '#0b1d30', horizon: '#d2946a', bottom: '#04121c' }));
  scene.fog = new THREE.Fog(0x0a2231, 26, 160);

  scene.add(new THREE.HemisphereLight(0xaed4d8, 0x081824, 0.9));
  const sun = new THREE.DirectionalLight(0xffc99c, 1.8);
  sun.position.set(-30, 22, -60);
  scene.add(sun);

  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: 0xffb483, transparent: true, opacity: 0.9,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false
  }));
  sunGlow.position.set(-90, 14, -160);
  sunGlow.scale.set(70, 70, 1);
  scene.add(sunGlow);

  const oceanGeo = new THREE.PlaneGeometry(420, 420, isMobile ? 100 : 160, isMobile ? 100 : 160);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanMat = withTime(new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: C('#0a2f42') },
      uShallow: { value: C('#2f7d88') },
      uHorizon: { value: C('#d2946a') },
      uSky: { value: C('#f0c9a2') }
    },
    vertexShader: /* glsl */`
      uniform float uTime;
      varying float vWave;
      varying vec3 vWorld;
      void main() {
        vec3 p = position;
        float w = sin(p.x * 0.16 + uTime * 1.05) * 0.5
                + sin(p.z * 0.21 - uTime * 0.85) * 0.38
                + sin((p.x + p.z) * 0.085 + uTime * 0.5) * 0.7;
        p.y += w * 0.42;
        vWave = w;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */`
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec3 uHorizon;
      uniform vec3 uSky;
      varying float vWave;
      varying vec3 vWorld;
      void main() {
        float band = smoothstep(-1.4, 1.4, vWave);
        vec3 col = mix(uDeep, uShallow, band * 0.55);
        vec3 viewDir = normalize(cameraPosition - vWorld);
        float fres = pow(1.0 - clamp(viewDir.y, 0.0, 1.0), 2.2);
        col = mix(col, uSky, fres * 0.5);
        float sp = sin(vWorld.x * 2.2 + uTime * 1.6) * sin(vWorld.z * 2.6 - uTime * 1.2);
        float sparkle = pow(max(0.0, sp), 18.0);
        col += vec3(1.0, 0.86, 0.62) * sparkle * 0.5;
        float dist = distance(cameraPosition, vWorld);
        col = mix(col, uHorizon, smoothstep(90.0, 210.0, dist) * 0.7);
        gl_FragColor = vec4(col, 1.0);
      }
    `
  }));
  const ocean = new THREE.Mesh(oceanGeo, oceanMat);
  scene.add(ocean);

  // sailboat
  const boat = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xe9e3d4, roughness: 0.45, metalness: 0.1 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c4029, roughness: 0.8 });
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 3.2, 6, 18), hullMat);
  hull.rotation.z = Math.PI / 2;
  hull.scale.set(1, 0.55, 0.55);
  hull.position.y = 0.25;
  boat.add(hull);
  const cabin = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.45, 0.7, 3, 0.1), hullMat);
  cabin.position.set(-0.4, 0.6, 0);
  boat.add(cabin);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 4.4, 10), woodMat);
  mast.position.set(0.25, 2.6, 0);
  boat.add(mast);
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.8, 8), woodMat);
  boom.rotation.z = Math.PI / 2;
  boom.position.set(-0.95, 1.5, 0);
  boat.add(boom);

  const sailMat = createSilkMaterial({ a: '#f2f0e8', b: '#cfd8d2', sheen: 0.7, amp: 0.06, speed: 0.8 });
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.4, 40, 40), sailMat);
  sail.position.set(-0.95, 2.9, 0);
  sail.rotation.y = Math.PI / 2;
  sail.rotation.z = 0.1;
  boat.add(sail);

  const jib = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.8, 30, 30), sailMat);
  jib.position.set(1.05, 2.4, 0);
  jib.rotation.y = Math.PI / 2;
  jib.rotation.z = -0.35;
  boat.add(jib);

  boat.position.set(8, 0.1, -8);
  boat.rotation.y = -0.3;
  scene.add(boat);

  // kelp forest
  const kelpMat = new THREE.MeshStandardMaterial({
    color: 0x185042, roughness: 0.85, metalness: 0.05,
    side: THREE.DoubleSide, transparent: true, opacity: 0.92
  });
  const kelpClumps = [];
  for (let i = 0; i < 16; i++) {
    const clump = new THREE.Group();
    const x = rrange(-8, 8);
    const z = rrange(-9, 2);
    clump.position.set(x, -0.2, z);
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(new THREE.PlaneGeometry(rrange(0.14, 0.26), rrange(4, 8), 1, 10), kelpMat);
      blade.position.set(rrange(-0.35, 0.35), -blade.geometry.parameters.height / 2, rrange(-0.35, 0.35));
      blade.rotation.y = rnd() * Math.PI;
      blade.rotation.z = rrange(-0.12, 0.12);
      clump.add(blade);
    }
    clump.userData.phase = rnd() * Math.PI * 2;
    scene.add(clump);
    kelpClumps.push(clump);
  }

  // drifting mannequin in a sea-silk gown
  const swimmer = createMannequin();
  addGown(swimmer, { color: '#9fd6c8', length: 1.1, radius: 0.5 });
  swimmer.position.set(0, -3.1, -1);
  swimmer.rotation.z = -0.35;
  scene.add(swimmer);

  // bubble column
  scene.add(createMotes({
    count: isMobile ? 120 : 260,
    color: '#a9e4e2', size: 0.08, area: [14, 8, 12],
    speed: 0.35, opacity: 0.5, range: 8
  }));

  // light shafts
  for (let i = 0; i < 3; i++) {
    const shaft = new THREE.Mesh(
      new THREE.PlaneGeometry(1.8, 16),
      new THREE.MeshBasicMaterial({
        color: 0x7fd4d8, transparent: true, opacity: 0.055,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      })
    );
    shaft.position.set(-3 + i * 3, -5, -5);
    shaft.rotation.z = 0.18 + i * 0.04;
    scene.add(shaft);
  }

  const camFrom = V3(0, 5.8, 12);
  const camTo = V3(0, -2.5, 6.4);
  const lookFrom = V3(5, 1.5, -12);
  const lookTo = V3(0, -3.0, -2);
  const camPos = new THREE.Vector3();
  const look = new THREE.Vector3();

  function update(time, p) {
    const k = easeInOut(p);
    camPos.copy(camFrom).lerp(camTo, k);
    camPos.x += Math.sin(time * 0.2) * 0.25;
    camera.position.copy(camPos);
    look.copy(lookFrom).lerp(lookTo, easeInOut(p));
    camera.lookAt(look);

    boat.position.y = 0.1 + Math.sin(time * 0.6) * 0.18;
    boat.rotation.z = Math.sin(time * 0.5) * 0.035;
    boat.rotation.x = Math.sin(time * 0.4 + 1) * 0.02;

    for (const clump of kelpClumps) {
      clump.rotation.z = Math.sin(time * 0.5 + clump.userData.phase) * 0.14;
      clump.rotation.x = Math.sin(time * 0.35 + clump.userData.phase * 1.3) * 0.08;
    }

    swimmer.position.y = -3.1 + Math.sin(time * 0.5) * 0.2;
    swimmer.position.x = Math.sin(time * 0.3) * 0.6;
    swimmer.rotation.z = -0.35 + Math.sin(time * 0.4) * 0.08;

    // above water: pale haze, below: deep teal
    const depth = camPos.y;
    if (depth > 0) scene.fog.color.copy(C('#c9b49b')).lerp(C('#0a2231'), 1 - clamp01(depth / 6));
    else scene.fog.color.copy(C('#0a2231'));
  }

  return { scene, camera, update, fabricA: C('#163a5a'), fabricB: C('#6fa7c8'), bloom: 0.5 };
}

/* ----------------------------------------------------------------------------
   Scene 4 — Black velvet: gala ballroom, chandelier, runway
---------------------------------------------------------------------------- */

function createGalaScene(roomEnv) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 120);
  scene.environment = roomEnv;

  scene.add(createSky({ top: '#050406', horizon: '#1a1112', bottom: '#050406' }));
  scene.fog = new THREE.Fog(0x0a0708, 24, 70);

  scene.add(new THREE.HemisphereLight(0xffd9a8, 0x120a0c, 0.35));

  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x0d0b0c, roughness: 0.18, metalness: 0.85, envMapIntensity: 1.2
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(34, 0.2, 42), floorMat);
  floor.position.set(0, -0.1, -4);
  floor.receiveShadow = true;
  scene.add(floor);

  const runwayMat = new THREE.MeshStandardMaterial({ color: 0x1c1517, roughness: 0.22, metalness: 0.6 });
  const runway = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.18, 20), runwayMat);
  runway.position.set(0, 0.09, 3);
  scene.add(runway);
  [-2.15, 2.15].forEach((x) => {
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 20), new THREE.MeshStandardMaterial({
      color: 0xc8a46a, metalness: 1, roughness: 0.25, emissive: 0x3a2a12, emissiveIntensity: 0.6
    }));
    edge.position.set(x, 0.19, 3);
    scene.add(edge);
  });

  // columns
  const marble = new THREE.MeshStandardMaterial({ color: 0x24201f, roughness: 0.35, metalness: 0.4, envMapIntensity: 0.8 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xc8a46a, metalness: 1, roughness: 0.22 });
  [-9, 9].forEach((x) => {
    for (let i = 0; i < 3; i++) {
      const z = -11 + i * 7;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 8.5, 24), marble);
      col.position.set(x, 4.25, z);
      scene.add(col);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.35, 24), goldMat);
      base.position.set(x, 0.18, z);
      scene.add(base);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.6, 0.35, 24), goldMat);
      cap.position.set(x, 8.4, z);
      scene.add(cap);
    }
  });

  // back wall + monogram
  const wall = new THREE.Mesh(new THREE.BoxGeometry(30, 14, 0.5), new THREE.MeshStandardMaterial({ color: 0x120d0e, roughness: 0.8 }));
  wall.position.set(0, 6, -14);
  scene.add(wall);
  const monogram = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 2.8),
    new THREE.MeshBasicMaterial({ map: makeMonogramTexture('MV'), transparent: true, opacity: 0.95 })
  );
  monogram.position.set(0, 6.4, -13.7);
  scene.add(monogram);

  // curtains
  const curtainMat = new THREE.MeshPhysicalMaterial({
    color: 0x160e12, roughness: 0.9, sheen: 1, sheenColor: C('#5a2a33'), side: THREE.DoubleSide
  });
  [-1, 1].forEach((side) => {
    const curtain = new THREE.Mesh(new THREE.PlaneGeometry(5, 12, 20, 20), curtainMat);
    curtain.position.set(side * 11, 6, -7);
    curtain.rotation.y = side * -0.35;
    scene.add(curtain);
  });

  // chandelier
  const chandelier = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.07, 10, 80), goldMat);
  ring.rotation.x = Math.PI / 2;
  chandelier.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.05, 8, 60), goldMat);
  ring2.rotation.x = Math.PI / 2;
  ring2.position.y = -0.4;
  chandelier.add(ring2);
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d8, emissive: 0xffe2a8, emissiveIntensity: 4.0, roughness: 0.15
  });
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * Math.PI * 2;
    const crystal = new THREE.Mesh(new THREE.IcosahedronGeometry(rrange(0.05, 0.1), 0), crystalMat);
    crystal.position.set(Math.cos(a) * rrange(0.9, 1.75), rrange(-0.8, 0.2), Math.sin(a) * rrange(0.9, 1.75));
    chandelier.add(crystal);
  }
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 3.6, 6), goldMat);
  chain.position.y = 2;
  chandelier.add(chain);
  chandelier.position.set(0, 8.2, 1);
  scene.add(chandelier);

  const chandLight = new THREE.PointLight(0xffd9a0, 90, 30, 2);
  chandLight.position.set(0, 8.6, 1);
  scene.add(chandLight);

  // spotlights
  const spotA = new THREE.SpotLight(0xffe6c0, 260, 40, 0.5, 0.6, 1.6);
  spotA.position.set(-6, 11, 10);
  spotA.target.position.set(0, 0, 4);
  scene.add(spotA);
  scene.add(spotA.target);
  const spotB = new THREE.SpotLight(0xffd8b0, 220, 40, 0.5, 0.6, 1.6);
  spotB.position.set(6, 11, 10);
  spotB.target.position.set(0, 0, 4);
  scene.add(spotB);
  scene.add(spotB.target);

  // gala mannequins — black velvet looks
  const walkers = [];
  const gownColors = ['#0e0b0c', '#171014', '#0b0a0c'];
  for (let i = 0; i < 3; i++) {
    const m = createMannequin();
    addGown(m, { color: gownColors[i], length: 1.2, radius: 0.58, train: i === 0 });
    m.position.set([-1.1, 0.9, -0.2][i], 0.12, 2 + i * 4);
    m.scale.setScalar(0.98);
    scene.add(m);
    walkers.push({ mesh: m, phase: i * 2.2, x: m.position.x, speed: 0.55 + i * 0.08 });
  }

  // gold details glinting
  const goldDust = createMotes({
    count: isMobile ? 90 : 200, color: '#e8cf9a', size: 0.045,
    area: [18, 8, 20], center: [0, 0, 0], speed: 0.12, opacity: 0.28, range: 8
  });
  scene.add(goldDust);

  const camFrom = V3(0, 2.0, 15.5);
  const camTo = V3(0, 1.8, 9.2);
  const lookFrom = V3(0, 2.1, 0);
  const lookTo = V3(0, 2.5, -2);
  const camPos = new THREE.Vector3();
  const look = new THREE.Vector3();

  function update(time, p) {
    const k = easeInOut(p);
    camPos.copy(camFrom).lerp(camTo, k);
    camera.position.copy(camPos);
    look.copy(lookFrom).lerp(lookTo, k);
    camera.lookAt(look);

    chandelier.rotation.y = time * 0.04;
    chandLight.intensity = 88 + Math.sin(time * 1.6) * 5;

    for (const w of walkers) {
      const z = -3 + ((time * w.speed + w.phase * 3) % 15);
      w.mesh.position.z = z;
      w.mesh.position.x = w.x + Math.sin(time * 0.5 + w.phase) * 0.18;
      w.mesh.position.y = 0.12 + Math.abs(Math.sin(time * 2.2 + w.phase)) * 0.025;
      w.mesh.rotation.y = Math.sin(time * 0.35 + w.phase) * 0.12;
      animateWalk(w.mesh, time, w.phase);
      if (w.mesh.userData.gown) w.mesh.userData.gown.rotation.z = Math.sin(time * 1.1 + w.phase) * 0.04;
    }
  }

  return { scene, camera, update, fabricA: C('#0d0a0d'), fabricB: C('#6c5426'), bloom: 0.95 };
}

/* ----------------------------------------------------------------------------
   Scene 5 — White lace: snow chapel, the final look
---------------------------------------------------------------------------- */

function createChapelScene(roomEnv) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 120);
  scene.environment = roomEnv;

  scene.add(createSky({ top: '#cfd8e2', horizon: '#f4f0e6', bottom: '#e6e2d8' }));
  scene.fog = new THREE.Fog(0xe9e7e2, 10, 60);

  scene.add(new THREE.HemisphereLight(0xf2f4ff, 0xd8d4c8, 1.15));
  const sun = new THREE.DirectionalLight(0xfff4dd, 1.8);
  sun.position.set(6, 18, 8);
  scene.add(sun);
  const altarLight = new THREE.SpotLight(0xffedc4, 220, 30, 0.55, 0.7, 1.6);
  altarLight.position.set(0, 9, 4);
  altarLight.target.position.set(0, 1, -8);
  scene.add(altarLight);
  scene.add(altarLight.target);

  const marble = new THREE.MeshStandardMaterial({ color: 0xdfdcd3, roughness: 0.4, metalness: 0.08, envMapIntensity: 0.5 });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(30, 0.2, 44), marble);
  floor.position.set(0, -0.1, -4);
  floor.receiveShadow = true;
  scene.add(floor);

  // columns and arches
  const archMat = new THREE.MeshStandardMaterial({ color: 0xe8e5dc, roughness: 0.5, metalness: 0.05 });
  for (let i = 0; i < 5; i++) {
    const z = -10 + i * 3.4;
    [-3.4, 3.4].forEach((x) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 5.6, 20), archMat);
      col.position.set(x, 2.8, z);
      scene.add(col);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.54, 0.3, 20), archMat);
      base.position.set(x, 0.15, z);
      scene.add(base);
    });
    const arch = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.17, 8, 40, Math.PI), archMat);
    arch.position.set(0, 5.6, z);
    scene.add(arch);
  }

  // back wall, rose window
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(14, 12, 0.4), new THREE.MeshStandardMaterial({
    color: 0xe4e0d6, roughness: 0.7
  }));
  backWall.position.set(0, 6, -12.2);
  scene.add(backWall);

  const rose = new THREE.Mesh(
    new THREE.CircleGeometry(2.1, 48),
    new THREE.MeshBasicMaterial({ color: 0xffecc4, transparent: true, opacity: 0.95 })
  );
  rose.position.set(0, 6, -11.95);
  scene.add(rose);
  const roseLace = new THREE.Mesh(
    new THREE.CircleGeometry(2.1, 48),
    new THREE.MeshBasicMaterial({ map: laceTex, transparent: true, opacity: 0.75, depthWrite: false })
  );
  roseLace.position.set(0, 6, -11.9);
  scene.add(roseLace);
  const roseRim = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.06, 8, 64), new THREE.MeshStandardMaterial({
    color: 0xc8a46a, metalness: 1, roughness: 0.3
  }));
  roseRim.position.set(0, 6, -11.88);
  scene.add(roseRim);

  // altar
  const altar = new THREE.Mesh(new THREE.BoxGeometry(6, 0.7, 2.4), marble);
  altar.position.set(0, 0.35, -8);
  scene.add(altar);
  const altarCloth = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.4), new THREE.MeshStandardMaterial({
    color: 0xfbf8ef, roughness: 0.9
  }));
  altarCloth.rotation.x = -Math.PI / 2;
  altarCloth.position.set(0, 0.71, -8);
  scene.add(altarCloth);

  // candles
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, rrange(0.4, 0.8), 10), new THREE.MeshStandardMaterial({
        color: 0xf4eddc, roughness: 0.7
      }));
      candle.position.set(side * (2.2 + i * 0.35), 0.75, -8.6 + i * 0.5);
      scene.add(candle);
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc26a }));
      flame.position.set(candle.position.x, candle.position.y + candle.geometry.parameters.height / 2 + 0.04, candle.position.z);
      flame.scale.y = 1.6;
      scene.add(flame);
    }
  }
  const candleLight = new THREE.PointLight(0xffc98c, 30, 14, 2);
  candleLight.position.set(2.4, 1.4, -8);
  scene.add(candleLight);

  // bride mannequin
  const bride = createMannequin();
  addGown(bride, { color: '#f6f2e8', lace: true, length: 1.35, radius: 0.72, train: true });
  bride.position.set(0, 0.72, -7.6);
  bride.rotation.y = Math.PI;
  bride.userData.shoulderL.rotation.x = -0.25;
  bride.userData.shoulderR.rotation.x = -0.25;
  bride.userData.elbowL.rotation.x = -0.55;
  bride.userData.elbowR.rotation.x = -0.55;
  scene.add(bride);

  // veil
  const veilMat = new THREE.MeshBasicMaterial({
    map: laceTex, transparent: true, opacity: 0.22, side: THREE.DoubleSide,
    depthWrite: false, color: 0xffffff
  });
  const veil = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.1, 32, 1, true), veilMat);
  veil.position.set(0, 1.55, -7.85);
  scene.add(veil);

  // snow
  scene.add(createMotes({
    count: isMobile ? 220 : 520, color: '#ffffff', size: 0.075,
    area: [26, 12, 26], center: [0, 0, -2], speed: 0.28, opacity: 0.75, range: 12
  }));

  const camFrom = V3(0, 1.6, 9.5);
  const camTo = V3(0, 3.7, 4.2);
  const lookFrom = V3(0, 2.3, -8);
  const lookTo = V3(0, 1.6, -7.6);
  const camPos = new THREE.Vector3();
  const look = new THREE.Vector3();

  function update(time, p) {
    const k = easeInOut(p);
    camPos.copy(camFrom).lerp(camTo, k);
    camPos.x += Math.sin(time * 0.18) * 0.15;
    camera.position.copy(camPos);
    look.copy(lookFrom).lerp(lookTo, k);
    camera.lookAt(look);

    veil.rotation.y = Math.sin(time * 0.4) * 0.06;
    veil.rotation.z = Math.sin(time * 0.3) * 0.02;
    candleLight.intensity = 28 + Math.sin(time * 7.5) * 4 + Math.sin(time * 3.1) * 2;
    bride.userData.torso.rotation.z = Math.sin(time * 0.5) * 0.012;
  }

  return { scene, camera, update, fabricA: C('#e9e4d8'), fabricB: C('#ffffff'), bloom: 0.42 };
}

/* ----------------------------------------------------------------------------
   Scene 6 — Finale: five fabrics converge into the monogram
---------------------------------------------------------------------------- */

function makeRibbonGeometry(phase, turns = 2.4, height = 7.4, radius = 3.9, width = 0.24) {
  const segments = 220;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const angle = phase + t * Math.PI * 2 * turns;
    const r = radius * (1 - t) + 0.5 * t;
    const y = -height * 0.5 + t * height;
    const cx = Math.cos(angle) * r;
    const cz = Math.sin(angle) * r;
    positions.push(cx, y - width * 0.5, cz, cx, y + width * 0.5, cz);
    uvs.push(t, 0, t, 1);
    if (i < segments) {
      const k = i * 2;
      indices.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createFinaleScene(roomEnv) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 80);

  scene.add(new THREE.AmbientLight(0xfff0d8, 0.35));
  const key = new THREE.PointLight(0xffe0b0, 70, 30, 2);
  key.position.set(3, 5, 6);
  scene.add(key);
  const rim = new THREE.PointLight(0xc8a46a, 50, 26, 2);
  rim.position.set(-4, 2, -4);
  scene.add(rim);

  const ribbonGroup = new THREE.Group();
  const ribbons = [
    { a: '#1f4a2e', b: '#8fcf74', phase: 0.0 },
    { a: '#5c1220', b: '#e0766a', phase: 1.25 },
    { a: '#163a5a', b: '#6fa7c8', phase: 2.5 },
    { a: '#151013', b: '#8a6a34', phase: 3.75 },
    { a: '#e9e4d8', b: '#ffffff', phase: 5.0 }
  ];
  for (const r of ribbons) {
    const mat = createSilkMaterial({ a: r.a, b: r.b, sheen: 1.15, amp: 0.05, speed: 0.7 });
    const mesh = new THREE.Mesh(makeRibbonGeometry(r.phase), mat);
    mesh.rotation.y = r.phase * 0.3;
    ribbonGroup.add(mesh);
  }
  scene.add(ribbonGroup);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.035, 10, 90),
    new THREE.MeshStandardMaterial({ color: 0xffe1a8, emissive: 0xffc76a, emissiveIntensity: 2.4, metalness: 1, roughness: 0.25 })
  );
  ring.position.y = 0.2;
  ring.rotation.x = Math.PI / 2;
  scene.add(ring);

  const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: 0xffe0a8, transparent: true, opacity: 0.75,
    blending: THREE.AdditiveBlending, depthWrite: false
  }));
  coreGlow.position.set(0, 0.2, 0);
  coreGlow.scale.set(5, 5, 1);
  scene.add(coreGlow);

  scene.add(createMotes({
    count: isMobile ? 180 : 420, color: '#e8cf9a', size: 0.04,
    area: [12, 9, 12], speed: 0.1, opacity: 0.45, range: 9
  }));

  const camFrom = V3(0, 0.8, 11.2);
  const camTo = V3(0, 0.5, 8.2);
  const camPos = new THREE.Vector3();
  const look = V3(0, 0.1, 0);

  function update(time, p) {
    const k = easeInOut(p);
    camPos.copy(camFrom).lerp(camTo, k);
    camPos.x += Math.sin(time * 0.12) * 0.35;
    camera.position.copy(camPos);
    camera.lookAt(look);

    ribbonGroup.rotation.y = time * 0.09;
    ribbonGroup.rotation.z = Math.sin(time * 0.2) * 0.04;
    ring.rotation.z = time * 0.3;
    coreGlow.material.opacity = 0.55 + Math.sin(time * 1.2) * 0.12;
  }

  return { scene, camera, update, fabricA: C('#1a1a12'), fabricB: C('#c8a46a'), bloom: 0.85 };
}

/* ----------------------------------------------------------------------------
   Scene registry
---------------------------------------------------------------------------- */

export function createScenes(roomEnv) {
  return {
    intro: createIntroScene(),
    meadow: createMeadowScene(roomEnv),
    city: createCityScene(roomEnv),
    ocean: createOceanScene(roomEnv),
    gala: createGalaScene(roomEnv),
    chapel: createChapelScene(roomEnv),
    finale: createFinaleScene(roomEnv)
  };
}
