// DOSSIER 065 — the system: the gate (two bornes, an antenna loop in each) and the AM tag it hears, plus the tuning fork
// of the principe. Centimetres, Y up; where everything stands is in plan.js. Three colours: ink (structure, the gate's
// call), veille (the lamelle alive, its echo, the listening loop, the voyants at rest), signal (the alarm, the accused).
//
// buildPortique() → { group, A, update(p, time, px) }
//   Two acrylic panels seen AUX RAYONS X (glass + asShell, crisp rims), each on a low dark base with a mid-grey clamp;
//   inside each, SOLID, the antenna: a rounded rectangular loop of wire (the light grey of the system). On top, the
//   voyant (a bar: veille at rest, signal in alarm, breathing at 0.9 Hz). In alarm the bornes turn into two red
//   lanterns that read at 270 px: the acrylic fills faintly signal, its rims and two light strips along its vertical
//   edges glow, a red pool lies on the floor at each base and a red point light falls on whatever passes (the bag).
//   The CALL: rings the shape of the loop leave the left panel and cross the passage (ink; `emit` a faint one every
//   0.9 s, `salve` ONE frank ring with a heart and a trail). The ECHO: a green ring from `p.from` (world) that opens as
//   it flies to the right loop. Everything that does not serve is invisible, not just dark.
//   A: emit, recv (each loop's centre), emitTop, recvTop (the voyants), passage (the passage's centre, bag height)
//   p = { shell, emit, salve, echo, from (THREE.Vector3, world), listen, alarm }
// buildTag({ stray }) → { root, A, parts, update(p, time, px) }
//   THE system, 45 × 10 mm, SOLID, three parts with their own materials: the COQUE (off-white PVC, a flat lip and its
//   thermoformed dome, the cavity drawn on it, a pseudo-print), the LAMELLE (amorphous metal, the lightest grey: the
//   heart), the BIAS STRIP (dark, magnetised: four ink arcs of its field, two on each side). Lies flat, coque up,
//   long side along x, centred on its root. In the scene (`bench` 0) the coque is translucent and lit from within —
//   the tag hangs FACE DOWN under the box and is seen from below, where no studio light reaches: it must read anyway.
//   A: centre, coque, bias, strip (the lamelle's centre), tip (its end) · parts: { coque, strip, bias }
//   p = { bench, explode, vib, stretch, field, sweep, bias, core, blame, litShell, litBias, litStrip }
// buildFork() → { root, A: { tip }, update(p, time, px) } — the tuning fork beside the tag on the bench (principe):
//   light steel, its prongs tremble with `vib` at the lamelle's very rhythm; p = { fork, vib }
//
// update() runs sixteen times a frame: no allocation inside, only uniforms, colours copied into kept objects, transforms.
import * as THREE from "three";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { Line2 } from "three/addons/lines/Line2.js";
import { BRAND } from "@kit/brand.js";
import { makePart, addMesh, explode as explodeParts, solid, glow, glass, asShell, setGlow, lineMat, edgesOf, box, cyl, plate, mergeGeometries, placed } from "@kit/build3d.js";
import { makePool } from "@kit/atmo.js";
import { BORNE, EMIT, RECV, LOOP, LED, TAG, STRIP, BIAS, LIFT, FORK } from "./plan.js";

const INK = new THREE.Color(BRAND.ink);
const VEILLE = new THREE.Color(BRAND.veille);
const SIGNAL = new THREE.Color(BRAND.signal);
const BLACK = new THREE.Color(0x000000);
const TAU = Math.PI * 2;
/** The lamelle's tremor and the fork's: one rhythm on the picture (58 kHz cannot be seen; `sources` says so). */
const HZ = 6;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const bell = (k) => Math.sin(Math.PI * clamp01(k));
const easeOut = (k) => 1 - (1 - k) * (1 - k);

/** A soft round light: a bright heart and a long tail, no edge (a sprite texture, built once). */
const GLOW_TEX = (() => {
  const n = 64;
  const data = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n) * 2 - 1;
      const v = ((j + 0.5) / n) * 2 - 1;
      const r2 = u * u + v * v;
      const r = Math.sqrt(r2);
      const a = (0.7 / (1 + r2 / 0.025) + 0.3 * (1 - r)) * (1 - smooth(0.55, 1, r));
      const c = Math.round(255 * clamp01(a));
      data.set([c, c, c, c], (j * n + i) * 4);
    }
  const tex = new THREE.DataTexture(data, n, n);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
})();
function glowSprite(color, order = 5) {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW_TEX, color: new THREE.Color(color), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
  sprite.material.userData.hue = new THREE.Color(color);
  sprite.renderOrder = order;
  sprite.visible = false;
  return sprite;
}
/** Light a sprite: `k` its brightness (≤ 2.6: what emits is dosed), `s` its size in cm. */
function setSprite(sprite, k, s) {
  sprite.visible = k > 0.004;
  if (!sprite.visible) return;
  sprite.material.color.copy(sprite.material.userData.hue).multiplyScalar(k);
  sprite.scale.set(s, s, 1);
}

/** A closed line through points, its width in pixels (or in cm with `world`): one geometry may serve many lines. */
function lineGeo(points, closed = true) {
  const geo = new LineGeometry();
  const pts = closed ? [...points, points[0]] : points;
  geo.setPositions(pts.flat());
  return geo;
}
function line(geo, color, width, o = {}) {
  const mat = lineMat(color, width, { additive: !!o.additive, hdr: o.hdr, opacity: o.opacity ?? 1, dashed: !!o.dashed, dashSize: o.dashSize, gapSize: o.gapSize });
  if (o.world) mat.worldUnits = true;
  const l = new Line2(geo, mat);
  if (o.dashed) l.computeLineDistances();
  l.renderOrder = o.order ?? 4;
  l.visible = false;
  return l;
}
/** A rounded rectangle in the u–v plane (half-sizes a, b, corner r), n points per corner. */
function roundedRect(a, b, r, n = 8) {
  const pts = [];
  const corners = [[a - r, b - r, 0], [-(a - r), b - r, 0.5], [-(a - r), -(b - r), 1], [a - r, -(b - r), 1.5]];
  for (const [cu, cv, start] of corners)
    for (let i = 0; i <= n; i++) {
      const t = (start + (i / n) * 0.5) * Math.PI;
      pts.push([cu + r * Math.cos(t), cv + r * Math.sin(t)]);
    }
  return pts;
}

/* ───────────────────────────────────────────────────────────────── the gate */

/** The acrylic lit red from inside: a soft panel, brightest low, gone before the top (no edge, no hard band). */
function lanternMat() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
    uniforms: { uColor: { value: SIGNAL.clone() }, uAmount: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount; varying vec2 vUv;
      void main() {
        float up = 1.0 - smoothstep(0.35, 0.78, vUv.y);
        float side = smoothstep(0.0, 0.18, vUv.x) * smoothstep(0.0, 0.18, 1.0 - vUv.x);
        float foot = smoothstep(0.0, 0.08, vUv.y);
        gl_FragColor = vec4(uColor * uAmount * up * (0.45 + 0.55 * side) * foot, 1.0);
      }`,
  });
}

export function buildPortique() {
  const group = new THREE.Group();
  const midY = (LOOP.y0 + LOOP.y1) / 2;
  const loopA = LOOP.w / 2;
  const loopB = (LOOP.y1 - LOOP.y0) / 2;
  const panelH = BORNE.h - BORNE.base.h;
  const R = 9; // the panel's top corners

  // the panel: an acrylic slab, its two top corners rounded, standing in the y–z plane (made in z–y, extruded along x)
  const outline = [[-BORNE.w / 2, 0], [BORNE.w / 2, 0], ...roundedRect(BORNE.w / 2, panelH / 2, R, 10).filter(([, v]) => v > 0).map(([u, v]) => [u, v + panelH / 2])];
  const panelGeo = plate(outline, BORNE.t, { bevel: 0.6, round: 2 });
  panelGeo.rotateY(Math.PI / 2).translate(-BORNE.t / 2, BORNE.base.h, 0);

  // the loop: a rounded rectangle of wire, in the panel's plane (z–y)
  const loopPath = new THREE.CatmullRomCurve3(roundedRect(loopA, loopB, 8, 10).map(([u, v]) => new THREE.Vector3(0, v, u)), true, "centripetal");
  const loopGeo = new THREE.TubeGeometry(loopPath, 220, 1.05, 10, true);
  const loopGlowGeo = new THREE.TubeGeometry(loopPath, 220, 1.7, 8, true);
  // the light strips along the panel's two vertical edges, and its voyant on top
  const STRIPY = [BORNE.base.h + 6, 112]; // the light strips stop well under the voyant: nothing bright climbs toward the header
  const stripGeo = box(2.2, STRIPY[1] - STRIPY[0], 2.2, 0.8, 2);
  // the lantern: the acrylic lit red from inside, brightest at bag height, fading out before the top
  const lanternGeo = new THREE.PlaneGeometry(BORNE.w - 3, panelH - 2).rotateY(Math.PI / 2);
  const lanterns = [];
  const ledGeo = box(BORNE.t + 0.6, 2.4, LED.len, 0.6, 2);

  const ledMats = [];
  const stripMats = [];
  const rimMats = [];
  const glassMats = [];
  const pools = [];
  const lamps = [];
  const sides = [EMIT, RECV].map((at, i) => {
    const g = new THREE.Group();
    g.position.set(...at);
    const inward = i === 0 ? 1 : -1; // toward the passage
    // the base: dark, bevelled; the clamp holding the panel: mid grey
    const base = new THREE.Mesh(box(BORNE.base.t, BORNE.base.h, BORNE.base.w, 0.8), solid(0x2c3237, { rough: 0.62, metal: 0.25 }));
    base.position.y = BORNE.base.h / 2;
    base.castShadow = base.receiveShadow = true;
    base.add(edgesOf(base.geometry, { opacity: 0.55, width: 1.8 }));
    const clamp = new THREE.Mesh(box(BORNE.t + 3, 5, BORNE.w + 2, 0.6), solid(0x68717a, { rough: 0.5, metal: 0.35 }));
    clamp.position.y = BORNE.base.h + 2.5;
    clamp.castShadow = clamp.receiveShadow = true;
    clamp.add(edgesOf(clamp.geometry, { opacity: 0.6, width: 1.8 }));
    // the acrylic, X-ray
    const gm = glass(BRAND.ink, { base: 0.006, rim: 0.22, power: 3, edge: 0.35, spec: 0.35, through: 0 });
    glassMats.push(gm);
    const panel = new THREE.Mesh(panelGeo, gm);
    asShell(panel, 20);
    const rim = edgesOf(panelGeo, { color: BRAND.ink, width: 2, opacity: 0.7 });
    rim.material.userData.base = 0.7;
    rimMats.push(rim.material);
    panel.add(rim);
    // the antenna: solid, the lightest grey of the gate; its glow sheath (the call, the listening)
    const loopMat = solid(0xa9b0b7, { rough: 0.42, metal: 0.35 });
    const loop = new THREE.Mesh(loopGeo, loopMat);
    loop.position.y = midY;
    loop.castShadow = true;
    const sheathMat = glow(i === 0 ? BRAND.ink : BRAND.veille, 0, { additive: true });
    const sheath = new THREE.Mesh(loopGlowGeo, sheathMat);
    sheath.position.y = midY;
    sheath.renderOrder = 6;
    sheath.visible = false;
    // the feed: the loop's two ends run down into the base
    const feed = new THREE.Mesh(cyl(0.7, LOOP.y0 - BORNE.base.h, 0.1, 12), loopMat);
    feed.position.set(0, (LOOP.y0 + BORNE.base.h) / 2, 0);
    // the light strips (signal, invisible at rest) and the voyant
    const sm = glow(BRAND.signal, 0, { additive: true });
    stripMats.push(sm);
    const strips = [-1, 1].map((s) => {
      const m = new THREE.Mesh(stripGeo, sm);
      m.position.set(inward * (BORNE.t / 2 - 1), (STRIPY[0] + STRIPY[1]) / 2, s * (BORNE.w / 2 - 1.6));
      m.renderOrder = 6;
      m.visible = false;
      return m;
    });
    const lm = glow(BRAND.veille, 0.9);
    ledMats.push(lm);
    const led = new THREE.Mesh(ledGeo, lm);
    led.position.y = LED.y;
    const ledHalo = glowSprite(BRAND.veille, 7);
    ledHalo.position.set(inward * 3, LED.y, 0);
    // the red light that falls on the passage: a pool at the base, a lamp on the inner face
    const pool = makePool({ radius: 85, color: BRAND.signal });
    pool.mesh.position.set(inward * 30, 0.6, 0);
    pool.uniforms.uAmount.value = 0;
    pool.mesh.visible = false;
    pools.push(pool);
    const lamp = new THREE.PointLight(BRAND.signal, 0, 0, 2);
    lamp.position.set(inward * 10, 78, 0);
    lamps.push(lamp);
    const lantern = new THREE.Mesh(lanternGeo, lanternMat());
    lantern.position.y = BORNE.base.h + 1 + (panelH - 2) / 2;
    lantern.renderOrder = 5;
    lantern.visible = false;
    lanterns.push(lantern);
    g.add(lantern, base, clamp, panel, loop, sheath, feed, ...strips, led, ledHalo, pool.mesh, lamp);
    group.add(g);
    return { g, loop, loopMat, sheath, sheathMat, strips, ledHalo };
  });

  // THE CALL: rings the shape of the loop, flying +x across the passage (width in cm: they read at 270 px)
  const ringGeo = lineGeo(roundedRect(loopA, loopB, 8, 10).map(([u, v]) => [0, v, u]));
  const x0 = EMIT[0] + BORNE.t / 2 + 1;
  const x1 = RECV[0] - BORNE.t / 2 - 1;
  const salve = [0, 1, 2, 3].map((i) => line(ringGeo, BRAND.ink, i ? 1.1 : 1.6, { world: true, additive: true, hdr: i ? 1.1 : 1.8, order: 8 }));
  const call = [0, 1].map((i) => line(ringGeo, BRAND.ink, 1.0, { world: true, additive: true, hdr: 1.1, order: 8 }));
  // THE ECHO: a green circle that opens from the tag to the right loop
  const circle = [];
  for (let i = 0; i < 64; i++) circle.push([0, Math.sin((i / 64) * TAU), Math.cos((i / 64) * TAU)]);
  const echoGeo = lineGeo(circle);
  const echo = [0, 1, 2].map((i) => line(echoGeo, BRAND.veille, i ? 0.8 : 1.2, { world: true, additive: true, hdr: i ? 1.2 : 2.0, order: 8 }));
  const echoHeart = glowSprite(BRAND.veille, 9);
  group.add(...salve, ...call, ...echo, echoHeart);

  const anchor = (parent, x, y, z) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const A = {
    emit: anchor(sides[0].g, 0, midY, 0),
    recv: anchor(sides[1].g, 0, midY, 0),
    emitTop: anchor(sides[0].g, 0, LED.y, 0),
    recvTop: anchor(sides[1].g, 0, LED.y, 0),
    passage: anchor(group, 0, 48, 0),
  };

  const from = new THREE.Vector3();
  const tint = new THREE.Color();
  /** One ring of the call at fraction k of the crossing (0 at the left panel, 1 at the right), brightness a. */
  const flyRing = (ring, k, a, grow = 0.14) => {
    ring.visible = a > 0.004 && k > 0 && k < 1;
    if (!ring.visible) return;
    ring.position.set(x0 + (x1 - x0) * k, midY, 0);
    ring.scale.setScalar(1 + grow * k);
    ring.material.opacity = a * smooth(0, 0.06, k) * (1 - smooth(0.86, 1, k));
  };

  return {
    group, A,
    update(p, time) {
      const shell = clamp01(p.shell);
      const alarm = clamp01(p.alarm);
      const breath = 0.78 + 0.22 * Math.sin(time * TAU * 0.9); // the alarm breathes, it never flickers
      const red = alarm * breath;
      /* the acrylic: X-ray at rest, a red lantern in alarm */
      for (const gm of glassMats) {
        const u = gm.uniforms;
        u.uAmount.value = shell;
        u.uColor.value.copy(INK).lerp(SIGNAL, alarm);
        u.uBase.value = 0.006 + 0.02 * red;
        u.uRim.value = 0.22 + 0.6 * red;
        u.uEdge.value = 0.35 + 0.5 * red;
      }
      for (const l of lanterns) {
        l.material.uniforms.uAmount.value = 0.55 * red * Math.max(shell, 0.4);
        l.visible = red > 0.01;
      }
      for (const rm of rimMats) {
        rm.color.copy(INK).lerp(SIGNAL, alarm).multiplyScalar(1 + 0.35 * red);
        rm.opacity = 0.7 * Math.max(shell, alarm);
      }
      for (const sm of stripMats) setGlow(sm, 2.3 * red);
      for (const s of sides) for (const m of s.strips) m.visible = red > 0.01;
      for (const lm of ledMats) {
        tint.copy(VEILLE).lerp(SIGNAL, alarm);
        setGlow(lm, 0.9 + 0.9 * red, tint);
      }
      for (const s of sides) {
        s.ledHalo.material.userData.hue.copy(VEILLE).lerp(SIGNAL, alarm);
        setSprite(s.ledHalo, 0.12 + 0.4 * red, 16 + 6 * red);
      }
      for (const pool of pools) {
        pool.uniforms.uAmount.value = 0.42 * red;
        pool.mesh.visible = red > 0.01;
      }
      for (const lamp of lamps) {
        lamp.intensity = 2.4e4 * red;
      }

      /* the call: a faint ring every 0.9 s while `emit`, and ONE frank salvo (heart + trail) along `salve` */
      const ph = (time / 0.9) % 1;
      const emit = clamp01(p.emit);
      flyRing(call[0], ph, 0.34 * emit, 0.5);
      flyRing(call[1], ph - 0.07, 0.14 * emit, 0.5);
      const k = p.salve > 0.001 && p.salve < 0.999 ? p.salve : -1;
      for (let i = 0; i < salve.length; i++) flyRing(salve[i], k - 0.045 * i, k < 0 ? 0 : [1, 0.5, 0.28, 0.14][i]);
      // the emitter's loop breathes ink as it launches; the receiver's lights veille when it hears
      const launch = emit * 0.55 * Math.pow(1 - ph, 3) + (k >= 0 ? 1.4 * (1 - smooth(0, 0.22, k)) : 0);
      setGlow(sides[0].sheathMat, Math.min(0.5 * emit + launch, 1.6));
      sides[0].sheath.visible = (0.5 * emit + launch) > 0.01 && shell > 0.01;
      const listen = clamp01(p.listen);
      setGlow(sides[1].sheathMat, 1.1 * listen);
      sides[1].sheath.visible = listen > 0.01;
      sides[1].loopMat.emissive.copy(BLACK).lerp(VEILLE, 0.55 * listen);
      sides[0].loopMat.emissive.copy(BLACK).lerp(VEILLE, 0.35 * emit + 0.4 * Math.min(launch, 1));

      /* the echo: from the tag (world) to the right loop, opening as it flies */
      from.copy(p.from);
      group.worldToLocal(from);
      const e = p.echo > 0.001 && p.echo < 0.999 ? p.echo : -1;
      for (let i = 0; i < echo.length; i++) {
        const ki = e - 0.06 * i;
        const ring = echo[i];
        ring.visible = e >= 0 && ki > 0;
        if (!ring.visible) continue;
        const f = easeOut(ki);
        ring.position.set(from.x + (x1 - from.x) * f, from.y + (midY - from.y) * f, from.z * (1 - f));
        ring.scale.setScalar(4 + 46 * f);
        ring.material.opacity = [1, 0.5, 0.25][i] * smooth(0, 0.05, ki) * (1 - smooth(0.82, 1, ki));
      }
      echoHeart.position.copy(from);
      setSprite(echoHeart, e >= 0 ? 1.6 * (1 - smooth(0, 0.35, e)) : 0, 14);
    },
  };
}

/* ───────────────────────────────────────────────────────────────── the tag */

export function buildTag({ stray = false } = {}) {
  const root = new THREE.Group();
  const lipH = 0.05; // the flat lip around the dome
  const domeH = TAG.h - lipH; // the thermoformed dome over the cavity
  const cav = { l: STRIP.l + 0.16, w: STRIP.w + 0.08 }; // the cavity: the lamelle lies free in it

  /* the bias strip: dark, magnetised — at the bottom of the housing */
  const bias = makePart("bias", { lift: LIFT.bias, delay: 0.3 });
  const biasMat = solid(0x3a4046, { rough: 0.55, metal: 0.35 });
  addMesh(bias, box(BIAS.l, BIAS.t, BIAS.w, 0.012, 2), biasMat, { pos: [0, 0.01 + BIAS.t / 2, 0], edgeOpacity: 0.6 });
  // its field: four arcs from one end to the other, two above it and two below (they read whichever side faces us)
  const arcs = [];
  for (const [h, s] of [[0.38, 1], [0.7, 1], [0.38, -1], [0.7, -1]]) {
    const pts = [];
    for (let i = 0; i <= 32; i++) {
      const t = (i / 32) * Math.PI;
      pts.push([-(BIAS.l / 2) * Math.cos(t) * 1.02, 0.035 + s * h * Math.sin(t), 0]);
    }
    const l = line(lineGeo(pts, false), BRAND.ink, 2, { opacity: 0, order: 4 });
    bias.add(l);
    bias.userData.part.mats.add(l.material);
    arcs.push(l);
  }

  /* the lamelle: the heart, the lightest grey; a veille light inside it when it sings */
  const strip = makePart("strip", { lift: LIFT.strip, delay: 0.12 });
  const stripMat = solid(0xdfe3e6, { rough: 0.36, metal: 0.42 });
  const stripY = 0.01 + BIAS.t + 0.05 + STRIP.t / 2;
  const stripMesh = addMesh(strip, box(STRIP.l, STRIP.t, STRIP.w, 0.012, 2), stripMat, { pos: [0, stripY, 0], edgeOpacity: 0.7 });
  const stripGlowMat = glow(BRAND.veille, 0, { additive: true });
  const stripGlow = addMesh(strip, box(STRIP.l * 1.02, STRIP.t * 1.6, STRIP.w * 1.08, 0.012, 2), stripGlowMat, { pos: [0, stripY, 0], edges: false });
  stripGlow.renderOrder = 6;
  const heart = glowSprite(BRAND.veille, 7);
  heart.position.set(0, stripY, 0);
  strip.add(heart);
  // the cavity's outline, kept around the lamelle once it has left the coque (bench, exploded)
  const cavLine = line(lineGeo(roundedRect(cav.l / 2, cav.w / 2, 0.08, 4).map(([u, v]) => [u, stripY, v])), BRAND.ink, 1.8, { opacity: 0, order: 4 });
  strip.add(cavLine);
  strip.userData.part.mats.add(cavLine.material);
  // the rings it sends: stadiums around it, opening and fading (a breath, not a blink)
  const stadium = lineGeo(roundedRect(STRIP.l / 2 + 0.25, STRIP.w / 2 + 0.25, STRIP.w / 2 + 0.2, 8).map(([u, v]) => [u, 0, v]));
  const rings = [0, 1].map(() => {
    const l = line(stadium, BRAND.veille, 2.6, { additive: true, hdr: 1.6, order: 8 });
    l.position.y = stripY;
    strip.add(l);
    return l;
  });
  // the outside field (principe): three lines along the lamelle, their dashes drifting slowly through it
  const fieldLines = [-0.42, 0, 0.42].map((z) => {
    const l = line(lineGeo([[-4.2, stripY + 0.06, z], [4.2, stripY + 0.06, z]], false), BRAND.ink, 2.2, { dashed: true, dashSize: 0.32, gapSize: 0.2, order: 5 });
    strip.add(l);
    return l;
  });

  /* the coque: off-white PVC, the flat lip and the dome, the cavity drawn on it, a pseudo-print (no logo) */
  const coque = makePart("coque", { lift: LIFT.coque, delay: 0 });
  const coqueMat = solid(stray ? 0xa8aaa6 : 0xddd7c9, { rough: 0.5, coat: 0.35, coatRough: 0.4 });
  coqueMat.userData.finish = false;
  const lipMat = solid(stray ? 0x9a9c98 : 0xcfc9bb, { rough: 0.55 });
  addMesh(coque, box(TAG.l, lipH, TAG.w, 0.02, 2), lipMat, { pos: [0, lipH / 2, 0], edgeOpacity: 0.75 });
  addMesh(coque, box(cav.l + 0.24, domeH, cav.w + 0.16, 0.06, 3), coqueMat, { pos: [0, lipH + domeH / 2 - 0.005, 0], edgeOpacity: 0.55 });
  const printMat = solid(stray ? 0x4a4d50 : 0x55524b, { rough: 0.7 });
  printMat.userData.finish = false;
  const top = TAG.h + 0.002;
  const marks = stray
    ? [-0.18, 0, 0.18].map((z) => placed(box(3.4, 0.004, 0.06, 0.002, 1), { pos: [0, top, z] }))
    : [0.06, 0.03, 0.1, 0.04, 0.07, 0.03, 0.05, 0.12, 0.04].reduce((acc, w, i, all) => {
        const x = 0.35 + all.slice(0, i).reduce((s, v) => s + v + 0.05, 0);
        acc.push(placed(box(w, 0.004, 0.5, 0.002, 1), { pos: [x + w / 2, top, 0] }));
        return acc;
      }, []);
  addMesh(coque, mergeGeometries(marks), printMat, { edges: false });
  const cavMark = line(lineGeo(roundedRect(cav.l / 2, cav.w / 2, 0.08, 4).map(([u, v]) => [u, top + 0.002, v])), 0x1d2226, 1.8, { opacity: 0.55, order: 3 });
  coque.add(cavMark);
  coque.userData.part.mats.add(cavMark.material);
  cavMark.visible = true;
  // the accused: the coque's edge in signal
  const blameLine = line(lineGeo(roundedRect(TAG.l / 2 + 0.03, TAG.w / 2 + 0.03, 0.05, 4).map(([u, v]) => [u, lipH * 0.5, v])), BRAND.signal, 3, { hdr: 1.7, order: 6 });
  const blameTop = line(lineGeo(roundedRect(cav.l / 2 + 0.14, cav.w / 2 + 0.1, 0.07, 4).map(([u, v]) => [u, TAG.h + 0.004, v])), BRAND.signal, 2.4, { hdr: 1.5, order: 6 });
  coque.add(blameLine, blameTop);
  // the sweep: one ring of the call, at the tag's own scale, crossing it along z (the gate's axis in the scene)
  const sweepRing = line(lineGeo(roundedRect(2.9, 1.3, 0.9, 8).map(([u, v]) => [u, v, 0])), BRAND.ink, 2.6, { additive: true, hdr: 1.8, order: 8 });
  const sweepTrail = line(sweepRing.geometry, BRAND.ink, 1.8, { additive: true, hdr: 1.1, order: 8 });
  root.add(bias, strip, coque, sweepRing, sweepTrail);

  const parts = { coque, strip, bias };
  const list = [bias, strip, coque];
  const anchor = (parent, x, y, z) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const A = {
    centre: anchor(root, 0, TAG.h / 2, 0),
    coque: anchor(coque, 0, TAG.h, 0),
    bias: anchor(bias, 0, 0.01 + BIAS.t, 0),
    strip: anchor(strip, 0, stripY, 0),
    tip: anchor(strip, STRIP.l / 2, stripY, 0),
  };

  // fades a part by hand: its solids go translucent without writing depth (the lamelle's light shows through)
  const fade = (part, a) => {
    part.visible = a > 0.004;
    for (const mat of part.userData.part.mats) {
      if (mat.userData.fixed) continue;
      mat.opacity = (mat.userData.base ?? 1) * a;
      const transparent = mat.userData.transparent || a < 0.999;
      if (mat.transparent !== transparent) {
        mat.transparent = transparent;
        mat.needsUpdate = true;
      }
      mat.depthWrite = (mat.userData.depthWrite ?? true) && a > 0.97;
    }
    for (const m of part.userData.part.meshes) m.castShadow = a > 0.6;
  };
  // the lines driven by their own numbers are left out of the fades
  for (const l of [...arcs, cavLine, cavMark]) l.material.userData.fixed = true;

  return {
    root, A, parts,
    update(p, time) {
      const bench = p.bench > 0.5;
      const core = clamp01(p.core);
      explodeParts(list, bench ? p.explode : 0);
      const ex = bench ? clamp01(p.explode) : 0;

      /* the coque: translucent and lit from within in the scene (seen from below, under the box), PVC on the bench */
      fade(coque, (bench ? 1 : 0.88) * (1 - core));
      // (emissive = the ink of the lit store for the scene + veille when the voice names it)
      coqueMat.emissive.copy(INK).multiplyScalar(bench ? 0 : 0.42).lerp(VEILLE, 0.22 * p.litShell);
      lipMat.emissive.copy(INK).multiplyScalar(bench ? 0 : 0.34).lerp(VEILLE, 0.22 * p.litShell);
      cavMark.material.opacity = 0.55 * (1 - core) * (bench ? 1 : 0.5);
      cavMark.visible = cavMark.material.opacity > 0.01;
      const blame = clamp01(p.blame);
      blameLine.visible = blameTop.visible = blame > 0.01;
      blameLine.material.opacity = blame;
      blameTop.material.opacity = blame * 0.8;

      /* the bias strip and its field lines (gone when the till has detuned it) */
      fade(bias, 1 - 0.72 * core);
      biasMat.emissive.copy(BLACK).lerp(VEILLE, 0.3 * p.litBias);
      const arcA = clamp01(p.bias) * Math.max(clamp01(p.litBias), bench ? 0.3 : 0.55) * (1 - 0.6 * core);
      for (const a of arcs) {
        a.material.opacity = arcA * (0.75 + 0.25 * Math.sin(time * TAU * 0.5));
        a.visible = arcA > 0.01;
      }

      /* the lamelle: length (field) + tremor (vib), its veille light, its rings */
      const vib = clamp01(p.vib);
      const s = 1 + 0.12 * clamp01(p.stretch) + 0.055 * vib * Math.sin(time * TAU * HZ);
      stripMesh.scale.x = s;
      stripGlow.scale.x = s;
      const glowK = Math.min(2.4, (bench ? 1.0 : 0.5) * vib + 0.3 * clamp01(p.litStrip));
      setGlow(stripGlowMat, glowK);
      stripGlow.visible = glowK > 0.01;
      stripMat.emissive.copy(BLACK).lerp(VEILLE, Math.min(0.45, 0.25 * vib + 0.18 * p.litStrip));
      // its light: a halo that reads through the coque (scene: bigger, it is seen from 1.5 m)
      setSprite(heart, Math.min(2.2, (bench ? 0.55 : 0.8) * vib + 0.2 * p.litStrip), bench ? 3.2 + 1.2 * vib : 4 + 2 * vib);
      cavLine.material.opacity = 0.6 * smooth(0.25, 0.75, ex);
      cavLine.visible = cavLine.material.opacity > 0.01;
      for (let i = 0; i < rings.length; i++) {
        const ph = (time / 1.25 + i * 0.5) % 1;
        const ring = rings[i];
        const a = vib * (1 - ph) * smooth(0, 0.12, ph);
        ring.visible = a > 0.01;
        if (!ring.visible) continue;
        const g = bench ? 1 + 1.4 * ph : 1 + 3.2 * ph;
        ring.scale.set(1 + (g - 1) * 0.7, 1, g);
        ring.material.opacity = 0.9 * a;
      }
      const field = clamp01(p.field);
      for (const l of fieldLines) {
        l.visible = field > 0.01;
        l.material.opacity = field * (0.65 + 0.35 * Math.sin(time * TAU * 0.6));
        l.material.dashOffset = -time * 1.4; // 1.4 cm/s: a seventh of a period at most per frame
      }

      /* the sweep: the call crossing the tag (local z: the gate's axis once the tag hangs under the box) */
      const k = p.sweep > 0.001 && p.sweep < 0.999 ? p.sweep : -1;
      const reach = bench ? 3.2 : 5.5;
      sweepRing.visible = k >= 0;
      sweepTrail.visible = k >= 0.06;
      if (k >= 0) {
        sweepRing.position.set(0, TAG.h / 2, -reach + 2 * reach * k);
        sweepRing.material.opacity = bell(k);
        sweepTrail.position.set(0, TAG.h / 2, -reach + 2 * reach * (k - 0.06));
        sweepTrail.material.opacity = 0.4 * bell(k - 0.06);
        const sc = bench ? 1 : 1.6;
        sweepRing.scale.setScalar(sc);
        sweepTrail.scale.setScalar(sc);
      }
    },
  };
}

/* ──────────────────────────────────────────────────────────── the tuning fork */

export function buildFork() {
  const root = new THREE.Group();
  root.position.set(...FORK.pos);
  const body = new THREE.Group();
  root.add(body);
  const steel = solid(0xc6cacd, { rough: 0.3, metal: 0.45 });
  const foot = solid(0x4a5157, { rough: 0.55, metal: 0.3 });
  const mats = [steel, foot];
  const stemH = FORK.h - FORK.prong - 0.45;
  const gap = 0.55; // half the gap between the prongs' axes
  const add = (geo, mat, pos) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    m.castShadow = m.receiveShadow = true;
    const e = edgesOf(geo, { color: mat === steel ? 0x1d2226 : BRAND.ink, width: 1.8, opacity: 0.5 });
    mats.push(e.material);
    m.add(e);
    body.add(m);
    return m;
  };
  add(cyl(0.9, 0.35, 0.08, 40), foot, [0, 0.175, 0]);
  add(cyl(0.2, stemH - 0.35, 0.05, 24), steel, [0, 0.35 + (stemH - 0.35) / 2, 0]);
  // the yoke: a U of steel joining the stem to the prongs
  const yokeGeo = new THREE.TorusGeometry(gap, 0.17, 12, 24, Math.PI);
  yokeGeo.rotateZ(Math.PI);
  const yoke = new THREE.Mesh(yokeGeo, steel);
  yoke.position.set(0, stemH + gap - 0.1, 0);
  yoke.castShadow = true;
  body.add(yoke);
  const prongs = [-1, 1].map((s) => add(box(0.34, FORK.prong, 0.4, 0.08, 2), steel, [s * gap, stemH + gap - 0.1 + FORK.prong / 2, 0]));
  // it sings: two pairs of arcs beside the prongs, breathing with `vib` (veille: the same note as the lamelle)
  const arcs = [];
  for (const s of [-1, 1])
    for (const r of [1.1, 1.8]) {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const t = (-0.32 + (i / 16) * 0.64) * Math.PI;
        pts.push([s * (gap + r * Math.cos(t) * 0.6), stemH + FORK.prong * 0.72 + r * Math.sin(t), 0]);
      }
      const l = line(lineGeo(pts, false), BRAND.veille, 2.2, { additive: true, hdr: 1.4, order: 7 });
      body.add(l);
      arcs.push([l, r]);
    }
  for (const m of mats) {
    m.transparent = true;
    m.userData.base = m.opacity;
  }
  const tip = new THREE.Object3D();
  tip.position.set(0, FORK.h, 0);
  root.add(tip);
  let shown = -1;
  return {
    root, A: { tip },
    update(p, time) {
      const f = clamp01(p.fork);
      root.visible = f > 0.01;
      if (!root.visible) return;
      body.position.y = -1.2 * (1 - f) * (1 - f); // it rises the last centimetre as it appears
      if (shown !== f) {
        shown = f;
        for (const m of mats) {
          m.opacity = m.userData.base * f;
          m.depthWrite = f > 0.97;
        }
      }
      const vib = clamp01(p.vib);
      const w = 0.11 * vib * Math.sin(time * TAU * HZ);
      prongs[0].position.x = -gap - w;
      prongs[1].position.x = gap + w;
      const ph = (time / 1.25) % 1;
      for (const [l, r] of arcs) {
        const a = vib * f * (r < 1.5 ? 0.9 - 0.4 * ph : 0.35 + 0.4 * ph);
        l.visible = a > 0.01;
        l.material.opacity = a;
      }
    },
  };
}
