/* ============================================================================
   MAISON VERDANT — application shell
   Renderer, post-processing, scene transitions, scroll story, upload, sound.
   ============================================================================ */

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import { createScenes } from './scenes.js';
import {
  DPR, isMobile, clamp01, easeInOut, updateTimedMaterials, applyFabricMap, withTime
} from './lib.js';

const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;

const canvas = document.getElementById('webgl');
const loader = document.getElementById('loader');
const progressBar = document.getElementById('progress-bar');
const dots = Array.from(document.querySelectorAll('[data-dot]'));

let renderer = null;
let composer = null;
let bloom = null;
let renderPass = null;
let defs = null;
let wipeScene = null;
let wipeCamera = null;
let wipeMaterial = null;

let currentScene = 'intro';
let transitioning = false;
let queuedScene = null;
let transition = null;
let time = 0;
let lastFrame = performance.now();
const sceneProgress = {};

/* --------------------------------- boot ---------------------------------- */

function boot() {
  if (!canvas) return;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isMobile,
      powerPreference: 'high-performance',
      alpha: false,
      stencil: false
    });
  } catch (error) {
    showFallback(error);
    return;
  }

  renderer.setPixelRatio(DPR);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.autoClear = false;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  defs = createScenes(roomEnv);

  renderPass = new RenderPass(defs.intro.scene, defs.intro.camera);
  composer = new EffectComposer(renderer);
  composer.addPass(renderPass);

  bloom = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    defs.intro.bloom,
    0.5,
    0.82
  );
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  buildWipe();
  setupScroll();
  setupInterface();
  setupAudio();
  setupUpload();

  window.addEventListener('resize', resize);
  resize();

  setActiveDot('intro');
  if (ScrollTrigger) {
    ScrollTrigger.refresh();
    document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  requestAnimationFrame(onFrame);

  // gentle debug surface for QA (not used by the page itself)
  window.MaisonVerdant = {
    get scene() { return currentScene; },
    get transitioning() { return transitioning; },
    get wipe() { return wipeMaterial ? wipeMaterial.uniforms.uProgress.value : 0; },
    goToScene
  };

  window.setTimeout(() => {
    if (loader) loader.classList.add('is-done');
  }, 520);
}

function showFallback(error) {
  console.error('[Maison Verdant] WebGL failed:', error);
  if (loader) {
    const note = loader.querySelector('.loader-note');
    if (note) note.textContent = 'This story needs WebGL — please open it in a modern browser.';
    const line = loader.querySelector('.loader-line');
    if (line) line.style.display = 'none';
  }
  document.body.classList.add('no-webgl');
}

/* --------------------------------- wipe ---------------------------------- */

function buildWipe() {
  wipeScene = new THREE.Scene();
  wipeCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  wipeMaterial = createWipeMaterial();

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), wipeMaterial);
  mesh.frustumCulled = false;
  wipeScene.add(mesh);
}

function createWipeMaterial() {
  return withTime(new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color('#2d5c38') },
      uColorB: { value: new THREE.Color('#a7d07a') },
      uMap: { value: null },
      uHasMap: { value: 0 }
    },
    vertexShader: /* glsl */`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */`
      uniform float uProgress;
      uniform float uTime;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform sampler2D uMap;
      uniform float uHasMap;
      varying vec2 vUv;
      void main() {
        if (uProgress <= 0.0005) discard;
        float wave = sin(vUv.x * 9.0 + uTime * 1.4) * 0.028
                   + sin(vUv.x * 23.0 - uTime * 0.8) * 0.014;
        float edge = uProgress + wave;
        float mask = smoothstep(edge + 0.025, edge - 0.018, vUv.y);
        if (mask <= 0.002) discard;
        float folds = 0.72 + 0.28 * sin(vUv.x * 18.0 + sin(vUv.y * 10.0 + uTime * 0.4) * 3.0);
        vec3 col = mix(uColorA, uColorB, folds);
        if (uHasMap > 0.5) {
          vec3 tex = texture2D(uMap, vec2(vUv.x, 1.0 - vUv.y) * vec2(1.6, 1.3)).rgb;
          col = mix(col, tex * (0.7 + folds * 0.5), 0.92);
        }
        col *= 0.82 + 0.18 * sin(vUv.y * 70.0 - uTime * 1.1);
        gl_FragColor = vec4(col, mask);
      }
    `
  }));
}

/* ---------------------------- scene switching ---------------------------- */

const WIPE_IN = 0.5;
const WIPE_OUT = 0.75;

function goToScene(key) {
  if (!defs || !defs[key]) return;
  if (key === currentScene && !transitioning) return;

  if (transitioning) {
    queuedScene = key;
    return;
  }

  const target = defs[key];
  transitioning = true;
  setActiveDot(key);

  wipeMaterial.uniforms.uColorA.value.copy(target.fabricA);
  wipeMaterial.uniforms.uColorB.value.copy(target.fabricB);
  wipeMaterial.uniforms.uProgress.value = 0;

  transition = { key, phase: 'in', progress: 0, wait: 0 };
}

function proceedToScene(key) {
  const target = defs[key];
  if (!target) return;
  currentScene = key;
  renderPass.scene = target.scene;
  renderPass.camera = target.camera;
  bloom.strength = target.bloom;
}

function updateTransition(dt) {
  if (!transition || !wipeMaterial) return;

  if (transition.phase === 'in') {
    transition.progress = Math.min(1, transition.progress + dt / WIPE_IN);
    wipeMaterial.uniforms.uProgress.value = easeInOut(transition.progress);

    if (transition.progress >= 1) {
      proceedToScene(transition.key);
      transition.phase = 'out';
      transition.progress = 0;
      transition.wait = 0.1;
    }
    return;
  }

  if (transition.wait > 0) {
    transition.wait -= dt;
    return;
  }

  transition.progress = Math.min(1, transition.progress + dt / WIPE_OUT);
  wipeMaterial.uniforms.uProgress.value = 1 - easeInOut(transition.progress);

  if (transition.progress >= 1) {
    wipeMaterial.uniforms.uProgress.value = 0;
    transition = null;
    transitioning = false;

    if (queuedScene && queuedScene !== currentScene) {
      const next = queuedScene;
      queuedScene = null;
      goToScene(next);
    } else {
      queuedScene = null;
    }
  }
}

function setActiveDot(key) {
  for (let i = 0; i < dots.length; i++) {
    const active = dots[i].dataset.dot === key;
    dots[i].classList.toggle('is-active', active);
    if (active) dots[i].setAttribute('aria-current', 'true');
    else dots[i].removeAttribute('aria-current');
  }
}

/* --------------------------------- scroll -------------------------------- */

function setupScroll() {
  if (!ScrollTrigger) return;

  ScrollTrigger.config({ ignoreMobileResize: true });

  const sections = Array.from(document.querySelectorAll('[data-scene]'));

  sections.forEach((section) => {
    const key = section.dataset.scene;
    sceneProgress[key] = 0;
    const beats = Array.from(section.querySelectorAll('.beat'));

    ScrollTrigger.create({
      trigger: section,
      start: 'top 55%',
      end: 'bottom 45%',
      onUpdate: (self) => {
        sceneProgress[key] = self.progress;
        if (beats.length > 1) {
          const index = Math.min(beats.length - 1, Math.floor(self.progress * beats.length));
          beats.forEach((beat, i) => beat.classList.toggle('is-active', i === index));
        }
      },
      onToggle: (self) => {
        if (self.isActive) goToScene(key);
      }
    });
  });

  // active dot also follows the nearest chapter on scroll
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      if (!progressBar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.transform = `scaleX(${max > 0 ? clamp01(window.scrollY / max) : 0})`;

      let best = 'intro';
      let bestDist = Infinity;
      sections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const dist = Math.abs(center - window.innerHeight / 2);
        if (dist < bestDist) {
          bestDist = dist;
          best = section.dataset.scene;
        }
      });
      setActiveDot(best);
    });
  }, { passive: true });
}

/* --------------------------------- frame --------------------------------- */

function onFrame(now) {
  requestAnimationFrame(onFrame);
  if (!defs) return;

  const dt = Math.min((now - lastFrame) / 1000, 0.2);
  lastFrame = now;
  time += dt;

  updateTimedMaterials(time);

  if (transitioning) updateTransition(dt);

  const def = defs[currentScene];
  if (!def) return;

  def.update(time, sceneProgress[currentScene] || 0, dt);

  renderPass.scene = def.scene;
  renderPass.camera = def.camera;

  composer.render(dt);

  if (wipeMaterial.uniforms.uProgress.value > 0.002) {
    renderer.autoClear = false;
    renderer.render(wipeScene, wipeCamera);
  }
}

/* --------------------------------- resize -------------------------------- */

function resize() {
  if (!renderer || !composer || !defs) return;
  const w = window.innerWidth;
  const h = window.innerHeight;

  renderer.setPixelRatio(DPR);
  renderer.setSize(w, h, false);
  composer.setSize(w, h);

  for (const key in defs) {
    const camera = defs[key].camera;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
}

/* ------------------------------- interface -------------------------------- */

function setupInterface() {
  const soundBtn = document.getElementById('sound-toggle');
  if (soundBtn) soundBtn.addEventListener('click', () => toggleSound(soundBtn));

  const toast = document.getElementById('toast');
  if (toast) toast.setAttribute('aria-live', 'polite');

  // animate the cover copy in after the loader
  if (gsap) {
    gsap.fromTo('.cover-copy > *',
      { opacity: 0, y: 26 },
      { opacity: 1, y: 0, duration: 1.4, stagger: 0.12, ease: 'power3.out', delay: 0.9 }
    );
  }
}

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 4200);
}

/* --------------------------------- audio --------------------------------- */

let audio = null;

function setupAudio() {
  if (!audio) audio = null;
}

function toggleSound(button) {
  if (!audio) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      filter.Q.value = 0.7;
      filter.connect(master);

      const freqs = [55, 82.5, 110, 164.8];
      const gains = [0.5, 0.3, 0.2, 0.07];
      freqs.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        osc.type = i === 3 ? 'triangle' : 'sine';
        osc.frequency.value = freq;
        const gain = ctx.createGain();
        gain.gain.value = gains[i];
        osc.connect(gain);
        gain.connect(filter);
        osc.start();
      });

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 170;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      audio = { ctx, master, on: false };
    } catch (error) {
      console.warn('Audio unavailable', error);
      return;
    }
  }

  audio.ctx.resume();
  audio.on = !audio.on;
  const now = audio.ctx.currentTime;
  audio.master.gain.cancelScheduledValues(now);
  audio.master.gain.linearRampToValueAtTime(audio.on ? 0.055 : 0.0001, now + (audio.on ? 1.4 : 0.6));

  if (button) {
    button.classList.toggle('is-on', audio.on);
    button.setAttribute('aria-pressed', String(audio.on));
  }
}

/* --------------------------------- upload -------------------------------- */

function setupUpload() {
  const input = document.getElementById('fabric-input');
  const triggers = [
    document.getElementById('upload-trigger'),
    document.getElementById('upload-trigger-2')
  ].filter(Boolean);

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => input && input.click());
  });

  if (input) {
    input.addEventListener('change', () => {
      if (input.files && input.files[0]) handleFabricFile(input.files[0]);
      input.value = '';
    });
  }

  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFabricFile(e.dataTransfer.files[0]);
    }
  });
}

function handleFabricFile(file) {
  if (!file) return;
  if (file.size > 32 * 1024 * 1024) {
    showToast('Please keep the file under 32 MB.');
    return;
  }

  if (file.type.startsWith('image/')) {
    const url = URL.createObjectURL(file);
    new THREE.TextureLoader().load(url, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.anisotropy = 4;
      applyFabricMap(texture);
      if (wipeMaterial) {
        wipeMaterial.uniforms.uMap.value = texture;
        wipeMaterial.uniforms.uHasMap.value = 1;
      }
      showToast('Your fabric is now part of the story.');
      URL.revokeObjectURL(url);
    }, undefined, () => {
      showToast('That image could not be read.');
      URL.revokeObjectURL(url);
    });
    return;
  }

  if (file.type.startsWith('video/')) {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.src = url;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';

    video.play().then(() => {
      const texture = new THREE.VideoTexture(video);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      applyFabricMap(texture);
      if (wipeMaterial) {
        wipeMaterial.uniforms.uMap.value = texture;
        wipeMaterial.uniforms.uHasMap.value = 1;
      }
      showToast('Your film is woven into the fabric.');
    }).catch(() => {
      showToast('That video could not be played.');
    });
    return;
  }

  showToast('Choose an image or a video.');
}

/* -------------------------------- launch --------------------------------- */

try {
  boot();
} catch (error) {
  showFallback(error);
}
