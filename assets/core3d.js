// Interactive "AI core" for the hero: leads stream into the core, agents and payments orbit it.
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

const stage = document.querySelector('.hero-stage');
const canvas = document.querySelector('.core-canvas');
const tip = document.querySelector('.core-tip');
const elProcessed = document.querySelector('[data-processed]');
const elBooked = document.querySelector('[data-booked]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const C = { indigo: 0x5b4bff, violet: 0x9b5cff, coral: 0xff6a3d, green: 0x12b76a, amber: 0xf5a524 };

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) {
  renderer = null;
}

if (renderer) init();

function isDark() {
  const t = document.documentElement.dataset.theme;
  return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
}

function glowTexture(inner, outer = 'rgba(0,0,0,0)') {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, inner); grd.addColorStop(1, outer);
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function init() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 11);

  const world = new THREE.Group();
  world.rotation.x = 0.35;
  scene.add(world);

  /* ---- core ---- */
  const coreGroup = new THREE.Group();
  world.add(coreGroup);

  const coreMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPulse: { value: 0 }, cA: { value: new THREE.Color(C.indigo) }, cB: { value: new THREE.Color(C.coral) } },
    vertexShader: `
      varying vec3 vN; varying vec3 vP; uniform float uTime; uniform float uPulse;
      void main() {
        vN = normalize(normalMatrix * normal);
        vec3 p = position * (1.0 + 0.04 * sin(uTime * 2.0 + position.y * 4.0) + uPulse * 0.25);
        vP = p;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `
      varying vec3 vN; varying vec3 vP; uniform vec3 cA; uniform vec3 cB; uniform float uTime; uniform float uPulse;
      void main() {
        float fres = pow(1.0 - abs(dot(vN, vec3(0.0, 0.0, 1.0))), 2.2);
        float band = 0.5 + 0.5 * sin(vP.y * 3.0 + uTime * 1.5);
        vec3 col = mix(cA, cB, band * 0.75);
        col = mix(col, vec3(1.0), fres * 0.55 + uPulse * 0.4);
        gl_FragColor = vec4(col, 0.92);
      }`,
    transparent: true,
  });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 5), coreMat);
  coreGroup.add(core);

  const wireMat = new THREE.LineBasicMaterial({ color: C.violet, transparent: true, opacity: 0.55 });
  const wire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.5, 1)), wireMat);
  coreGroup.add(wire);

  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(124,100,255,0.85)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  glow.scale.set(6, 6, 1);
  coreGroup.add(glow);

  /* ---- orbit rings with nodes ---- */
  const RINGS = [
    { r: 2.6, tilt: [0.2, 0, 0.15], color: C.coral, speed: 0.22, labels: ['Sarah M. · new lead from web form', 'Omar K. · lead score 92', 'Priya S. · replied to follow-up', 'Alma Realty · enriched'] },
    { r: 3.35, tilt: [-0.55, 0.3, -0.25], color: C.violet, speed: -0.16, labels: ['Voice agent · calling a cold lead', 'Follow-up agent · 14 drafts ready', 'Scoring agent · 23 deals scored', 'Chat assistant · 3 actions taken'] },
    { r: 4.1, tilt: [0.9, -0.2, 0.4], color: C.green, speed: 0.11, labels: ['Unit 1204 · rent paid AED 8,500', 'Direct Debit · settled', 'Invoice #4821 · VAT reconciled', 'Meeting booked · Tue 10:00'] },
  ];
  const nodes = [];
  const ringMats = [];
  const nodeGeo = new THREE.SphereGeometry(0.12, 20, 20);
  RINGS.forEach((cfg) => {
    const ring = new THREE.Group();
    ring.rotation.set(...cfg.tilt);
    world.add(ring);
    const rm = new THREE.MeshBasicMaterial({ color: cfg.color, transparent: true, opacity: 0.35 });
    ringMats.push(rm);
    ring.add(new THREE.Mesh(new THREE.TorusGeometry(cfg.r, 0.008, 8, 200), rm));
    const halo = glowTexture('rgba(255,255,255,0.9)');
    cfg.labels.forEach((label, i) => {
      const m = new THREE.Mesh(nodeGeo, new THREE.MeshBasicMaterial({ color: cfg.color }));
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: cfg.color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.6 }));
      s.scale.set(0.9, 0.9, 1);
      m.add(s);
      m.userData = { label, ring: cfg, angle: (i / cfg.labels.length) * Math.PI * 2, halo: s };
      ring.add(m);
      nodes.push(m);
    });
  });

  /* ---- lead particles streaming into the core ---- */
  const N = 320;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  const P = [];
  const cIn = new THREE.Color(C.coral), cOut = new THREE.Color(C.green), cTmp = new THREE.Color();
  const randDir = () => { const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u); return new THREE.Vector3(s * Math.cos(th), u, s * Math.sin(th)); };
  const spawn = (p, fresh) => { p.dir = randDir(); p.r0 = 4.8 + Math.random() * 2.2; p.t = fresh ? Math.random() : 0; p.out = false; p.spd = 0.12 + Math.random() * 0.18; p.swirl = (Math.random() - 0.5) * 2.4; };
  for (let i = 0; i < N; i++) { const p = {}; spawn(p, true); P.push(p); }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const pMat = new THREE.PointsMaterial({ size: 0.09, vertexColors: true, transparent: true, opacity: 0.95, map: glowTexture('rgba(255,255,255,1)'), depthWrite: false, blending: THREE.NormalBlending });
  const points = new THREE.Points(pGeo, pMat);
  world.add(points);

  /* ---- counters ---- */
  let processed = 1280 + Math.floor(Math.random() * 200), booked = Math.floor(processed * 0.17), arrivals = 0;
  const showCounts = (bump) => {
    elProcessed.textContent = processed.toLocaleString('en-US');
    elBooked.textContent = booked.toLocaleString('en-US');
    if (bump) [elProcessed, elBooked].forEach((e) => { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); });
  };
  showCounts(false);

  /* ---- theme ---- */
  const applyTheme = () => {
    const d = isDark();
    wireMat.opacity = d ? 0.7 : 0.5;
    ringMats.forEach((m) => (m.opacity = d ? 0.45 : 0.32));
    pMat.blending = d ? THREE.AdditiveBlending : THREE.NormalBlending; pMat.needsUpdate = true;
    glow.material.opacity = d ? 1 : 0.75;
  };
  applyTheme();
  window.addEventListener('themechange', applyTheme);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

  /* ---- sizing ---- */
  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w < 520 ? 13.5 : 11;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(stage);
  resize();

  /* ---- interaction: drag to orbit, hover nodes, click core ---- */
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(-9, -9);
  let dragging = false, lastX = 0, lastY = 0, velY = 0, velX = 0, moved = 0, hoverNode = null, pulse = 0, burst = 0;
  const setMouse = (e) => { const r = canvas.getBoundingClientRect(); mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1; mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1; };
  canvas.addEventListener('pointerdown', (e) => { dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    setMouse(e);
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY; moved += Math.abs(dx) + Math.abs(dy);
    velY = dx * 0.006; velX = dy * 0.004; lastX = e.clientX; lastY = e.clientY;
    world.rotation.y += velY; world.rotation.x = Math.max(-0.6, Math.min(1.1, world.rotation.x + velX));
  });
  const up = (e) => {
    if (dragging && moved < 6) {
      setMouse(e); ray.setFromCamera(mouse, camera);
      if (ray.intersectObject(core).length) fireBurst();
      else if (hoverNode) showTip(hoverNode, true);
    }
    dragging = false;
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointerleave', () => { mouse.set(-9, -9); if (!dragging) hideTip(); });

  function fireBurst() {
    pulse = 1; burst = 1.6;
    const add = 20 + Math.floor(Math.random() * 15), b = Math.max(3, Math.round(add * 0.2));
    processed += add; booked += b; showCounts(true);
    tip.textContent = `⚡ ${add} leads processed → ${b} meetings booked`;
    const r = stage.getBoundingClientRect(), v = new THREE.Vector3(); core.getWorldPosition(v); v.project(camera);
    tip.style.left = ((v.x + 1) / 2) * r.width + 'px'; tip.style.top = ((-v.y + 1) / 2) * r.height - 70 + 'px';
    tip.classList.add('show'); clearTimeout(fireBurst.t); fireBurst.t = setTimeout(hideTip, 2200);
  }
  function showTip(node) {
    const r = stage.getBoundingClientRect(), v = new THREE.Vector3(); node.getWorldPosition(v); v.project(camera);
    tip.textContent = node.userData.label;
    tip.style.left = ((v.x + 1) / 2) * r.width + 'px'; tip.style.top = ((-v.y + 1) / 2) * r.height + 'px';
    tip.classList.add('show');
  }
  function hideTip() { tip.classList.remove('show'); }

  /* ---- loop ---- */
  let visible = true, last = performance.now(), time = 0, running = false;
  let isDarkCache = isDark();
  window.addEventListener('themechange', () => (isDarkCache = isDark()));
  const kick = () => { if (!running && visible && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(frame); } };
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; kick(); }).observe(stage);
  document.addEventListener('visibilitychange', kick);

  const tmp = new THREE.Vector3(), axis = new THREE.Vector3(0, 1, 0);
  function frame(now) {
    if (!visible || document.hidden) { running = false; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
    const speed = reduced ? 0 : 1;

    if (!dragging) { world.rotation.y += (velY *= 0.94) + 0.0025 * speed; world.rotation.x += (velX *= 0.9); world.rotation.x += (0.35 - world.rotation.x) * 0.01; }
    coreMat.uniforms.uTime.value = time;
    pulse *= 0.93; coreMat.uniforms.uPulse.value = pulse;
    burst = Math.max(0, burst - dt);
    wire.rotation.y -= dt * 0.25 * speed; wire.rotation.z += dt * 0.12 * speed;
    glow.scale.setScalar(6 + Math.sin(time * 2) * 0.25 + pulse * 3);

    nodes.forEach((m) => {
      const u = m.userData; u.angle += dt * u.ring.speed * speed;
      m.position.set(Math.cos(u.angle) * u.ring.r, Math.sin(u.angle) * u.ring.r, 0);
      const hot = m === hoverNode; const s = hot ? 1.7 : 1; m.scale.lerp(tmp.set(s, s, s), 0.2);
      u.halo.material.opacity = hot ? 1 : 0.55;
    });

    const mult = (1 + (burst > 0 ? 3.5 : 0)) * speed;
    for (let i = 0; i < N; i++) {
      const p = P[i];
      p.t += dt * p.spd * mult;
      if (p.t >= 1) {
        if (!p.out) { p.out = true; p.t = 0; p.dir = randDir(); arrivals++; if (arrivals % 6 === 0) { processed++; if (arrivals % 30 === 0) booked++; showCounts(false); } }
        else spawn(p, false);
      }
      let r, c;
      if (!p.out) { const e = p.t * p.t; r = p.r0 * (1 - e) + 1.0 * e; c = cTmp.copy(cIn); }
      else { r = 1.05 + p.t * 5.5; c = cTmp.copy(cOut); }
      tmp.copy(p.dir).multiplyScalar(r).applyAxisAngle(axis, p.swirl * (p.out ? p.t * 0.5 : (1 - p.t)));
      pos[i * 3] = tmp.x; pos[i * 3 + 1] = tmp.y; pos[i * 3 + 2] = tmp.z;
      const fade = p.out ? 1 - p.t : Math.min(1, p.t * 4);
      col[i * 3] = c.r * fade + (1 - fade) * (isDarkCache ? 0.05 : 0.97); col[i * 3 + 1] = c.g * fade + (1 - fade) * (isDarkCache ? 0.06 : 0.96); col[i * 3 + 2] = c.b * fade + (1 - fade) * (isDarkCache ? 0.1 : 0.94);
    }
    pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true;

    // hover
    if (!dragging && mouse.x > -2) {
      ray.setFromCamera(mouse, camera);
      const hit = ray.intersectObjects(nodes, false)[0];
      const n = hit ? hit.object : null;
      if (n !== hoverNode) { hoverNode = n; canvas.style.cursor = n ? 'pointer' : (ray.intersectObject(core).length ? 'pointer' : ''); if (n) showTip(n); else if (!tip.textContent.startsWith('⚡')) hideTip(); }
      else if (n) showTip(n);
      else canvas.style.cursor = ray.intersectObject(core).length ? 'pointer' : '';
    }

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  stage.classList.add('three-ready');
  kick();
}
