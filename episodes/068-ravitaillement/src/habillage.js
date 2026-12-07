// DOSSIER 068 — L'HABILLAGE DU CIEL : la vie du vrai lieu, loin derrière tout. docs/recette-decorateur.md.
//
//   dressSky() → { group, update(P, time, px) }
//   group   ce qui s'ajoute au ciel, dessiné À L'INFINI comme le dôme de ciel.js (la direction seule compte : aucune
//           parallaxe, rien ne se rapproche jamais d'un avion). phenix.js l'accroche à son groupe : quand le Phénix
//           s'efface (`shell` 0, les gros plans du panier), le ciel lointain part avec lui.
//   update  P = { shell, mood } — rien d'alloué.
//
// UNE TRAÎNÉE DE CONDENSATION, très loin (un liner de ligne à 10–11 km, 4 à 5 km au-dessus de nous, éclairé par le
// soleil bas) : elle dit « tu es en plein ciel, au milieu du trafic », et donne l'échelle (des kilomètres). Une tête
// fine et vive (l'avion qui la trace, au soleil) et une queue qui s'élargit et s'éteint (la traînée vieillit, s'étale).
// Ink chaud, additif, jamais signal, jamais veille. Haute (≈ 32° au-dessus de l'horizon), derrière et à droite : dans
// le ciel sombre au-dessus du Phénix vu d'en dessous (VIEW.phenix, « Au bout de l'aile du ravitailleur, le Phénix »),
// au-dessus de sa silhouette, jamais à travers. Aucun autre plan du film ne la voit (vérifié par projection sur les
// 18 poses de VIEW et POSE0). Immobile pendant que les filets d'air de ciel.js filent : en mouvement, c'est la
// parallaxe qui la met à des kilomètres.
// Garde-fous : dessinées avant tout le reste (renderOrder −19, juste après le dôme, liste opaque), elles ne passent
// jamais devant un avion ; largeur en pixels (≥ 2,4 px au cœur) ; fondues sous l'en-tête (rien dans la bande du HUD) ;
// immobiles (rien qui scintille ; un liner à 100 km ne bouge pas d'un pixel en un plan).
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";

const INK = new THREE.Color(BRAND.ink);
const N = 40; // segments along each trail (a great-circle arc)

/** A trail at infinity, from its head (the airliner) to the end of its tail, both unit directions in the world. */
const TRAILS = [
  // high, back-right: across the dark sky above the Phénix seen from below (VIEW.phenix ≈ (880, 540) → (−300, 450) px).
  // (A low one right of the hook's frame was tried and taken out: at 270 px it read as one more close streak, and on
  // VIEW.probe it ended against the hose.)
  { head: [0.6358, 0.5307, -0.5604], tail: [0.2771, 0.537, -0.7967], w0: 1.4, w1: 15, k: 0.6 },
];

function trailGeometry({ head, tail }) {
  const a = new THREE.Vector3(...head).normalize();
  const b = new THREE.Vector3(...tail).normalize();
  const dir = [];
  for (let i = 0; i <= N; i++) dir.push(a.clone().lerp(b, i / N).normalize());
  const pos = [], next = [], side = [], along = [], index = [];
  for (let i = 0; i <= N; i++) {
    const p = dir[i];
    // the neighbour that gives the trail its direction on screen (the last point looks back, and flips its side)
    const q = i < N ? dir[i + 1] : dir[i - 1];
    const flip = i < N ? 1 : -1;
    for (const s of [-1, 1]) {
      pos.push(p.x, p.y, p.z);
      next.push(q.x, q.y, q.z);
      side.push(s * flip);
      along.push(i / N);
    }
    if (i < N) {
      const k = i * 2;
      index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aNext", new THREE.Float32BufferAttribute(next, 3));
  g.setAttribute("aSide", new THREE.Float32BufferAttribute(side, 1));
  g.setAttribute("aU", new THREE.Float32BufferAttribute(along, 1));
  g.setIndex(index);
  return g;
}

function trailMaterial({ w0, w1, k }, U) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uW0: { value: w0 }, uW1: { value: w1 }, uK: { value: k } },
    transparent: false, // the opaque list: drawn right after the dome, before every aircraft
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: false,
    side: THREE.DoubleSide,
    fog: false,
    vertexShader: /* glsl */ `
      uniform vec2 uView; uniform float uW0, uW1;
      attribute vec3 aNext; attribute float aSide, aU;
      varying float vU, vS, vHead;
      vec4 clipOf(vec3 d) { return projectionMatrix * vec4(mat3(viewMatrix) * d * 1000.0, 1.0); }
      void main() {
        vU = aU; vS = aSide; vHead = 1.0;
        vec4 p = clipOf(position);
        vec4 q = clipOf(aNext);
        if (p.w <= 1e-3 || q.w <= 1e-3) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } // behind the eye
        vec2 sp = p.xy / p.w * uView * 0.5;
        vec2 sq = q.xy / q.w * uView * 0.5;
        vec2 t = sq - sp;
        float l = length(t);
        t = l > 1e-4 ? t / l : vec2(1.0, 0.0);
        vec2 n = vec2(-t.y, t.x);
        float w = mix(uW0, uW1, pow(aU, 0.6)); // half-width in px: thin at the head, spread at the old end
        sp += n * aSide * (w + 1.5); // a px and a half of margin: the soft edge
        vec2 c = sp / (uView * 0.5);
        // behind the header it melts away (nothing of the dressing in the HUD's band)
        vHead = 1.0 - smoothstep(0.38, 0.54, c.y);
        gl_Position = vec4(c * p.w, p.w * 0.99994, p.w);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk; uniform float uK, uAmount;
      varying float vU, vS, vHead;
      void main() {
        float across = exp(-3.2 * vS * vS) - 0.04; // soft: a band of vapour, never a hard line (that is the close streaks')
        // the head: a short fade-in (the airliner, a bright point in the sun), then the trail ageing, fading away
        float along = smoothstep(0.0, 0.012, vU) * (1.0 - smoothstep(0.5, 1.0, vU));
        float glint = 1.0 + 1.1 * exp(-vU * 45.0);
        float spread = mix(1.0, 0.45, vU); //  the older, the wider and the paler
        float a = uK * uAmount * vHead * max(across, 0.0) * along * glint * spread;
        gl_FragColor = vec4(uInk * a, 1.0);
      }`,
  });
}

export function dressSky() {
  const group = new THREE.Group();
  group.name = "habillage-ciel";
  group.visible = !(typeof window !== "undefined" && window.__SD_KIT?.habillage === 0); // SD_KIT='{"habillage":0}' npm run look: the planche « avant »
  const U = {
    uView: { value: new THREE.Vector2(1080, 1920) },
    uInk: { value: INK.clone().convertSRGBToLinear() },
    uAmount: { value: 1 },
  };
  for (const tr of TRAILS) {
    const m = new THREE.Mesh(trailGeometry(tr), trailMaterial(tr, U));
    m.frustumCulled = false;
    m.renderOrder = -19; // after the dome (−20), before everything solid
    group.add(m);
  }
  return {
    group,
    update(P, time, px) {
      void time; void px;
      U.uAmount.value = Math.min(1, Math.max(0, P.shell ?? 1));
    },
  };
}
