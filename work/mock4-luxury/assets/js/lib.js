/* ============================================================================
   MAISON VERDANT — shared WebGL library
   Utilities, procedural textures, shader materials, cloth mannequins, car.
   All geometry is procedural — no licensed 3D models required.
   ============================================================================ */

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export { THREE, RoundedBoxGeometry };

/* ------------------------------- utilities ------------------------------- */

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const C = (hex) => new THREE.Color(hex);

let _seed = 20260214;
export function rnd() {
  _seed = (_seed * 1664525 + 1013904223) % 4294967296;
  return _seed / 4294967296;
}
export const rrange = (a, b) => a + rnd() * (b - a);
export const pick = (arr) => arr[Math.floor(rnd() * arr.length)];

export const isMobile = window.matchMedia('(max-width: 760px)').matches;
export const DPR = Math.min(window.devicePixelRatio || 1, isMobile ? 1.6 : 1.9);

/* --------------------------- animated materials --------------------------- */

export const timedMaterials = [];

export function withTime(mat) {
  if (mat.uniforms && mat.uniforms.uTime) timedMaterials.push(mat);
  return mat;
}

export function updateTimedMaterials(time) {
  for (let i = 0; i < timedMaterials.length; i++) {
    timedMaterials[i].uniforms.uTime.value = time;
  }
}

/* ---------------------------- procedural maps ---------------------------- */

export function makeWeaveTexture({ base = '#efe8da', thread = 'rgba(140,124,96,0.20)', repeat = [3, 3] } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = base;
  x.fillRect(0, 0, 256, 256);
  x.strokeStyle = thread;
  x.lineWidth = 1;
  for (let i = 0; i < 256; i += 4) {
    x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.stroke();
    x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke();
  }
  for (let i = 0; i < 1800; i++) {
    x.fillStyle = `rgba(70,56,40,${rnd() * 0.07})`;
    x.fillRect(rnd() * 256, rnd() * 256, 1.6, 1.6);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function makeWindowTexture(variant = 0) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#080b12';
  x.fillRect(0, 0, 128, 256);
  const warm = ['#ffcf8f', '#ffd9a3', '#ffe9c2'];
  const cool = ['#9fc4d8', '#b9d9e6', '#7e9bb0'];
  for (let row = 0; row < 26; row++) {
    for (let col = 0; col < 7; col++) {
      if (rnd() < 0.46 + variant * 0.04) {
        x.fillStyle = rnd() < 0.72 ? pick(warm) : pick(cool);
        x.globalAlpha = 0.25 + rnd() * 0.7;
        x.fillRect(8 + col * 16, 8 + row * 9, 7, 4);
      }
    }
  }
  x.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeLaceTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d');
  x.clearRect(0, 0, 512, 512);
  x.strokeStyle = 'rgba(255,255,255,0.9)';
  x.fillStyle = 'rgba(255,255,255,0.85)';
  x.lineWidth = 1.4;
  for (let gy = 0; gy < 8; gy++) {
    for (let gx = 0; gx < 8; gx++) {
      const cx = 32 + gx * 64, cy = 32 + gy * 64;
      for (let r = 22; r > 6; r -= 7) {
        x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke();
      }
      for (let p = 0; p < 8; p++) {
        const a = (p / 8) * Math.PI * 2;
        x.beginPath();
        x.ellipse(cx + Math.cos(a) * 25, cy + Math.sin(a) * 25, 6, 2.6, a, 0, Math.PI * 2);
        x.stroke();
      }
      x.beginPath();
      x.arc(cx, cy, 3.2, 0, Math.PI * 2);
      x.fill();
    }
  }
  x.lineWidth = 0.8;
  for (let i = 0; i < 512; i += 32) {
    x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 512); x.stroke();
    x.beginPath(); x.moveTo(0, i); x.lineTo(512, i); x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeGlowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,240,205,0.75)');
  g.addColorStop(1, 'rgba(255,220,160,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeMonogramTexture(text = 'MV') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const x = c.getContext('2d');
  x.clearRect(0, 0, 512, 256);
  x.fillStyle = '#d9ba84';
  x.font = '300 156px Georgia, serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(text, 256, 134);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export const glowTex = makeGlowTexture();
export const laceTex = makeLaceTexture();

/* -------------------------------- sky ------------------------------------ */

export function createSky({ top = '#7fa3c8', horizon = '#f6e7c8', bottom = '#a8b79a' } = {}) {
  const geo = new THREE.SphereGeometry(230, 32, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: C(top) },
      uHorizon: { value: C(horizon) },
      uBottom: { value: C(bottom) }
    },
    vertexShader: /* glsl */`
      varying vec3 vWorld;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 uTop;
      uniform vec3 uHorizon;
      uniform vec3 uBottom;
      varying vec3 vWorld;
      void main() {
        vec3 dir = normalize(vWorld - cameraPosition);
        float h = dir.y;
        vec3 col;
        if (h >= 0.0) {
          col = mix(uHorizon, uTop, pow(clamp(h, 0.0, 1.0), 0.62));
        } else {
          col = mix(uHorizon, uBottom, pow(clamp(-h, 0.0, 1.0), 0.55));
        }
        float warm = pow(max(0.0, 1.0 - abs(h) * 5.0), 3.0);
        col += vec3(0.06, 0.035, 0.012) * warm;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return mesh;
}

/* ------------------------------- silk ------------------------------------ */

export const silkMaterials = [];

export function createSilkMaterial({ a = '#2e6b3f', b = '#7fbf6a', sheen = 0.8, amp = 0.12, speed = 1 } = {}) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: C(a) },
      uColorB: { value: C(b) },
      uSheen: { value: sheen },
      uAmp: { value: amp },
      uSpeed: { value: speed },
      uMap: { value: null },
      uHasMap: { value: 0 },
      uMapMix: { value: 0.86 }
    },
    vertexShader: /* glsl */`
      uniform float uTime;
      uniform float uAmp;
      uniform float uSpeed;
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec3 p = position;
        float t = uTime * uSpeed;
        p.z += sin(p.x * 2.1 + t * 1.4) * uAmp;
        p.z += sin(p.y * 3.2 - t * 1.05) * uAmp * 0.75;
        p.z += sin(p.x * 5.6 + p.y * 2.2 + t * 0.8) * uAmp * 0.32;
        vNormalV = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vViewPos = mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uSheen;
      uniform sampler2D uMap;
      uniform float uHasMap;
      uniform float uMapMix;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        float fold = sin(vUv.x * 24.0 + sin(vUv.y * 8.0 + uTime * 0.55) * 2.2) * 0.5 + 0.5;
        float fold2 = sin(vUv.y * 38.0 - uTime * 0.4) * 0.5 + 0.5;
        vec3 col = mix(uColorA, uColorB, clamp(fold * 0.66 + fold2 * 0.34, 0.0, 1.0));
        if (uHasMap > 0.5) {
          vec3 tex = texture2D(uMap, vUv).rgb;
          col = mix(col, tex * (0.72 + fold * 0.55), uMapMix);
        }
        vec3 viewDir = normalize(-vViewPos);
        float fres = pow(1.0 - abs(dot(normalize(vNormalV), viewDir)), 2.1);
        col += uSheen * fres * vec3(0.42, 0.34, 0.2);
        float thread = smoothstep(0.982, 1.0, sin(vUv.x * 190.0 + vUv.y * 7.0) * 0.5 + 0.5);
        col += thread * vec3(0.4, 0.3, 0.15) * 0.5;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  silkMaterials.push(mat);
  return withTime(mat);
}

export function applyFabricMap(texture) {
  for (let i = 0; i < silkMaterials.length; i++) {
    const m = silkMaterials[i];
    m.uniforms.uMap.value = texture;
    m.uniforms.uHasMap.value = 1;
  }
}

/* ------------------------------- motes ----------------------------------- */

export function createMotes({
  count = 260,
  color = '#ffe9c4',
  size = 0.055,
  area = [18, 10, 18],
  center = [0, 0, 0],
  speed = 0.18,
  opacity = 0.7,
  range = null
} = {}) {
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  const r = range || area[1];
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (rnd() - 0.5) * area[0];
    positions[i * 3 + 1] = rnd() * r;
    positions[i * 3 + 2] = (rnd() - 0.5) * area[2];
    speeds[i] = speed * (0.4 + rnd() * 1.3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  const mat = withTime(new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: C(color) },
      uSize: { value: size },
      uRange: { value: r },
      uOpacity: { value: opacity },
      uOffsetY: { value: center[1] }
    },
    vertexShader: /* glsl */`
      attribute float aSpeed;
      uniform float uTime;
      uniform float uSize;
      uniform float uRange;
      uniform float uOffsetY;
      varying float vFade;
      void main() {
        vec3 p = position;
        p.y = uOffsetY + mod(position.y - uTime * aSpeed, uRange);
        p.x = position.x;
        p.z = position.z;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = uSize * (280.0 / max(0.001, -mv.z));
        gl_Position = projectionMatrix * mv;
        vFade = smoothstep(0.0, 1.6, p.y - uOffsetY) * smoothstep(uRange, uRange - 3.0, p.y - uOffsetY);
      }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vFade;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        float a = smoothstep(0.5, 0.06, d) * uOpacity * vFade;
        if (a < 0.01) discard;
        gl_FragColor = vec4(uColor, a);
      }
    `
  }));
  const points = new THREE.Points(geo, mat);
  points.position.set(center[0], 0, center[2]);
  points.frustumCulled = false;
  return points;
}

/* ---------------------------- cloth mannequin ---------------------------- */

const linenTexture = makeWeaveTexture({ base: '#efe7d8', thread: 'rgba(138,120,92,0.22)', repeat: [3, 3] });

export const mannequinMat = new THREE.MeshStandardMaterial({
  map: linenTexture,
  color: 0xffffff,
  roughness: 0.94,
  metalness: 0.02
});

const stitchMat = new THREE.MeshStandardMaterial({ color: 0x9a8565, roughness: 0.6, metalness: 0.35 });

function part(parent, geo, mat, pos, rot) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(pos[0], pos[1], pos[2]);
  if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function createMannequin() {
  const root = new THREE.Group();

  const hips = new THREE.Group();
  hips.position.y = 0.92;
  root.add(hips);
  part(hips, new THREE.CapsuleGeometry(0.142, 0.12, 6, 16), mannequinMat, [0, 0, 0]);
  part(hips, new THREE.TorusGeometry(0.148, 0.007, 6, 28), stitchMat, [0, 0.1, 0], [Math.PI / 2, 0, 0]);

  const torso = new THREE.Group();
  torso.position.y = 0.08;
  hips.add(torso);
  part(torso, new THREE.CapsuleGeometry(0.168, 0.30, 6, 18), mannequinMat, [0, 0.24, 0]);
  part(torso, new THREE.CylinderGeometry(0.045, 0.056, 0.12, 12), mannequinMat, [0, 0.50, 0]);
  part(torso, new THREE.TorusGeometry(0.052, 0.006, 6, 22), stitchMat, [0, 0.545, 0], [Math.PI / 2, 0, 0]);

  const head = new THREE.Group();
  head.position.y = 0.62;
  torso.add(head);
  const skull = part(head, new THREE.SphereGeometry(0.115, 26, 20), mannequinMat, [0, 0.035, 0]);
  skull.scale.set(0.93, 1.16, 0.96);

  function makeArm(sign) {
    const shoulder = new THREE.Group();
    shoulder.position.set(sign * 0.19, 0.42, 0);
    torso.add(shoulder);
    part(shoulder, new THREE.SphereGeometry(0.055, 14, 12), mannequinMat, [0, 0, 0]);
    part(shoulder, new THREE.CapsuleGeometry(0.042, 0.20, 6, 14), mannequinMat, [0, -0.13, 0]);

    const elbow = new THREE.Group();
    elbow.position.y = -0.27;
    shoulder.add(elbow);
    part(elbow, new THREE.TorusGeometry(0.043, 0.005, 6, 22), stitchMat, [0, 0, 0], [Math.PI / 2, 0, 0]);
    part(elbow, new THREE.CapsuleGeometry(0.036, 0.18, 6, 12), mannequinMat, [0, -0.10, 0]);

    const wrist = new THREE.Group();
    wrist.position.y = -0.21;
    elbow.add(wrist);
    part(wrist, new THREE.SphereGeometry(0.034, 12, 10), mannequinMat, [0, 0, 0]);

    return { shoulder, elbow, wrist };
  }

  function makeLeg(sign) {
    const hip = new THREE.Group();
    hip.position.set(sign * 0.082, -0.05, 0);
    hips.add(hip);
    part(hip, new THREE.CapsuleGeometry(0.06, 0.30, 6, 14), mannequinMat, [0, -0.20, 0]);

    const knee = new THREE.Group();
    knee.position.y = -0.44;
    hip.add(knee);
    part(knee, new THREE.TorusGeometry(0.06, 0.005, 6, 22), stitchMat, [0, 0, 0], [Math.PI / 2, 0, 0]);
    part(knee, new THREE.CapsuleGeometry(0.048, 0.26, 6, 12), mannequinMat, [0, -0.17, 0]);

    const ankle = new THREE.Group();
    ankle.position.y = -0.36;
    knee.add(ankle);
    part(ankle, new THREE.BoxGeometry(0.09, 0.048, 0.22), mannequinMat, [0, -0.015, 0.055]);

    return { hip, knee, ankle };
  }

  const armL = makeArm(1);
  const armR = makeArm(-1);
  const legL = makeLeg(1);
  const legR = makeLeg(-1);

  root.userData = {
    hips, torso, head,
    shoulderL: armL.shoulder, elbowL: armL.elbow, wristL: armL.wrist,
    shoulderR: armR.shoulder, elbowR: armR.elbow, wristR: armR.wrist,
    hipL: legL.hip, kneeL: legL.knee, ankleL: legL.ankle,
    hipR: legR.hip, kneeR: legR.knee, ankleR: legR.ankle,
    gown: null
  };
  return root;
}

export function poseSit(m) {
  const j = m.userData;
  j.hipL.rotation.x = -Math.PI / 2;
  j.hipR.rotation.x = -Math.PI / 2;
  j.kneeL.rotation.x = Math.PI / 2;
  j.kneeR.rotation.x = Math.PI / 2;
  j.shoulderL.rotation.x = -0.42;
  j.shoulderR.rotation.x = -0.42;
  j.elbowL.rotation.x = -0.8;
  j.elbowR.rotation.x = -0.8;
}

export function poseDance(m) {
  const j = m.userData;
  j.shoulderL.rotation.z = 2.45;
  j.shoulderR.rotation.z = -2.45;
  j.elbowL.rotation.z = 0.5;
  j.elbowR.rotation.z = -0.5;
  j.hipL.rotation.z = 0.05;
  j.hipR.rotation.z = -0.05;
}

export function animateWalk(m, t, offset = 0) {
  const j = m.userData;
  const s = Math.sin(t * 2.2 + offset);
  j.hipL.rotation.x = s * 0.42;
  j.hipR.rotation.x = -s * 0.42;
  j.kneeL.rotation.x = Math.max(0, -s) * 0.7;
  j.kneeR.rotation.x = Math.max(0, s) * 0.7;
  j.shoulderL.rotation.x = -s * 0.3;
  j.shoulderR.rotation.x = s * 0.3;
  j.torso.rotation.y = Math.sin(t * 1.1 + offset) * 0.05;
  j.head.rotation.y = Math.sin(t * 0.7 + offset) * 0.08;
}

export function addGown(root, { color = '#efe7d8', lace = false, length = 1.15, radius = 0.62, train = false } = {}) {
  const base = C(color);
  const mat = new THREE.MeshPhysicalMaterial({
    color: base,
    roughness: lace ? 0.85 : 0.72,
    metalness: 0.02,
    sheen: 1,
    sheenColor: base.clone().offsetHSL(0, 0, 0.12),
    side: THREE.DoubleSide
  });
  if (lace) {
    mat.map = laceTex;
    mat.transparent = true;
    mat.alphaTest = 0.05;
  }
  const g = new THREE.Group();
  const skirt = new THREE.Mesh(new THREE.ConeGeometry(radius, length, 56, 1, true), mat);
  skirt.position.y = length / 2;
  skirt.castShadow = true;
  g.add(skirt);

  const bodice = new THREE.Mesh(new THREE.CapsuleGeometry(0.185, 0.26, 6, 22), mat);
  bodice.position.y = 1.12;
  bodice.scale.z = 0.72;
  bodice.castShadow = true;
  g.add(bodice);

  if (train) {
    const trainMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.2, 1, 12), mat);
    trainMesh.rotation.x = -Math.PI / 2 + 0.12;
    trainMesh.position.set(0, 0.06, -1.15);
    g.add(trainMesh);
  }

  root.add(g);
  root.userData.gown = g;
  return g;
}

/* --------------------------------- car ----------------------------------- */

function createWheel(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0.34, z);
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9, metalness: 0.05 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xc8a46a, roughness: 0.24, metalness: 1.0 });
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.2, 28), tireMat);
  tire.rotation.x = Math.PI / 2;
  tire.castShadow = true;
  g.add(tire);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.215, 20), trimMat);
  hub.rotation.x = Math.PI / 2;
  g.add(hub);
  for (let i = 0; i < 6; i++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.26, 0.05), trimMat);
    spoke.position.z = 0.105;
    spoke.rotation.z = (i / 6) * Math.PI;
    g.add(spoke);
  }
  return g;
}

export function createCar() {
  const car = new THREE.Group();

  const paint = new THREE.MeshPhysicalMaterial({
    color: C('#e9dcc3'),
    metalness: 0.55,
    roughness: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.18,
    envMapIntensity: 0.6
  });
  const trim = new THREE.MeshStandardMaterial({ color: 0xc8a46a, metalness: 1, roughness: 0.24 });
  const leather = new THREE.MeshStandardMaterial({ color: 0x6a4e35, roughness: 0.72, metalness: 0.05 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x161311, roughness: 0.6, metalness: 0.2 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xbfd6d0,
    roughness: 0.06,
    metalness: 0,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide
  });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.07, 0.96), dark);
  floor.position.y = 0.36;
  floor.castShadow = true;
  floor.receiveShadow = true;
  car.add(floor);

  [-0.47, 0.47].forEach((z) => {
    const panel = new THREE.Mesh(new RoundedBoxGeometry(2.25, 0.3, 0.09, 3, 0.045), paint);
    panel.position.set(0, 0.55, z);
    panel.castShadow = true;
    panel.receiveShadow = true;
    car.add(panel);
    const chrome = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.025, 0.02), trim);
    chrome.position.set(0, 0.705, z * 1.02);
    car.add(chrome);
  });

  const hood = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.26, 0.94, 4, 0.09), paint);
  hood.position.set(0.78, 0.62, 0);
  hood.castShadow = true;
  hood.receiveShadow = true;
  car.add(hood);

  const deck = new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.28, 0.94, 4, 0.09), paint);
  deck.position.set(-0.82, 0.62, 0);
  deck.castShadow = true;
  deck.receiveShadow = true;
  car.add(deck);

  const nose = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.34, 0.96, 3, 0.06), paint);
  nose.position.set(1.22, 0.55, 0);
  car.add(nose);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.5), trim);
  grille.position.set(1.305, 0.56, 0);
  car.add(grille);
  for (let i = 0; i < 5; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.19, 0.012), dark);
    bar.position.set(1.31, 0.56, -0.18 + i * 0.09);
    car.add(bar);
  }

  [-0.33, 0.33].forEach((z) => {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), new THREE.MeshStandardMaterial({
      color: 0xfff4dc, emissive: 0xffe9bf, emissiveIntensity: 2.2, roughness: 0.25
    }));
    hl.position.set(1.25, 0.66, z);
    car.add(hl);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 8, 24), trim);
    ring.position.set(1.245, 0.66, z);
    ring.rotation.y = Math.PI / 2;
    car.add(ring);
  });

  const dash = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.2, 0.9, 3, 0.05), leather);
  dash.position.set(0.4, 0.72, 0);
  car.add(dash);

  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.34), glass);
  windshield.position.set(0.42, 0.94, 0);
  windshield.rotation.z = -0.42;
  windshield.rotation.y = Math.PI / 2;
  car.add(windshield);

  const rimBar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.96), trim);
  rimBar.position.set(0.52, 1.09, 0);
  rimBar.rotation.z = -0.14;
  car.add(rimBar);

  [-0.26, 0.26].forEach((z) => {
    const cushion = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.1, 0.32, 3, 0.04), leather);
    cushion.position.set(-0.22, 0.67, z);
    cushion.castShadow = true;
    car.add(cushion);
    const back = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.42, 0.32, 3, 0.04), leather);
    back.position.set(-0.44, 0.87, z);
    back.rotation.z = 0.12;
    back.castShadow = true;
    car.add(back);
  });

  const consoleBox = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.22, 0.16, 3, 0.04), leather);
  consoleBox.position.set(0.0, 0.65, 0);
  car.add(consoleBox);

  const bottleMat = new THREE.MeshPhysicalMaterial({ color: 0x4a6b3c, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.9 });
  const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.27, 14), bottleMat);
  bottle.position.set(0.02, 0.9, 0);
  bottle.rotation.z = 0.18;
  car.add(bottle);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.03, 0.1, 10), bottleMat);
  neck.position.set(0.05, 1.08, 0);
  neck.rotation.z = 0.18;
  car.add(neck);
  const foil = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.05, 10), trim);
  foil.position.set(0.055, 1.14, 0);
  foil.rotation.z = 0.18;
  car.add(foil);

  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xd8c79a, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.4 });
  [-0.12, 0.12].forEach((z) => {
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.015, 0.1, 12), glassMat);
    bowl.position.set(0.08, 0.82, z);
    car.add(bowl);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.06, 6), glassMat);
    stem.position.set(0.08, 0.745, z);
    car.add(stem);
  });

  car.userData.wheels = [];
  [[0.74, 0.5], [0.74, -0.5], [-0.74, 0.5], [-0.74, -0.5]].forEach(([x, z]) => {
    const wheel = createWheel(x, z);
    car.add(wheel);
    car.userData.wheels.push(wheel);
    const fender = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.075, 8, 24, Math.PI), paint);
    fender.position.set(x, 0.34, z * 1.05);
    fender.castShadow = true;
    car.add(fender);
  });

  const spare = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.09, 10, 26), dark);
  spare.position.set(-1.2, 0.52, 0);
  spare.rotation.y = Math.PI / 2;
  car.add(spare);
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 12), trim);
  exhaust.position.set(-1.18, 0.28, 0.3);
  exhaust.rotation.z = Math.PI / 2;
  car.add(exhaust);

  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.3), trim);
  plate.position.set(-1.235, 0.5, 0);
  car.add(plate);

  car.traverse((o) => {
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
  });

  return car;
}

/* ------------------------------- meadow ---------------------------------- */

export function meadowHeight(x, z) {
  const lane = Math.exp(-(z * z) / 42);
  const base =
    1.5 * Math.sin(x * 0.045) * Math.cos(z * 0.052) +
    1.05 * Math.sin(x * 0.085 + 1.3) +
    0.75 * Math.cos(z * 0.105 - 0.7) +
    0.3 * Math.sin((x + z) * 0.22);
  return base * (1 - lane * 0.6);
}

export function createGrassField(count) {
  const base = new THREE.PlaneGeometry(0.075, 1, 1, 5);
  base.translate(0, 0.5, 0);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.setAttribute('position', base.attributes.position);
  geo.setAttribute('uv', base.attributes.uv);

  const offsets = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const phases = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const rad = 4 + Math.sqrt(rnd()) * 62;
    const ang = rnd() * Math.PI * 2;
    const x = Math.cos(ang) * rad;
    const z = Math.sin(ang) * rad * 0.9;
    offsets[i * 3] = x;
    offsets[i * 3 + 1] = meadowHeight(x, z);
    offsets[i * 3 + 2] = z;
    scales[i] = 0.55 + rnd() * 1.0;
    phases[i] = rnd() * Math.PI * 2;
  }
  geo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
  geo.setAttribute('aScale', new THREE.InstancedBufferAttribute(scales, 1));
  geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
  geo.instanceCount = count;

  const mat = withTime(new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uColorBase: { value: C('#2c4521') },
      uColorTip: { value: C('#aac86c') },
      uFogColor: { value: C('#dfe6cf') }
    },
    vertexShader: /* glsl */`
      attribute vec3 aOffset;
      attribute float aScale;
      attribute float aPhase;
      uniform float uTime;
      varying vec2 vUv;
      varying float vHeight;
      varying vec3 vWorld;
      void main() {
        vUv = uv;
        vec3 p = position;
        float h = p.y;
        p.x *= mix(0.55, 1.0, 1.0 - h) * aScale;
        p.y *= aScale;
        float wind = sin(uTime * 1.35 + aPhase + aOffset.x * 0.14 + aOffset.z * 0.1);
        float gust = sin(uTime * 0.45 + aOffset.x * 0.028);
        float bend = (0.11 + gust * 0.06) * wind * pow(h, 1.7) * aScale;
        p.x += bend;
        p.z += bend * 0.4;
        vec3 world = p + aOffset;
        vHeight = h;
        vWorld = world;
        gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
      }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 uColorBase;
      uniform vec3 uColorTip;
      uniform vec3 uFogColor;
      varying vec2 vUv;
      varying float vHeight;
      varying vec3 vWorld;
      void main() {
        vec3 col = mix(uColorBase, uColorTip, smoothstep(0.03, 1.0, vHeight));
        col *= 0.86 + 0.14 * sin(vUv.x * 11.0);
        float dist = distance(cameraPosition, vWorld);
        float fog = smoothstep(22.0, 105.0, dist);
        col = mix(col, uFogColor, fog);
        gl_FragColor = vec4(col, 1.0);
      }
    `
  }));

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return mesh;
}

export function createTree() {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3726, roughness: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x33502a, roughness: 1, flatShading: true });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 2.6, 7), trunkMat);
  trunk.position.y = 1.3;
  trunk.castShadow = true;
  g.add(trunk);
  for (let i = 0; i < 4; i++) {
    const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(rrange(0.9, 1.5), 0), leafMat);
    blob.position.set(rrange(-0.9, 0.9), rrange(2.4, 4.2), rrange(-0.9, 0.9));
    blob.castShadow = true;
    g.add(blob);
  }
  return g;
}

export function createCloud() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xf7f4ec, roughness: 1, transparent: true, opacity: 0.75 });
  for (let i = 0; i < 5; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(rrange(1.6, 3.2), 12, 10), mat);
    puff.position.set(rrange(-4, 4), rrange(-0.4, 0.8), rrange(-1.6, 1.6));
    puff.scale.y = 0.6;
    g.add(puff);
  }
  return g;
}
