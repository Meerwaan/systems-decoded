// DOSSIER B01 — L'HABILLAGE DE LA RUE (docs/recette-decorateur.md). Le décor voiture.js posait une rue nue : asphalte
// givré, bordure, trottoir, muret, et l'horizon vide. Ici, la vie d'un matin de gel, toute du côté où regardent les
// caméras (−z, vers le soleil bas), loin derrière la voiture, jamais sur elle ni devant elle :
//
//   1. LES PAVILLONS d'en face, derrière le muret et leurs jardins : des silhouettes en contre-jour (le soleil est
//      derrière eux), fondues dans l'air de l'aube avec la distance — on sait en un tiers de seconde qu'on est dans une
//      rue où des gens vivent. Une rue perpendiculaire laisse passer le soleil (aucune maison sur son relèvement).
//   2. LE GIVRE SUR LES TOITS : le versant qui regarde la rue blanchit avec `frost` — la même nuit glacée que la voiture.
//   3. QUELQUES FENÊTRES ALLUMÉES : 7 h 52, on se lève, on fait le café ; les autres reflètent un peu de ciel.
//   4. LES FUMÉES DE CHEMINÉE qui montent droit : l'air immobile et glacé d'un matin de gel, traversées par le soleil.
//   5. TROIS ARBRES NUS dans les jardins, en dentelle sombre sur la bande claire de l'horizon : c'est l'hiver.
//
//   dressRue() → { group, update(p, time, px) }   p = l'état de voiture.js (on lit `frost`) ; rien d'alloué par image.
// Tout est sombre, plus fin et plus loin que le sujet ; ce qui émet reste sous 1 (rien ne bave). Les branches sont
// une texture (mipmaps) : rien de fin qui scintille. Coordonnées de plan.js (cm, y en haut, le nez de la voiture −x).
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { SUN, STREET } from "./plan.js";

const INK = new THREE.Color(BRAND.ink);
const SUN_DIR = new THREE.Vector3(...SUN.dir).normalize();
const DEG = Math.PI / 180;

// les rangées de maisons : la première, façades à z = ROW (le muret est à ≈ −343 : des jardins entre deux), sauf la rue
// perpendiculaire où passe le soleil (son relèvement coupe la rangée vers x 4250–4750 depuis toutes les poses du film) ;
// la seconde plus loin et plus basse, sous le soleil (elle ferme l'horizon dans la rue perpendiculaire)
const ROW = STREET.kerb - 3000; // qualité 10/12: closer (it was 4900): a skyline that reads, the street's own houses
const GAP = [1500, 3900]; //       the sun's heading crosses this row near x 2650–3350 from the film's poses
const ROW2 = STREET.kerb - 5600;

/** L'air de l'aube vers une direction (le dôme de voiture.js, réduit à l'horizon) : ce dans quoi le lointain se fond. */
const AIR_GLSL = /* glsl */ `
  uniform vec3 uSun; uniform vec3 uInk;
  vec3 sdHaze(vec3 d) {
    vec2 sxz = normalize(uSun.xz);
    vec2 dxz = d.xz / max(length(d.xz), 1e-4);
    float toward = dot(dxz, sxz);
    float side = 0.5 + 0.5 * toward;
    float daz = acos(clamp(toward, -1.0, 1.0)) / ${(DEG).toFixed(6)};
    vec3 warm = uInk * vec3(1.0, 0.86, 0.7);
    vec3 cool = uInk * vec3(0.5, 0.6, 0.8);
    return (mix(cool * 0.06 + warm * 0.016, warm * 0.15, side * side) + warm * 0.07 * exp(-daz / 40.0)) * 0.78;
  }
  float sdFog(float dist) { return 1.0 - exp(-dist / 9000.0); }`;

/* ── géométrie à plat : des triangles, chacun sa normale ── */
function flatBuilder() {
  const pos = [];
  const tone = [];
  let shade = 1; //                          le ton de la maison en cours (crépis plus ou moins clairs)
  const tri = (a, b, c) => (pos.push(...a, ...b, ...c), tone.push(shade, shade, shade));
  const quad = (a, b, c, d) => (tri(a, b, c), tri(a, c, d));
  const box = (x0, x1, y0, y1, z0, z1, bottom = false) => {
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); // +z
    quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]); // −z
    quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); // +x
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]); // −x
    quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]); // top
    if (bottom) quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
  };
  const geometry = () => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("aTone", new THREE.Float32BufferAttribute(tone, 1));
    g.computeVertexNormals(); // non indexée : normales plates
    return g;
  };
  return { tri, quad, box, geometry, set tone(v) { shade = v; } };
}

/* ── 1 · 2 · les pavillons, le givre des toits ── */
function houseMaterial() {
  return new THREE.ShaderMaterial({
    fog: false,
    uniforms: { uSun: { value: SUN_DIR }, uInk: { value: INK }, uFrost: { value: 0.6 } },
    vertexShader: /* glsl */ `
      attribute float aTone;
      varying vec3 vW; varying vec3 vN; varying float vTone;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vTone = aTone;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      ${AIR_GLSL}
      uniform float uFrost;
      varying vec3 vW; varying vec3 vN; varying float vTone;
      void main() {
        vec3 n = normalize(vN);
        vec3 toEye = cameraPosition - vW;
        float dist = length(toEye);
        vec3 d = -toEye / max(dist, 1e-3);
        // à l'ombre (le soleil est derrière) : un mur sombre que le ciel éclaire un peu par le haut
        vec3 cool = uInk * vec3(0.55, 0.64, 0.8);
        float hgt = clamp(vW.y / 700.0, 0.0, 1.0);
        vec3 col = (uInk * 0.007 + cool * 0.006 * (0.4 + 0.6 * hgt)) * vTone;
        // le toit : le versant qui regarde le ciel prend le givre, pâle et froid, plus blanc vers le faîte
        float up = smoothstep(0.25, 0.6, n.y);
        col = mix(col, cool * (0.1 + 0.05 * hgt), up * clamp(uFrost, 0.0, 1.0));
        // le soleil rase les arêtes qui le regardent (un fil chaud sur les rives, jamais une surface allumée)
        float rim = clamp(dot(n, uSun), 0.0, 1.0);
        col += uInk * vec3(1.0, 0.86, 0.7) * 0.03 * rim * rim;
        col = mix(col, sdHaze(d), sdFog(dist));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

/* ── 3 · les fenêtres : quelques-unes allumées (7 h 52), les autres un reflet de ciel ── */
function windowMaterial() {
  return new THREE.ShaderMaterial({
    fog: false,
    uniforms: { uSun: { value: SUN_DIR }, uInk: { value: INK } },
    vertexShader: /* glsl */ `
      attribute float aLit; attribute vec2 aUv;
      varying vec3 vW; varying float vLit; varying vec2 vUv;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz; vLit = aLit; vUv = aUv;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      ${AIR_GLSL}
      varying vec3 vW; varying float vLit; varying vec2 vUv;
      void main() {
        vec3 toEye = cameraPosition - vW;
        float dist = length(toEye);
        vec3 d = -toEye / max(dist, 1e-3);
        // la croisée (un montant, une traverse), fondue quand elle passerait sous le pixel
        vec2 q = abs(vUv - 0.5);
        vec2 w = max(fwidth(vUv) * 1.2, vec2(1e-4));
        float bar = max(1.0 - smoothstep(0.03 - w.x, 0.03 + w.x, q.x), 1.0 - smoothstep(0.03 - w.y, 0.03 + w.y, abs(vUv.y - 0.6)));
        float edge = smoothstep(0.5 - 2.0 * w.x, 0.5, q.x) + smoothstep(0.5 - 2.0 * w.y, 0.5, q.y);
        bar = max(bar, clamp(edge, 0.0, 1.0)) * clamp(1.0 - max(w.x, w.y) * 6.0, 0.0, 1.0);
        vec3 warm = uInk * vec3(1.0, 0.82, 0.6);
        vec3 sky = uInk * vec3(0.5, 0.6, 0.8) * 0.016 * (0.6 + 0.4 * vUv.y);
        // la lampe de la cuisine : plus chaude en bas, au fond de la pièce
        vec3 lit = warm * vLit * (0.62 + 0.25 * (1.0 - vUv.y));
        vec3 col = mix(sky, uInk * 0.006, bar * 0.85);
        col = mix(col, sdHaze(d), sdFog(dist) * 0.85) + lit * (1.0 - bar * 0.85) * (1.0 - 0.5 * sdFog(dist));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

/* ── 4 · les fumées : un panache qui monte droit, roulé lentement, éclairé par derrière ── */
function smokeMaterial() {
  return new THREE.ShaderMaterial({
    fog: false,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uSun: { value: SUN_DIR }, uInk: { value: INK }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute vec3 aBase; attribute vec3 aSize; // aSize: largeur en bas, largeur en haut, hauteur
      varying vec2 vQ; varying vec3 vW; varying float vSeed;
      void main() {
        // face à la caméra autour de la verticale : le panache reste vertical
        vec3 toCam = cameraPosition - aBase; toCam.y = 0.0;
        vec3 right = normalize(vec3(toCam.z, 0.0, -toCam.x) + vec3(1e-4, 0.0, 0.0));
        float v = position.y;           // 0 en bas → 1 en haut
        float hw = mix(aSize.x, aSize.y, v) * 0.5;
        vec3 w = aBase + right * position.x * hw + vec3(0.0, v * aSize.z, 0.0)
               + vec3(1.0, 0.0, 0.25) * (v * v) * aSize.z * 0.16; // une brise à peine, vers +x
        vQ = vec2(position.x, v); vW = w; vSeed = aBase.x * 0.0131;
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun; uniform vec3 uInk; uniform float uTime;
      varying vec2 vQ; varying vec3 vW; varying float vSeed;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vnoise(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      float fbm(vec2 p) { return 0.55 * vnoise(p) + 0.3 * vnoise(p * 2.03 + 3.1) + 0.15 * vnoise(p * 4.1 + 7.7); }
      void main() {
        float v = clamp(vQ.y, 0.0, 1.0);
        float u = vQ.x;
        // monte lentement (≈ 0,1 hauteur par seconde : le film ne voit jamais une bouffée filer)
        vec2 p = vec2(u * 1.6 + vSeed, v * 3.2 - uTime * 0.1 + vSeed);
        float n = fbm(p);
        float body = exp(-u * u * 3.0) * smoothstep(0.0, 0.06, v) * pow(clamp(1.0 - v, 0.0, 1.0), 1.4);
        float a = body * smoothstep(0.25, 0.75, n + 0.18 * (1.0 - v));
        vec3 d = normalize(vW - cameraPosition);
        float fwd = clamp(dot(d, uSun), 0.0, 1.0);
        vec3 warm = uInk * vec3(1.0, 0.88, 0.74);
        gl_FragColor = vec4(warm * a * (0.07 + 0.32 * pow(fwd, 6.0)), 1.0);
      }`,
  });
}

/* ── 5 · les arbres nus : une dentelle de branches dessinée une fois (mipmaps : rien qui scintille) ── */
function treeTexture(seed) {
  const S = 512;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d");
  const r = rng(seed);
  g.strokeStyle = "#fff";
  g.lineCap = "round";
  const branch = (x, y, ang, len, w, depth) => {
    const x1 = x + Math.cos(ang) * len;
    const y1 = y - Math.sin(ang) * len;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo((x + x1) / 2 + (r() - 0.5) * len * 0.2, (y + y1) / 2, x1, y1);
    g.stroke();
    if (depth <= 0 || w < 0.7) return;
    const n = depth > 5 ? 2 : r() < 0.5 ? 2 : 3;
    for (let i = 0; i < n; i++) {
      const spread = (n === 2 ? (i ? 1 : -1) * (0.3 + r() * 0.25) : (i - 1) * (0.42 + r() * 0.15));
      branch(x1, y1, ang + spread + (Math.PI / 2 - ang) * 0.12, len * (0.68 + r() * 0.12), w * 0.66, depth - 1);
    }
  };
  branch(S / 2, S, Math.PI / 2, S * 0.27, 15, 8);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

function treeMaterial(tex) {
  return new THREE.ShaderMaterial({
    fog: false,
    transparent: true,
    depthWrite: false,
    uniforms: { uSun: { value: SUN_DIR }, uInk: { value: INK }, uMap: { value: tex } },
    vertexShader: /* glsl */ `
      attribute vec3 aBase; attribute float aH;
      varying vec2 vUv; varying vec3 vW;
      void main() {
        vec3 toCam = cameraPosition - aBase; toCam.y = 0.0;
        vec3 right = normalize(vec3(toCam.z, 0.0, -toCam.x) + vec3(1e-4, 0.0, 0.0));
        vec3 w = aBase + right * position.x * aH * 0.5 + vec3(0.0, position.y * aH, 0.0);
        vUv = vec2(position.x * 0.5 + 0.5, position.y); vW = w;
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      ${AIR_GLSL}
      uniform sampler2D uMap;
      varying vec2 vUv; varying vec3 vW;
      void main() {
        float a = texture2D(uMap, vUv).a;
        if (a < 0.02) discard;
        vec3 toEye = cameraPosition - vW;
        float dist = length(toEye);
        vec3 col = mix(uInk * 0.006, sdHaze(-toEye / max(dist, 1e-3)), sdFog(dist) * 0.9);
        gl_FragColor = vec4(col, a * 0.92);
      }`,
  });
}

export function dressRue() {
  const group = new THREE.Group();
  group.name = "habillage";
  const r = rng(52);

  /* ── la rangée de pavillons, leurs cheminées, leurs fenêtres ── */
  const H = flatBuilder();
  const win = { pos: [], lit: [], uv: [] };
  const chimneys = [];
  const addWindow = (x0, x1, y0, y1, z, lit) => {
    const P = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y0, z], [x1, y1, z], [x0, y1, z]];
    const U = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]];
    for (let i = 0; i < 6; i++) {
      win.pos.push(...P[i]);
      win.uv.push(...U[i]);
      win.lit.push(lit);
    }
  };
  // une rangée : de x0 à x1, façades à z, `gap` laissé au soleil (null : aucune), `sc` l'échelle des hauteurs
  const row = (z, from, to, gap, sc) => {
    let x = from;
    while (x < to) {
      let w = 820 + r() * 420;
      if (gap && x + w > gap[0] && x < gap[1]) {
        if (gap[0] - x >= 640) w = gap[0] - x; //  la dernière maison avant la rue perpendiculaire, plus étroite
        else { x = gap[1] + r() * 200; continue; }
      }
      const zf = z - r() * 160; //               façades pas tout à fait alignées
      const dep = 850 + r() * 200;
      const storeys = r() < 0.65 ? 2 : 1;
      const wallH = (storeys === 2 ? 560 + r() * 60 : 300 + r() * 30) * sc;
      const roofH = (260 + r() * 120) * sc;
      const oh = 35;
      const x0 = x;
      const x1 = x + w;
      const z0 = zf - dep;
      H.tone = 0.7 + r() * 0.7;
      H.box(x0, x1, 0, wallH, z0, zf);
      // le toit à deux pans, faîtage parallèle à la rue, débord sur les rives
      const yr = wallH + roofH;
      const zc = (zf + z0) / 2;
      const a = [x0 - oh, wallH - 18, zf + oh], b = [x1 + oh, wallH - 18, zf + oh];
      const c = [x1 + oh, yr, zc], d = [x0 - oh, yr, zc];
      const e = [x1 + oh, wallH - 18, z0 - oh], f = [x0 - oh, wallH - 18, z0 - oh];
      H.quad(a, b, c, d); //                     le versant sur la rue (le givre)
      H.quad(e, f, d, c); //                     le versant du jardin
      H.tri([x0 - oh, wallH - 18, z0 - oh], [x0 - oh, wallH - 18, zf + oh], d); // pignons
      H.tri([x1 + oh, wallH - 18, zf + oh], [x1 + oh, wallH - 18, z0 - oh], c);
      // la cheminée, sur le versant du jardin (une maison sur deux à peu près)
      if (r() < 0.6) {
        const cx = x0 + w * (0.22 + r() * 0.56);
        const cz = zc - dep * 0.18;
        const top = yr + 70 * sc;
        H.box(cx - 24, cx + 24, wallH, top, cz - 24, cz + 24);
        chimneys.push([cx, top + 4, cz, sc]);
      }
      // les fenêtres : deux à trois par étage ; une sur cinq environ allumée, plus souvent en bas (la cuisine)
      const n = w > 1000 ? 3 : 2;
      for (let s = 0; s < storeys; s++) {
        const y0 = (s === 0 ? 95 : 370) * sc;
        for (let i = 0; i < n; i++) {
          const cxw = x0 + w * ((i + 0.5) / n) + (r() - 0.5) * 30;
          const ww = s === 0 && i === 0 && r() < 0.5 ? 150 : 115;
          const lit = r() < (s === 0 ? 0.3 : 0.14) ? 0.7 + r() * 0.3 : 0;
          addWindow(cxw - ww / 2, cxw + ww / 2, y0, y0 + 135 * sc, zf + 0.6, lit);
        }
      }
      x = x1 + 260 + r() * 420; //               les allées entre deux pavillons
    }
  };
  row(ROW, -9000, 12000, GAP, 1); //              la rangée d'en face
  row(ROW2, -12000, 16000, null, 0.85); //        la suivante, plus loin, plus basse : sous le soleil, sans trou
  const houses = new THREE.Mesh(H.geometry(), houseMaterial());
  houses.renderOrder = -10;
  houses.frustumCulled = false;
  group.add(houses);

  const wg = new THREE.BufferGeometry();
  wg.setAttribute("position", new THREE.Float32BufferAttribute(win.pos, 3));
  wg.setAttribute("aUv", new THREE.Float32BufferAttribute(win.uv, 2));
  wg.setAttribute("aLit", new THREE.Float32BufferAttribute(win.lit, 1));
  const windows = new THREE.Mesh(wg, windowMaterial());
  windows.renderOrder = -9;
  windows.frustumCulled = false;
  group.add(windows);

  /* ── les fumées : une par cheminée allumée (les deux tiers) ── */
  const sm = { pos: [], base: [], size: [], index: [] };
  let si = 0;
  for (const [cx, cy, cz, sc] of chimneys) {
    if (r() < 0.33) continue;
    const corners = [[-1, 0], [1, 0], [1, 1], [-1, 1]];
    for (const [qx, qy] of corners) {
      sm.pos.push(qx, qy, 0);
      sm.base.push(cx, cy, cz);
      sm.size.push(90 * sc, (480 + r() * 160) * sc, (750 + r() * 300) * sc);
    }
    sm.index.push(si, si + 1, si + 2, si, si + 2, si + 3);
    si += 4;
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.Float32BufferAttribute(sm.pos, 3));
  sg.setAttribute("aBase", new THREE.Float32BufferAttribute(sm.base, 3));
  sg.setAttribute("aSize", new THREE.Float32BufferAttribute(sm.size, 3));
  sg.setIndex(sm.index);
  const smokeMat = smokeMaterial();
  const smoke = new THREE.Mesh(sg, smokeMat);
  smoke.renderOrder = -7;
  smoke.frustumCulled = false;
  group.add(smoke);

  /* ── trois arbres nus dans les jardins, loin du relèvement du soleil ── */
  const TREES = [[-1600, ROW + 700, 1100], [4700, ROW + 650, 1200], [6800, ROW + 600, 1050]];
  const tg = new THREE.BufferGeometry();
  const tp = [], tb = [], th = [], ti = [];
  TREES.forEach(([tx, tz, h], j) => {
    for (const [qx, qy] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) {
      tp.push(qx, qy, 0);
      tb.push(tx, 0, tz);
      th.push(h);
    }
    const o = j * 4;
    ti.push(o, o + 1, o + 2, o, o + 2, o + 3);
  });
  tg.setAttribute("position", new THREE.Float32BufferAttribute(tp, 3));
  tg.setAttribute("aBase", new THREE.Float32BufferAttribute(tb, 3));
  tg.setAttribute("aH", new THREE.Float32BufferAttribute(th, 1));
  tg.setIndex(ti);
  const houseMat = houses.material;
  const trees = new THREE.Mesh(tg, treeMaterial(treeTexture(7)));
  trees.renderOrder = -8;
  trees.frustumCulled = false;
  group.add(trees);

  let lastFrost = -1;
  return {
    group,
    update(p, time) {
      if (p.frost !== lastFrost) {
        lastFrost = p.frost;
        houseMat.uniforms.uFrost.value = p.frost;
      }
      smokeMat.uniforms.uTime.value = time;
    },
  };
}
