// DOSSIER 077 — THE PLACE: a bedroom at night (docs/077-decors.md « chambre.js »; journal docs/journal/077-chambre.md).
// Oak parquet, white skirting, the back wall painted a pale warm linen; THE SOCKET (075's double socket, imported as is — its
// vacuum plug and cord hidden); the oak bedside table and THE BEDSIDE LAMP lit low (the light that has a place: the contre-jour of
// the hook); THE PHONE on the table, its standby screen (the battery %); THE BED (upholstered headboard, mattress, duvet, pillows)
// and THE SLEEPER, painted, on the side, facing the charger; the window in the left wall, its roller shutter down but not shut,
// letting the street lamp's bands in; THE HAND (forearm and hand, painted, jointed) that comes in from off-frame.
//
//   buildChambre() → { group, prise, A, update(P, time, px), env }
//   group   plan.js coordinates; world.js adds it to the scene
//   prise   075's buildPrise() (socket), its plug and cord hidden; world.js feeds it its numbers (all at rest)
//   A       socket, table, lamp, phone, screen, phonePort, bed, head, ear, hand, window
//   P       room lamp street wake charge screen reach touch pull hot mood   (world.js FIRST says what each does; hot, mood unused)
//   env     the bedroom as an HDR panorama (the lamp a warm spot, the shutter's slits, the warm dark): what glossy things mirror
//
// THE LIGHT. Night: the studio key is turned down on the room's surfaces (`uKey`), the walls darken toward the ceiling (`uTop`):
// the top of the frame stays dark under the header. The lamp is three lights from its bulb: `down` (the cone through the shade's
// mouth onto the table: the phone and the lamp's foot cast), `spill` (the warm pool round the socket, on the wall and the parquet:
// the charger, its cable and the hand cast their shadow on the wall; the table, the lamp and the phone do not cast for it — they
// would put the socket in the table's shadow), `up` (the scallop on the wall above). The street lamp is a far spot along
// STREET.dir that enters ONLY through the window (unseen screens) and through the slits of the shutter: bands on the wall, the floor.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { solid, glow, setGlow, anchor, box, cyl, lathe, plate, chamfer } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { buildPrise } from "../../075-etincelle-prise/src/prise.js";
import { SOCKET as SOCKET75 } from "../../075-etincelle-prise/src/plan.js";
import { FLOOR, ROOM, PLINTHE, WINDOW, STREET, TABLE, LAMP, PHONE, BED, SLEEPER, CHARGER } from "./plan.js"; // chargerAt: inlined in update (no allocation)

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;

const W0 = ROOM.x0, W1 = ROOM.x1, H = ROOM.ceiling, ZF = ROOM.zFront, FAR = 900;
const WZ0 = WINDOW.z[0], WZ1 = WINDOW.z[1], WY0 = WINDOW.sill, WY1 = WINDOW.sill + WINDOW.h, WZC = (WZ0 + WZ1) / 2;
const REV = 20; // the left wall's thickness: the window's reveal
const SHADE_BOT = LAMP.at[1] + LAMP.h - LAMP.shade.h, SHADE_TOP = LAMP.at[1] + LAMP.h;
const BULB = [LAMP.at[0], SHADE_BOT + 7, LAMP.at[2]];
// pass 4: the bands steered from the window onto the socket's wall (plan.js STREET.dir put them far right, behind the bed): the
// close-ups of the hook read « a bedroom at night, a shutter » on the wall behind the charger
const STREET_DIR = new THREE.Vector3(0.78, -0.5, -0.37).normalize();
void STREET;
const STREET_K = 2.5; // passe 6: was 2.1 — the street is now the cold light of the night (blue-white), it carries the room // the street lamp through the slits (decay 0: irradiance = K × cos)
const LAMP_K = 46; // the lamp's cones (decay 1.2)
const KEY_DIR = new THREE.Vector3(-30, 52, 38).normalize(); // kit/lib/stage.js: where the studio key stands
const SLAT = { pitch: 7.2, gap: 1.5, bottomGap: 5 }; // the roller shutter: slats, the slits between them, the gap left at the sill

/* ─────────────────────────────────────────── lights that see only some casters */

const ONLY_DEPTH = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
/** A mesh that only `spot`'s shadow sees: invisible to the camera (075's sunOnly). */
function lightOnly(m, spot) {
  m.material = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
  m.castShadow = true;
  m.receiveShadow = false;
  m.customDepthMaterial = ONLY_DEPTH;
  m.onBeforeShadow = (renderer, object, camera, shadowCamera, geometry, depthMaterial) => {
    const on = shadowCamera === spot.shadow.camera;
    depthMaterial.colorWrite = on;
    depthMaterial.depthWrite = on;
  };
  return m;
}
const NOT_DEPTH = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
/** A caster for every light but `spot` (the table and the lamp do not shade the socket's pool). */
function notFor(m, spot) {
  m.customDepthMaterial = NOT_DEPTH;
  m.onBeforeShadow = (renderer, object, camera, shadowCamera, geometry, depthMaterial) => {
    const on = shadowCamera !== spot.shadow.camera;
    depthMaterial.colorWrite = on;
    depthMaterial.depthWrite = on;
  };
  return m;
}

/* ─────────────────────────────────────────── textures (seeded canvases) */

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
/** Soft blots that wrap around the tile (no seam). */
function blots(g, W, Hh, r, n, [rmin, rmax], [amin, amax], light, dark) {
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * Hh, rad = rmin + r() * (rmax - rmin), a = amin + r() * (amax - amin);
    const col = r() < 0.5 ? light : dark;
    for (const dx of [-W, 0, W]) for (const dy of [-Hh, 0, Hh]) {
      const cx = x + dx, cy = y + dy;
      if (cx + rad < 0 || cx - rad > W || cy + rad < 0 || cy - rad > Hh) continue;
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
      gr.addColorStop(0, `rgba(${col},${a})`);
      gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr;
      g.fillRect(cx - rad, cy - rad, 2 * rad, 2 * rad);
    }
  }
}
/** Wavy streaks along u (periodic across the tile): the grain of oak or of hair. */
function streaksOn(g, W, Hh, r, n, dark, light, wMax, aMax) {
  for (let i = 0; i < n; i++) {
    const y0 = r() * Hh, n1 = 1 + Math.floor(r() * 3), a1 = 2 + r() * 10, p1 = r() * 6.28;
    const isDark = r() < 0.6, alpha = 0.03 + r() * aMax;
    g.strokeStyle = isDark ? `rgba(${dark},${alpha})` : `rgba(${light},${alpha})`;
    g.lineWidth = 0.6 + Math.pow(r(), 2) * wMax;
    for (const dy of [-Hh, 0, Hh]) {
      g.beginPath();
      for (let x = 0; x <= W; x += 16) {
        const y = y0 + dy + a1 * Math.sin((x / W) * n1 * 6.2832 + p1);
        if (x === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
  }
}
/** The parquet's oak figure, grey around 128 (the shader colours it). */
function oakGrainTex(seed) {
  const r = rng(seed);
  return canvasTex(2048, 1024, (g, W, Hh) => {
    g.fillStyle = "rgb(128,128,128)";
    g.fillRect(0, 0, W, Hh);
    blots(g, W, Hh, r, 90, [60, 260], [0.05, 0.12], "170,170,170", "92,92,92");
    streaksOn(g, W, Hh, r, 1100, "48,48,48", "215,215,215", 3.4, 0.16);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = `rgba(40,40,40,${0.06 + r() * 0.12})`;
      g.fillRect(r() * W, r() * Hh, 2 + r() * 5, 1);
    }
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = `rgba(230,230,230,${0.05 + r() * 0.1})`;
      g.fillRect(r() * W, r() * Hh, 6 + r() * 22, 1 + r() * 1.5);
    }
  }, false);
}
/** The furniture's oak, in colour: honey, its figure along u. */
function oakTex(seed) {
  const r = rng(seed);
  return canvasTex(1024, 512, (g, W, Hh) => {
    g.fillStyle = "rgb(150,104,64)";
    g.fillRect(0, 0, W, Hh);
    blots(g, W, Hh, r, 50, [40, 160], [0.05, 0.12], "186,140,92", "104,68,38");
    streaksOn(g, W, Hh, r, 520, "70,44,24", "200,160,112", 2.6, 0.2);
    for (let i = 0; i < 4000; i++) {
      g.fillStyle = `rgba(60,38,20,${0.06 + r() * 0.12})`;
      g.fillRect(r() * W, r() * Hh, 2 + r() * 4, 1);
    }
  });
}
/** The linen paint's colour: the roller's soft blots. */
function paintTex(seed) {
  const r = rng(seed);
  return canvasTex(1024, 1024, (g, W, Hh) => {
    g.fillStyle = "rgb(170,176,186)"; // passe 6: a cool grey (was a warm linen 214,201,180: « tout est brun-beige »)
    g.fillRect(0, 0, W, Hh);
    blots(g, W, Hh, r, 420, [30, 150], [0.02, 0.05], "196,202,212", "128,134,146");
  });
}
/** The paint's relief (grey): the roller's stipple — what the raking lamp reads. */
function stippleTex(seed) {
  const r = rng(seed);
  return canvasTex(1024, 1024, (g, W, Hh) => {
    g.fillStyle = "rgb(128,128,128)";
    g.fillRect(0, 0, W, Hh);
    blots(g, W, Hh, r, 260, [8, 40], [0.05, 0.12], "190,190,190", "70,70,70");
    for (let i = 0; i < 60000; i++) {
      const v = r() < 0.5 ? 70 : 200;
      g.fillStyle = `rgba(${v},${v},${v},${0.08 + r() * 0.12})`;
      const d = 1 + r() * 2.5;
      g.fillRect(r() * W, r() * Hh, d, d);
    }
  }, false);
}
/** A soft weave (bed linen, the headboard's fabric): white around 200, multiplied by the material's colour. `channels`: the
 *  headboard's vertical stitched channels. */
function weaveTex(seed, { pitch = 4, channels = 0 } = {}) {
  const r = rng(seed);
  return canvasTex(512, 512, (g, W, Hh) => {
    g.fillStyle = "rgb(205,205,205)";
    g.fillRect(0, 0, W, Hh);
    for (let y = 0; y < Hh; y += pitch) {
      g.fillStyle = `rgba(120,120,120,${0.1 + r() * 0.08})`;
      g.fillRect(0, y, W, 1.4);
    }
    for (let x = 0; x < W; x += pitch) {
      g.fillStyle = `rgba(245,245,245,${0.05 + r() * 0.07})`;
      g.fillRect(x, 0, 1.2, Hh);
    }
    blots(g, W, Hh, r, 60, [20, 90], [0.03, 0.07], "235,235,235", "120,120,120");
    for (let i = 0; i < channels; i++) {
      const x = (i + 0.5) * (W / channels);
      const gr = g.createLinearGradient(x - 26, 0, x + 26, 0);
      gr.addColorStop(0, "rgba(0,0,0,0)");
      gr.addColorStop(0.42, "rgba(40,40,40,0.18)");
      gr.addColorStop(0.5, "rgba(20,20,20,0.55)");
      gr.addColorStop(0.58, "rgba(40,40,40,0.18)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.fillRect(x - 26, 0, 52, Hh);
    }
  });
}
/** Hair: strands along u, near-black brown with a few warm lights (pass 3: far darker than the skin, never the same brown). */
function hairTex(seed) {
  const r = rng(seed);
  return canvasTex(512, 512, (g, W, Hh) => {
    g.fillStyle = "rgb(30,21,16)";
    g.fillRect(0, 0, W, Hh);
    streaksOn(g, W, Hh, r, 1100, "8,5,4", "112,76,52", 1.8, 0.4);
  });
}

/** SKIN (pass 3, « mains et bras peints, jamais de mannequin »): a rosy peach, mottled (redder blotches, the roughness broken
 *  so the highlight is never a plastic sheet), a warm scatter that reddens the lit skin toward its silhouette (light through
 *  the edges of the fingers), and the creases drawn in object space: the palm's lines (SK_PALM, palmGeo's frame) and the
 *  joints' folds (SK_FINGER, a phalanx's frame: its joint at z 0, its back +y). One uniform for all of them: x the edge
 *  scatter, y the lamp-through glow on the silhouette (follows the lamp), z the overall warm scatter. */
const SKIN_U = { value: new THREE.Vector3(0.3, 0.05, 0.0) }; // pass 4: x 0.55 → 0.3 (the red scatter saturated the hand orange)
const SKIN_COL = 0xc9a89e; // pass 2 was 0xa98a80: under the warm lamp it went plastic brown
function skinMat(color, kind = "") {
  const m = new THREE.MeshPhysicalMaterial({
    color, roughness: 0.46, metalness: 0, sheen: 0.2, sheenRoughness: 0.55, sheenColor: new THREE.Color(0xf0c8bc), envMapIntensity: 0.4,
  });
  if (kind) m.defines = { [kind]: "" };
  m.userData.finish = false;
  m.customProgramCacheKey = () => "skin077" + kind;
  m.onBeforeCompile = (s) => {
    s.uniforms.uSkin = SKIN_U;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vSkW; varying vec3 vSkO;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n  vSkO = transformed; vSkW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
uniform vec3 uSkin; varying vec3 vSkW; varying vec3 vSkO;
float skHash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float skNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(skHash(i), skHash(i + vec3(1.0, 0.0, 0.0)), f.x), mix(skHash(i + vec3(0.0, 1.0, 0.0)), skHash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(skHash(i + vec3(0.0, 0.0, 1.0)), skHash(i + vec3(1.0, 0.0, 1.0)), f.x), mix(skHash(i + vec3(0.0, 1.0, 1.0)), skHash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}
float skLine(float d, float w) { float a = max(w, fwidth(d) * 1.5); return exp(-(d * d) / (a * a)) * (w / a); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
  float skN = skNoise(vSkW * 0.9) * 0.6 + skNoise(vSkW * 2.9) * 0.4;
  diffuseColor.rgb *= (0.93 + 0.12 * skN) * mix(vec3(1.0), vec3(1.06, 0.88, 0.88), smoothstep(0.5, 0.85, skN));
  float skC = 0.0;
#ifdef SK_PALM
  if (vSkO.y < -0.15) {
    float x = vSkO.x, z = vSkO.z;
    float heart = skLine(z - (6.9 + 0.17 * (x + 4.1)), 0.12) * smoothstep(2.4, 1.6, x);
    float head = skLine(z - (4.1 + 0.31 * (x + 2.4)), 0.11) * smoothstep(-2.9, -2.2, x) * smoothstep(4.0, 3.4, x);
    float life = skLine(length(vec2(x, z) - vec2(4.2, 2.4)) - 3.9, 0.12) * smoothstep(4.1, 3.5, x) * smoothstep(6.6, 6.0, z) * smoothstep(0.2, 0.7, z);
    float wrist = skLine(z - 0.45, 0.07) * 0.8;
    skC = max(max(heart, head), max(life, wrist)) * smoothstep(-0.15, -0.6, vSkO.y);
  }
#endif
#ifdef SK_FINGER
  {
    float side = vSkO.y / max(0.05, length(vSkO.xy)), z = vSkO.z;
    float flex = skLine(z - 0.1, 0.07) + 0.75 * skLine(z - 0.32, 0.06);
    float knuck = (skLine(z + 0.1, 0.035) + skLine(z - 0.08, 0.035) + 0.7 * skLine(z - 0.25, 0.035)) * (0.55 + 0.45 * sin(vSkO.x * 5.0 + 1.0));
    skC = smoothstep(-0.25, -0.75, side) * flex + smoothstep(0.25, 0.75, side) * knuck * 0.6;
  }
#endif
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.5, 0.37, 0.35), clamp(skC, 0.0, 1.0) * 0.88);`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
  roughnessFactor = clamp(roughnessFactor + (skN - 0.5) * 0.24 + skC * 0.2, 0.05, 1.0);`)
      .replace("#include <transmission_fragment>", `#include <transmission_fragment>
  {
    float skV = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), skF = (1.0 - skV) * (1.0 - skV);
    vec3 skS = vec3(1.0, 0.34, 0.2);
    totalDiffuse += totalDiffuse * skS * (uSkin.x * skF + uSkin.z);
    totalDiffuse += diffuseColor.rgb * skS * uSkin.y * skF * skF;
  }`);
  };
  return m;
}
/** The phone's standby screen (landscape: it reads from the room), three panels stacked: 98, 99, 100 %. */
const SCREEN_VALUES = [98, 99, 100];
function screenAtlas() {
  return canvasTex(1024, 1536, (g, W) => {
    SCREEN_VALUES.forEach((v, i) => {
      const y0 = i * 512;
      g.fillStyle = "rgb(8,9,11)";
      g.fillRect(0, y0, W, 512);
      // the battery: an ink outline, its fill veille (the charge is what changes state), the bolt
      const bx = 96, by = y0 + 196, bw = 210, bh = 120;
      g.strokeStyle = "rgb(233,228,216)";
      g.lineWidth = 12;
      g.beginPath();
      g.roundRect(bx, by, bw, bh, 26);
      g.stroke();
      g.fillStyle = "rgb(233,228,216)";
      g.beginPath();
      g.roundRect(bx + bw + 8, by + 38, 16, 44, 6);
      g.fill();
      g.fillStyle = "rgb(92,255,176)";
      g.beginPath();
      g.roundRect(bx + 16, by + 16, (bw - 32) * (v / 100), bh - 32, 12);
      g.fill();
      g.fillStyle = "rgb(8,9,11)";
      g.beginPath();
      const cx = bx + bw / 2, cy = by + bh / 2;
      g.moveTo(cx + 12, cy - 46);
      g.lineTo(cx - 26, cy + 8);
      g.lineTo(cx - 2, cy + 8);
      g.lineTo(cx - 12, cy + 46);
      g.lineTo(cx + 26, cy - 8);
      g.lineTo(cx + 2, cy - 8);
      g.closePath();
      g.fill();
      // the percentage, big
      g.fillStyle = "rgb(233,228,216)";
      g.font = "600 300px 'Barlow Condensed', 'Arial Narrow', 'Roboto Condensed', sans-serif";
      g.textBaseline = "middle";
      g.textAlign = "left";
      g.fillText(`${v}`, 372, y0 + 262);
      const tw = g.measureText(`${v}`).width;
      g.font = "500 150px 'Barlow Condensed', 'Arial Narrow', sans-serif";
      g.fillText("%", 372 + tw + 24, y0 + 290);
    });
  });
}

/** The bedroom as an HDR panorama (equirectangular, half floats, linear): the warm dark, the lamp a hot spot and its pool on the
 *  wall, the shutter's slits on the left wall, the ceiling darker. */
function chambreEnv() {
  const Wd = 256, Hh = 128, data = new Uint16Array(Wd * Hh * 4);
  const C = new THREE.Vector3(40, 50, 150);
  const d = new THREE.Vector3();
  const lampD = new THREE.Vector3(...BULB).sub(C).normalize();
  const poolD = new THREE.Vector3(30, 110, 0).sub(C).normalize();
  const h = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < Hh; j++) for (let i = 0; i < Wd; i++) {
    const phi = ((i + 0.5) / Wd - 0.5) * 2 * Math.PI, lat = ((j + 0.5) / Hh - 0.5) * Math.PI;
    d.set(Math.cos(phi) * Math.cos(lat), Math.sin(lat), Math.sin(phi) * Math.cos(lat));
    let r = 0.012, g = 0.015, b = 0.02; // passe 6: the dark is cool (was 0.022, 0.016, 0.011)
    if (d.y > 0.55) { r *= 0.45; g *= 0.45; b *= 0.45; }
    else if (d.y < -0.2) { r = 0.014; g = 0.015; b = 0.018; }
    if (d.z > 0.6) { r *= 0.5; g *= 0.5; b *= 0.5; }
    const la = Math.max(0, d.dot(lampD)), po = Math.max(0, d.dot(poolD));
    const s3 = Math.pow(la, 260) * 2.6 + Math.pow(la, 14) * 0.1, s1 = Math.pow(po, 10) * 0.09;
    r += s3 + s1; g += s3 * 0.76 + s1 * 0.7; b += s3 * 0.48 + s1 * 0.45;
    if (d.x < -0.2) {
      const t = (W0 - C.x) / d.x, y = C.y + d.y * t, z = C.z + d.z * t, e = 2;
      const m = smooth(-e, e, y - WY0) * smooth(-e, e, WY1 - y) * smooth(-e, e, z - WZ0) * smooth(-e, e, WZ1 - z);
      const f = (((y - WY0) / SLAT.pitch) % 1 + 1) % 1;
      const slit = f < SLAT.gap / SLAT.pitch || y < WY0 + SLAT.bottomGap ? 1 : 0.04;
      r += m * slit * 0.62; g += m * slit * 0.74; b += m * slit * 0.95; // passe 6: the street is cold
    }
    const o = (j * Wd + i) * 4;
    data[o] = h(r);
    data[o + 1] = h(g);
    data[o + 2] = h(b);
    data[o + 3] = h(1);
  }
  const t = new THREE.DataTexture(data, Wd, Hh, THREE.RGBAFormat, THREE.HalfFloatType);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.colorSpace = THREE.LinearSRGBColorSpace;
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/* ─────────────────────────────────────────── the room's materials (075's idiom): key turned down, top darkened */

const SHARED = { uDim: { value: 1 } };
const LIGHTS = THREE.ShaderChunk.lights_fragment_begin.replace(
  "getDirectionalLightInfo( directionalLight, directLight );",
  "getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color *= uKey;",
);
const WORLD_POS = "#include <begin_vertex>\n  vSdW = (modelMatrix * vec4(transformed, 1.0)).xyz;";
/* pass 4 (17/12, « on ne distingue rien, tout baigne dans du beige »): the night. Every material of the room but the hero takes
   the studio's directional lights (key, rim, fill) cut to `k` — the room is lit by its lamp and the street, never by the studio;
   the white charger (chargeur.js, full key) is the brightest thing in the frame. `rim`: a lit edge from a point light behind the
   thing (the lamp, the lit wall above the bed) — the contre-jour that cuts a hand, a profile, hair out of the dark. */
const LIGHTS_K = THREE.ShaderChunk.lights_fragment_begin.replace(
  "getDirectionalLightInfo( directionalLight, directLight );",
  "getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color *= uKeyK;",
).replace("getPointLightInfo( pointLight, geometryPosition, directLight );", "getPointLightInfo( pointLight, geometryPosition, directLight );\n\t\tdirectLight.color *= uKeyP;")
  .replace("getSpotLightInfo( spotLight, geometryPosition, directLight );", "getSpotLightInfo( spotLight, geometryPosition, directLight );\n\t\tdirectLight.color *= uKeyP;");
const RIM_LAMP = { pos: { value: new THREE.Vector3() }, col: { value: new THREE.Vector4(0, 0, 0, 2.5) } };
const RIM_BED = { pos: { value: new THREE.Vector3() }, col: { value: new THREE.Vector4(0, 0, 0, 3.2) } };
function keyed(m, k, rim = null, kp = 1) {
  const prev = m.onBeforeCompile;
  const tag = prev === THREE.Material.prototype.onBeforeCompile ? "plain" : m.customProgramCacheKey();
  m.userData.keyK = { value: k };
  m.userData.keyP = { value: kp };
  m.onBeforeCompile = (s, r) => {
    if (prev !== THREE.Material.prototype.onBeforeCompile) prev.call(m, s, r);
    s.uniforms.uKeyK = m.userData.keyK;
    s.uniforms.uKeyP = m.userData.keyP;
    let f = "uniform float uKeyK, uKeyP;\n" + s.fragmentShader.replace("#include <lights_fragment_begin>", LIGHTS_K);
    if (rim) {
      s.uniforms.uRimPos = rim.pos;
      s.uniforms.uRimCol = rim.col;
      f = "uniform vec3 uRimPos; uniform vec4 uRimCol;\n" + f.replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
  {
    vec3 rV = normalize(vViewPosition);
    vec3 rL = normalize((viewMatrix * vec4(uRimPos, 1.0)).xyz + vViewPosition);
    float rF = pow(1.0 - clamp(dot(normal, rV), 0.0, 1.0), uRimCol.w);
    float rD = smoothstep(-0.1, 0.6, dot(normal, rL)) * smoothstep(0.35, -0.35, dot(rL, rV));
    reflectedLight.directDiffuse += uRimCol.rgb * rF * rD * (0.35 + 0.65 * diffuseColor.rgb);
  }`);
    }
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => tag + "-keyed" + (rim ? (rim === RIM_LAMP ? "-rimL" : "-rimB") : "");
  return m;
}
const HOLE_R = SOCKET75.box.r;
/**
 * A lit surface of the room (paint, skirting, linen, oak). `key`: how much of the studio's directional lights it takes (the lamp
 * and the street lamp always at full) · `top` [y0, y1, k]: darkened toward k between y0 and y1 · `holes`: the back wall, pierced
 * round the socket's two posts (the flush boxes of 075's prise show through, never the plaster).
 */
function roomMat(map, o = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color: o.color ?? 0xffffff, map, roughness: o.rough ?? 0.92, metalness: 0, envMapIntensity: o.env ?? 0.6,
    bumpMap: o.bump ?? null, bumpScale: o.bumpScale ?? 1, side: o.double ? THREE.DoubleSide : THREE.FrontSide,
  });
  const u = { uKey: { value: o.key ?? 0.3 }, uTop: { value: new THREE.Vector3(...(o.top ?? [1e4, 2e4, 1])) } };
  const holes = !!o.holes;
  mat.userData.u = u;
  mat.userData.finish = false;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, SHARED);
    s.vertexShader = "varying vec3 vSdW;\n" + s.vertexShader.replace("#include <begin_vertex>", WORLD_POS);
    s.fragmentShader =
      (holes ? "#define SD_HOLES\n" : "") +
      "uniform float uDim, uKey; uniform vec3 uTop; varying vec3 vSdW;\n" +
      s.fragmentShader
        .replace(
          "#include <clipping_planes_fragment>",
          `#include <clipping_planes_fragment>
  #ifdef SD_HOLES
    if (length(vSdW.xy - vec2(${SOCKET75.a[0].toFixed(2)}, ${SOCKET75.a[1].toFixed(2)})) < ${HOLE_R.toFixed(3)} || length(vSdW.xy - vec2(${SOCKET75.b[0].toFixed(2)}, ${SOCKET75.b[1].toFixed(2)})) < ${HOLE_R.toFixed(3)}) discard;
  #endif`,
        )
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
  diffuseColor.rgb *= mix(1.0, uTop.z, smoothstep(uTop.x, uTop.y, vSdW.y)) * uDim;`,
        )
        .replace("#include <lights_fragment_begin>", LIGHTS);
  };
  mat.customProgramCacheKey = () => "sd077-room" + (holes ? "-holes" : "") + (o.bump ? "-bump" : "") + (map ? "-map" : "");
  return mat;
}
/** THE PARQUET, drawn in the shader (075): oak boards 14 wide along x, staggered rows, each board its tone and its band of the
 *  figure, hair-wide joints (`fwidth`), a satin varnish. Sharp at 15 cm from the lens. */
function parquetMat(grain) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0, envMapIntensity: 0.8 });
  const u = { uKey: { value: 0.13 }, uGrain: { value: grain }, uFade: { value: new THREE.Vector3(ZF + 20, FAR, 1) } };
  mat.userData.finish = false;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, SHARED);
    s.vertexShader = "varying vec3 vSdW;\n" + s.vertexShader.replace("#include <begin_vertex>", WORLD_POS);
    s.fragmentShader =
      `uniform float uDim, uKey; uniform vec3 uFade; uniform sampler2D uGrain; varying vec3 vSdW;
float sdH(float n) { return fract(sin(n * 91.3458) * 47453.5453); }
float sdJoint = 0.0, sdBoard = 0.5;
` +
      s.fragmentShader
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
  {
    const float B = ${FLOOR.board.toFixed(1)};
    float row = floor(vSdW.z / B);
    float rl = 95.0 + 85.0 * sdH(row + 3.7);
    float ux = vSdW.x + sdH(row + 11.1) * rl;
    float col = floor(ux / rl);
    float h1 = sdH(row * 17.0 + col * 3.1 + 0.5), h2 = sdH(row * 5.3 + col * 13.7 + 1.7), h3 = sdH(row * 7.9 + col * 2.3 + 4.1);
    float fz = fract(vSdW.z / B), fx = fract(ux / rl);
    vec2 gu = vec2(ux / 150.0 + h1 * 7.0, (0.04 + 0.92 * fz + floor(h2 * 4.0)) * 0.25);
    float gr = texture2D(uGrain, gu).r;
    vec3 oak = vec3(0.30, 0.255, 0.215) * // passe 6: a smoked oak, grey-brown (was 0.50, 0.275, 0.11: orange)
      (0.8 + 0.34 * h1) * vec3(1.0, 0.97 + 0.06 * h3, 0.9 + 0.16 * h3);
    oak *= mix(0.7, 1.25, gr);
    float e = min(min(fz, 1.0 - fz) * B, min(fx, 1.0 - fx) * rl);
    float fw = max(fwidth(e), 1e-4);
    float j = (1.0 - smoothstep(0.04, 0.04 + 1.5 * fw, e)) * clamp(0.1 / fw, 0.3, 1.0);
    float bev = 1.0 - smoothstep(0.0, 0.3, e);
    oak *= (1.0 - 0.62 * j) * (1.0 - 0.1 * bev);
    sdJoint = j; sdBoard = h3;
    diffuseColor.rgb = oak * uDim * (1.0 - smoothstep(uFade.x, uFade.y, uFade.z * vSdW.z));
  }`,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          "#include <roughnessmap_fragment>\n  roughnessFactor = clamp(roughnessFactor + (sdBoard - 0.5) * 0.14 + sdJoint * 0.45, 0.05, 1.0);",
        )
        .replace("#include <lights_fragment_begin>", LIGHTS);
  };
  mat.customProgramCacheKey = () => "sd077-parquet";
  return mat;
}

/* ─────────────────────────────────────────── geometry helpers (UVs from world centimetres) */

function worldUV(geo, sx, sy = sx) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let a, b;
    if (ay >= ax && ay >= az) [a, b] = [p.getX(i), p.getZ(i)];
    else if (ax >= az) [a, b] = [p.getZ(i), p.getY(i)];
    else [a, b] = [p.getX(i), p.getY(i)];
    uv[i * 2] = a / sx;
    uv[i * 2 + 1] = b / sy;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geo;
}
const planeXY = (x0, x1, y0, y1, z, face = 1) => {
  const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, Math.max(1, Math.round((x1 - x0) / 40)), Math.max(1, Math.round((y1 - y0) / 40)));
  if (face < 0) g.rotateY(Math.PI);
  return g.translate((x0 + x1) / 2, (y0 + y1) / 2, z);
};
const planeZY = (z0, z1, y0, y1, x, face = 1) => {
  const g = new THREE.PlaneGeometry(z1 - z0, y1 - y0);
  g.rotateY(face > 0 ? Math.PI / 2 : -Math.PI / 2);
  return g.translate(x, (y0 + y1) / 2, (z0 + z1) / 2);
};
const planeXZ = (x0, x1, z0, z1, y, face = 1) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
  g.rotateX(face > 0 ? -Math.PI / 2 : Math.PI / 2);
  return g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
};
const mesh = (geo, mat, { cast = false, receive = true } = {}) => {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
};
const boxAt = ([x0, y0, z0], [x1, y1, z1], r = 0.3) => box(x1 - x0, y1 - y0, z1 - z0, r).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
const softBox = ([x0, y0, z0], [x1, y1, z1], r, seg = 5) => new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, seg, r).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
/** Smooth normals across a geometry's seams. */
function smoothed(g) {
  g.deleteAttribute("uv");
  g.deleteAttribute("normal");
  const m = mergeVertices(g, 1e-4);
  m.computeVertexNormals();
  return m;
}
/** A grid surface from a function (u, v) → [x, y, z] (both in 0…1), with UVs in world centimetres / `uvs`. */
function gridGeo(nu, nv, f, uvs = 40) {
  const pos = new Float32Array((nu + 1) * (nv + 1) * 3), uv = new Float32Array((nu + 1) * (nv + 1) * 2), idx = [];
  const p = [0, 0, 0];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const k = j * (nu + 1) + i;
    f(i / nu, j / nv, p);
    pos.set(p, k * 3);
    uv[k * 2] = p[0] / uvs + p[1] / (uvs * 3);
    uv[k * 2 + 1] = p[2] / uvs + p[1] / (uvs * 3);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** A tapered limb along +y (radius r0 at the bottom, r1 at the top), round ends. */
function taper(r0, r1, len, seg = 24) {
  const pts = [];
  for (let i = 0; i <= 8; i++) { const a = (-90 + i * 11.25) * Math.PI / 180; pts.push([Math.max(0.001, r0 * Math.cos(a)), -len / 2 + r0 * Math.sin(a)]); }
  for (let i = 0; i <= 8; i++) { const a = (i * 11.25) * Math.PI / 180; pts.push([Math.max(0.001, r1 * Math.cos(a)), len / 2 + r1 * Math.sin(a)]); }
  return lathe(pts, seg);
}

/* ─────────────────────────────────────────── THE BED and THE SLEEPER */

const MAT_TOP = BED.mattress;
const DUVET_Z0 = 42; // the duvet's folded top edge (over the sleeper's shoulder)
// the sleeper's body under the duvet, on the side, facing −x: [x, z, rise above the mattress, half-width]
const BODY = [[92, 50, 19, 13], [98, 80, 16, 15], [101, 112, 21, 17], [86, 148, 13, 13], [96, 188, 9, 10]];
function bodyRise(x, z) {
  let best = 0;
  for (let i = 0; i < BODY.length - 1; i++) {
    const [ax, az, ar, aw] = BODY[i], [bx, bz, br, bw] = BODY[i + 1];
    const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
    const t = clamp01(((x - ax) * dx + (z - az) * dz) / L2);
    const px = ax + dx * t, pz = az + dz * t, dist = Math.hypot(x - px, z - pz);
    const rise = mix(ar, br, t), w = mix(aw, bw, t);
    const k = dist < w ? Math.sqrt(1 - (dist / w) * (dist / w)) : 0;
    const soft = Math.exp(-((dist / (w * 1.5)) ** 2)) * 0.35;
    best = Math.max(best, rise * Math.max(k * 0.92, soft));
  }
  return best;
}
function duvetHeight(x, z) {
  return MAT_TOP + 4 + bodyRise(x, z) + 0.9 * Math.sin(x * 0.07 + z * 0.03) + 0.6 * Math.sin(z * 0.11 - x * 0.05 + 1.3);
}
/** The duvet: a surface that lies on the body, then rounds over the bed's edges and hangs (the drape has its folds). */
function duvetGeo() {
  const x0 = BED.x[0] - 1, x1 = BED.x[1] + 1, z0 = DUVET_Z0, z1 = BED.z[1] + 1, D = 22, R = 4;
  const sW = x1 - x0, tL = z1 - z0;
  return gridGeo(110, 110, (u, v, p) => {
    const s = -D + u * (sW + 2 * D), t = v * (tL + D);
    const xi = x0 + Math.min(sW, Math.max(0, s)), zi = z0 + Math.min(tL, t);
    const ox = s < 0 ? -s : s > sW ? s - sW : 0, oz = t > tL ? t - tL : 0, a = Math.hypot(ox, oz);
    let out = 0, down = 0;
    if (a > 0) {
      if (a < (R * Math.PI) / 2) { const ph = a / R; out = R * Math.sin(ph); down = R * (1 - Math.cos(ph)); }
      else { out = R + 0.06 * (a - (R * Math.PI) / 2); down = R + (a - (R * Math.PI) / 2); }
      const along = ox > oz ? zi : xi;
      out += smooth(4, 16, a) * (1.4 * Math.sin(along * 0.16 + 0.7) + 0.7 * Math.sin(along * 0.37));
    }
    const h = duvetHeight(xi, zi);
    p[0] = xi + (a > 0 ? (s < 0 ? -1 : s > sW ? 1 : 0) * out * (ox / a) : 0);
    p[2] = zi + (a > 0 ? out * (oz / a) : 0);
    p[1] = h - down;
  }, 36);
}
/** The duvet's folded top edge: a soft roll along its first row. */
function duvetEdge() {
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const x = BED.x[0] - 1 + (i / 40) * (BED.x[1] - BED.x[0] + 2);
    pts.push(new THREE.Vector3(x, duvetHeight(x, DUVET_Z0) - 0.6, DUVET_Z0 + 1.2));
  }
  const ends = (x, s) => [new THREE.Vector3(x + s * 3.5, MAT_TOP + 1.5, DUVET_Z0 + 1.2), new THREE.Vector3(x + s * 4.2, MAT_TOP - 12, DUVET_Z0 + 1.4)];
  const l = ends(pts[0].x, -1), r = ends(pts[pts.length - 1].x, 1);
  const curve = new THREE.CatmullRomCurve3([l[1], l[0], ...pts, r[0], r[1]]);
  return new THREE.TubeGeometry(curve, 160, 2.6, 12, false);
}
/** A pillow: a soft box puffed in the middle, pressed down under the head (`press`: [x, z, depth, radius]). */
function pillowGeo(x0, x1, z0, z1, y0, hgt, press) {
  const g = new RoundedBoxGeometry(x1 - x0, hgt, z1 - z0, 6, Math.min(5.5, hgt / 2.05));
  const p = g.attributes.position, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const ex = 1 - (x / hx) ** 2, ez = 1 - (z / hz) ** 2, puff = Math.max(0, ex) * Math.max(0, ez);
    let ny = y * (0.62 + 0.55 * puff);
    let nx = x, nz = z;
    if (press && y > 0) {
      const wx = x + (x0 + x1) / 2, wz = z + (z0 + z1) / 2, d = Math.hypot(wx - press[0], wz - press[1]);
      ny -= press[2] * Math.exp(-((d / press[3]) ** 2)) * (y / (hgt / 2));
    }
    nx *= 1 + 0.03 * Math.max(0, -y / hgt);
    nz *= 1 + 0.03 * Math.max(0, -y / hgt);
    p.setXYZ(i, nx, ny, nz);
  }
  g.computeVertexNormals();
  return g.translate((x0 + x1) / 2, y0 + hgt * 0.5, (z0 + z1) / 2);
}

function buildBed(M) {
  const g = new THREE.Group();
  const X0 = BED.x[0], X1 = BED.x[1], Z1 = BED.z[1], HB = BED.headboard;
  // the base: an oak plinth, set back, on hidden feet
  g.add(mesh(worldUV(boxAt([X0 + 4, 3, HB.t + 2], [X1 - 4, BED.frame, Z1 - 4], 0.8), 60, 30), M.oakBed, { cast: true }));
  // the mattress and its fitted sheet
  g.add(mesh(worldUV(softBox([X0, BED.frame, HB.t], [X1, MAT_TOP, Z1], 4.5), 40), M.sheet, { cast: true }));
  // the upholstered headboard: stitched vertical channels, its top rounded
  g.add(mesh(worldUV(softBox([X0 - 2, 18, 0], [X1 + 2, HB.h, HB.t], 3), 96, 96), M.headboard, { cast: true }));
  // the pillows: the sleeper's, pressed under the head; the other one, empty, on the far half
  const pz = BED.pillow.z;
  g.add(mesh(worldUV(pillowGeo(BED.pillow.x[0], BED.pillow.x[1], pz[0], pz[1], MAT_TOP - 1, 15, [SLEEPER.head[0] + 1, SLEEPER.head[2] + 1, 5.5, 13]), 30), M.pillow, { cast: true }));
  g.add(mesh(worldUV(pillowGeo(146, 216, pz[0] + 1, pz[1] - 1, MAT_TOP - 1, 15, null).rotateY(0.03), 30), M.pillow, { cast: true }));
  // THE BED SKIRT (pass 2): pale linen, soft box pleats, from under the mattress to the floor on the socket's side and the foot.
  // From the skirting it is the pale, lamp-lit band behind the charger that says « a bed », at the charger's own height.
  const SK = { y0: 0.6, y1: BED.frame + 1.5, out: 0.8 };
  const fold = (t) => 0.55 * Math.sin(t * 2 * Math.PI / 7.5) + 0.22 * Math.sin(t * 2 * Math.PI / 2.9 + 1.3);
  g.add(mesh(gridGeo(150, 6, (u, v, p) => {
    const z = HB.t + 0.5 + u * (Z1 - HB.t - 0.5), y = SK.y0 + v * (SK.y1 - SK.y0);
    p[0] = X0 - SK.out - (0.6 + fold(z)) * (0.55 + 0.45 * (1 - v)) - 0.7 * (1 - v) * (1 - v); p[1] = y; p[2] = z;
  }, 30), M.bedSkirt, { cast: true }));
  g.add(mesh(gridGeo(120, 6, (u, v, p) => {
    const x = X0 - SK.out + u * (X1 - X0 + 2 * SK.out), y = SK.y0 + v * (SK.y1 - SK.y0);
    p[0] = x; p[1] = y; p[2] = Z1 + SK.out + (0.6 + fold(x)) * (0.55 + 0.45 * (1 - v)) + 0.7 * (1 - v) * (1 - v);
  }, 30), M.bedSkirt, { cast: true }));
  // the duvet, its folded edge
  g.add(mesh(duvetGeo(), M.duvet, { cast: true }));
  g.add(mesh(worldUV(duvetEdge(), 30), M.duvet, { cast: true }));
  return g;
}

/** THE SLEEPER: the head on the pillow on its side, the face toward −x (the charger), the crown toward the headboard (−z); the
 *  hair, the ear, the nose, the neck going under the duvet, a shoulder of the t-shirt. Built in the pivot's frame (the shoulder). */
function buildSleeper(M) {
  const pivot = new THREE.Group();
  pivot.position.set(...SLEEPER.shoulder);
  const head = new THREE.Group();
  head.position.set(SLEEPER.head[0] - SLEEPER.shoulder[0], SLEEPER.head[1] - SLEEPER.shoulder[1] + 1.6, SLEEPER.head[2] - SLEEPER.shoulder[2]);
  // (retouche 15/12: at 270 px the pink profile read as a mask. The head rolls ≈ 117° on its crown-chin axis: the face goes into
  // the pillow and away from the room (+x, down), the back of the head and its dark hair face the charger and the lamp — she is
  // seen from behind, three quarters; lifted 1.6 so the rolled egg rests on the pillow instead of sinking into it)
  // pass 4 (17/12, « un œuf marron »): the face sunk into the pillow (rolled ≈ 106°), THE EAR toward the charger and the camera
  // (« tu tends l'oreille »): from the skirting one reads dark hair spread on the pillow, the ear shaped and lit at its rim, the
  // shoulder under the duvet — a sleeper in silhouette, never a lit face (a profile egg read as a mask, then as an egg)
  head.rotation.set(0, 0.1, 1.85);
  pivot.add(head);
  const add = (parent, geo, mat, cast = true) => { const m = mesh(geo, mat, { cast }); parent.add(m); return m; };
  // the skull and the face: an egg (lateral 7.4, front-back 9.6, crown-chin 10.8)
  const skull = add(head, new THREE.SphereGeometry(1, 48, 32), M.skinS);
  skull.scale.set(9.6, 7.4, 10.8);
  // the jaw and the cheek, narrower, toward the chin (+z) and the face (−x)
  const jaw = add(head, new THREE.SphereGeometry(1, 32, 24), M.skinS);
  jaw.scale.set(5.4, 5.6, 5.6);
  jaw.position.set(-4.0, -0.6, 5.0);
  // the nose, the brow: soft bumps on the face's front (−x)
  const nose = add(head, new THREE.SphereGeometry(1, 20, 14), M.skinS);
  nose.scale.set(2.1, 0.95, 2.0);
  nose.position.set(-9.4, 0.0, 2.3);
  nose.rotation.y = 0.35; // its tip lower than its root
  const browR = add(head, new THREE.SphereGeometry(1, 24, 14), M.skinS);
  browR.scale.set(1.5, 4.6, 1.5);
  browR.position.set(-8.7, 0, -2.4);
  const chin = add(head, new THREE.SphereGeometry(1, 24, 16), M.skinS);
  chin.scale.set(1.6, 2.7, 1.6);
  chin.position.set(-7.9, 0, 8.2);
  // the ear on the up side (+y), tucked behind the hair
  // pass 4: « tu tends l'oreille » — THE EAR, shaped: the helix's outline (taller than wide, the lobe narrower), a bevelled plate
  // flared off the skull, the concha a dark hollow in it; in contre-jour its rim glows (the skin's scatter)
  const earS = new THREE.Shape();
  const EO = [[-1.0, -2.6], [0.2, -3.3], [1.5, -3.0], [2.15, -1.8], [2.1, -0.1], [1.55, 1.5], [0.8, 2.6], [0.15, 3.3], [-0.6, 3.1], [-0.95, 2.1], [-0.95, 0.6], [-1.35, -0.8], [-1.5, -1.9]];
  earS.moveTo(...EO[0]);
  earS.splineThru(EO.slice(1).concat([EO[0]]).map(([a, b]) => new THREE.Vector2(a, b)));
  const earG = new THREE.ExtrudeGeometry(earS, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.3, bevelSegments: 3, curveSegments: 24 });
  earG.rotateX(Math.PI / 2); // the shape's plane → x (front-back) × z (crown-chin); its thickness along −y
  const ear = add(head, earG, M.skinS);
  ear.position.set(0.9, 8.0, 1.0);
  ear.rotation.set(0, 0.2, -0.22); // tilted back, flared off the head
  ear.scale.setScalar(0.9);
  // the helix: a rolled rim along the top, the back and down to the lobe (a C that catches the edge light — never a ring: a ring
  // with a dark centre read as an eye)
  const hx = new THREE.CatmullRomCurve3(EO.slice(0, 8).map(([a, b]) => new THREE.Vector3(a * 0.86, 0.35, b * 0.86)));
  const helix = add(ear, new THREE.TubeGeometry(hx, 40, 0.42, 10, false), M.skinS);
  void helix;
  // the hair: a cap over the crown and the back (+x, −z), longer strands spread on the pillow behind
  const hair = add(head, new THREE.SphereGeometry(1, 48, 32), M.hair);
  hair.scale.set(10.0, 7.7, 11.7);
  hair.position.set(3.0, 0.15, -0.5);
  for (const [x, z, sx, sz, ry] of [[6, -9, 5.5, 9, 0.5], [9, -4, 4.5, 10, -0.2], [3, -12, 6, 6, 1.1], [10.5, 3, 3.5, 8, -0.5]]) {
    const s = add(head, new THREE.SphereGeometry(1, 24, 12), M.hair);
    s.scale.set(sx, 1.4, sz);
    s.position.set(x, -6.2, z);
    s.rotation.y = ry;
  }
  // the long hair down the nape, over the neck (seen from the pillow, never a bare skin blob)
  for (const [x, y, z, sx, sy, sz, rx] of [[5.2, 0.4, 8.5, 5.6, 6.4, 9.5, -0.25], [7.5, -2.5, 12, 4.2, 4.6, 8, -0.4]]) {
    const n = add(head, new THREE.SphereGeometry(1, 32, 20), M.hair);
    n.scale.set(sx, sy, sz);
    n.position.set(x, y, z);
    n.rotation.x = rx;
  }
  // pass 3: the hair's mass over the crown and down to a hairline above the brows (z ≈ −4.8), wider than the skull at the
  // temples: the head is hair, then a face — never an egg of one brown
  const crown = add(head, new THREE.SphereGeometry(1, 48, 32), M.hair);
  crown.scale.set(9.9, 7.95, 6.6);
  crown.position.set(0.5, 0.1, -7.6);
  // locks combed back over the crown (bumps that catch the lamp: strands, not a helmet)
  for (let i = 0; i < 7; i++) {
    const yy = -5.4 + i * 1.8, zz = -7.6 - 6.6 * Math.sqrt(Math.max(0, 1 - (yy / 7.95) ** 2)) * 0.93;
    const s = add(head, new THREE.SphereGeometry(1, 24, 12), M.hair);
    s.scale.set(7.2 - Math.abs(yy) * 0.35, 0.95, 0.8);
    s.position.set(0.6 + (i % 2) * 0.8, yy, zz);
    s.rotation.set(0, 0.12 * (i % 3 - 1), 0);
  }
  // the face, toward −x: brows, closed lids, the lips (soft: a profile that reads, never a portrait)
  const sph = () => new THREE.SphereGeometry(1, 20, 12);
  for (const s of [-1, 1]) {
    const brow = add(head, sph(), M.hair, false);
    brow.scale.set(0.38, 1.6, 0.42);
    brow.position.set(-8.82, s * 2.6, -1.8);
    brow.rotation.set(0.15 * s, 0, -0.44 * s);
    const lid = add(head, sph(), M.lash, false);
    lid.scale.set(0.24, 1.2, 0.17);
    lid.position.set(-8.97, s * 2.5, 0.1);
    lid.rotation.set(0, 0, -0.44 * s);
  }
  const lipU = add(head, sph(), M.lip, false);
  lipU.scale.set(0.42, 1.6, 0.4);
  lipU.position.set(-9.28, -0.5, 4.75);
  const lipL = add(head, sph(), M.lip, false);
  lipL.scale.set(0.46, 1.4, 0.48);
  lipL.position.set(-9.22, -0.5, 5.55);
  // a lock across the forehead (the face stays soft: never detailed)
  const lock = add(head, new THREE.SphereGeometry(1, 24, 14), M.hair);
  lock.scale.set(2.6, 6.6, 4.6);
  lock.position.set(-7.4, 1.4, -3.6);
  lock.rotation.set(0.3, 0, 0.2);
  // the neck, from under the jaw to the shoulder (the pivot), and the t-shirt's shoulder going under the duvet
  const nk = taper(4.6, 5.2, 13).rotateX(Math.PI / 2).rotateY(0.35);
  add(pivot, nk.translate(-3.2, -1.5, -9.5), M.skinS);
  const sh = add(pivot, new THREE.SphereGeometry(1, 32, 20), M.shirt);
  sh.scale.set(9, 9.5, 8);
  sh.position.set(1, 2.5, 2);
  return { pivot, head, ear };
}

/* ─────────────────────────────────────────── THE HAND (jointed: it bends in update, nothing allocated) */

// 063's hand (station.js makeHand): the wrist at the origin, the fingers along +z, the palm toward −y, the thumb on +x (a right hand
// seen from its back). Here every phalanx hangs on its joint: `curl` folds them.
const HAND = { thick: 2.6, outline: [[-3.0, -0.3], [3.2, -0.3], [4.3, 5.6], [3.9, 8.5], [1.0, 9.0], [-1.2, 8.8], [-3.9, 7.8], [-4.1, 5.0]] };
const FINGERS = [
  { x: 2.9, z: 8.9, bones: [4.0, 2.5, 2.0], r: 0.78, fan: 3 }, // pass 4: slimmer (0.9 → 0.78), a finger is never a sausage
  { x: 0.95, z: 9.3, bones: [4.4, 2.8, 2.1], r: 0.8, fan: 1 },
  { x: -1.0, z: 9.0, bones: [4.1, 2.6, 2.0], r: 0.76, fan: -4 },
  { x: -2.85, z: 8.2, bones: [3.2, 2.0, 1.8], r: 0.66, fan: -7 },
];
const CURL = [0.42, 0.58, 0.42];
const sp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
/** The palm: a superellipsoid, narrower at the wrist, thicker at the heel, hollowed under (wrist at z 0, knuckles at z ≈ 9). */
function palmGeo() {
  const g = smoothed(new THREE.SphereGeometry(1, 48, 28));
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let X = sp(p.getX(i), 0.5) * 4.1, Y = sp(p.getY(i), 0.75) * 1.35;
    const Z = sp(p.getZ(i), 0.55) * 4.8, k = (Z + 4.8) / 9.6;
    X *= 0.8 + 0.2 * k;
    Y *= 1.15 - 0.3 * k;
    if (Y < 0) Y *= 1 - 0.3 * Math.exp(-((X / 2.2) ** 2 + ((Z - 0.6) / 2.6) ** 2));
    p.setXYZ(i, X + 0.1, Y, Z + 4.4);
  }
  g.computeVertexNormals();
  return g;
}
/** A phalanx along +z from its joint (radius r0) to the next (r1): round ends, so consecutive ones join without a seam. */
const phalanx = (r0, r1, L) => taper(r0, r1, L, 18).scale(1, 0.92, 1).rotateX(Math.PI / 2).translate(0, 0, L / 2);
const PALM_C = 4.6; // the palm's centre, from the wrist along +z
function buildHand(M) {
  const root = new THREE.Group(); // its origin: the palm's centre
  const hand = new THREE.Group();
  hand.position.z = -PALM_C;
  root.add(hand);
  const add = (parent, geo, mat) => { const m = mesh(geo, mat, { cast: true }); parent.add(m); return m; };
  add(hand, palmGeo(), M.skinPalm);
  // pass 3: the tendons fanning from the wrist to the knuckles, just proud of the back; the ulna's head on the wrist
  const UPV = new THREE.Vector3(0, 1, 0), ta = new THREE.Vector3(), tb0 = new THREE.Vector3();
  for (const f of FINGERS) {
    ta.set(f.x * 0.32, palmTop(f.x * 0.32, 1.6) - 0.16, 1.6);
    tb0.set(f.x * 0.95, palmTop(f.x * 0.95, f.z - 1.4) - 0.14, f.z - 1.4);
    const L = ta.distanceTo(tb0);
    const t = add(hand, taper(0.26, 0.22, L, 10).scale(1, 1, 0.55), M.skin);
    t.quaternion.setFromUnitVectors(UPV, tb0.clone().sub(ta).normalize());
    t.position.addVectors(ta, tb0).multiplyScalar(0.5);
  }
  const ulna = add(hand, new THREE.SphereGeometry(1, 16, 10), M.skin);
  ulna.scale.set(0.75, 0.6, 0.85);
  ulna.position.set(-2.35, 0.95, -0.7);
  const ball = add(hand, new THREE.SphereGeometry(1, 24, 16), M.skin); // the ball of the thumb, under the palm
  ball.scale.set(1.6, 0.95, 2.5);
  ball.position.set(2.3, -0.55, 3.2);
  for (const f of FINGERS) { // the knuckles on the back
    const k = add(hand, new THREE.SphereGeometry(1, 16, 10), M.skin);
    k.scale.set(f.r * 1.05, 0.7, f.r * 1.1);
    k.position.set(f.x, 0.75, f.z - 0.6);
  }
  const fingers = [];
  for (const f of FINGERS) {
    const base = new THREE.Group();
    base.position.set(f.x, 0.35, f.z - 0.3);
    base.rotation.y = (f.fan * Math.PI) / 180;
    hand.add(base);
    let parent = base;
    const joints = [];
    for (let i = 0; i < 3; i++) {
      const j = new THREE.Group();
      parent.add(j);
      joints.push(j);
      const r = f.r * (1 - 0.09 * i), L = f.bones[i];
      const r0 = f.r * [1, 0.9, 0.82][i], r1 = f.r * [0.9, 0.82, 0.7][i];
      add(j, phalanx(r0, r1, L), M.skinFinger);
      if (i > 0) { // pass 3: the joint's bulge (the silhouette of a finger is never a straight sausage)
        const kb = add(j, new THREE.SphereGeometry(1, 14, 10), M.skinFinger);
        kb.scale.set(r0 * 1.1, r0 * 1.02, r0 * 1.05);
        kb.position.set(0, r0 * 0.06, 0.05);
      }
      if (i === 2) { // the nail
        const n = add(j, new THREE.SphereGeometry(1, 16, 10), M.nail);
        n.scale.set(r1 * 0.95, 0.2, r1 * 1.5);
        n.position.set(0, r1 * 0.86, L * 0.66);
      }
      void r;
      const next = new THREE.Group();
      next.position.z = L;
      j.add(next);
      parent = next;
    }
    fingers.push(joints);
  }
  // the thumb: beside the palm, a little under it
  const tb = new THREE.Group();
  tb.position.set(3.4, -1.1, 3.0);
  tb.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0.62, -0.3, 0.72).normalize());
  hand.add(tb);
  const thumb = [];
  let parent = tb;
  for (const [L, r] of [[3.4, 1.06], [3.0, 0.92], [2.5, 0.82]]) {
    const j = new THREE.Group();
    parent.add(j);
    thumb.push(j);
    add(j, phalanx(r, r * 0.88, L), M.skinFinger);
    if (thumb.length === 3) {
      const n = add(j, new THREE.SphereGeometry(1, 16, 10), M.nail);
      n.scale.set(r * 0.78, 0.2, r * 1.25);
      n.position.set(-r * 0.2, r * 0.78, L * 0.62);
    }
    const next = new THREE.Group();
    next.position.z = L;
    j.add(next);
    parent = next;
  }
  // the forearm: from the wrist back along −z, widening toward the elbow (off-frame)
  const arm = new THREE.Group();
  hand.add(arm);
  add(arm, taper(2.75, 4.0, 42).scale(1, 0.78, 1).rotateX(-Math.PI / 2).translate(0, -0.1, -21.0), M.skin);
  // pass 3: the sleeve of a knit pyjama top, from 7.5 cm behind the wrist to off-frame: a ribbed cuff, folds bunched near it
  const prof = [[3.05, 0], [3.4, 0.25], [3.62, 0.9], [3.6, 2.2], [3.48, 2.6], [3.62, 3.1]];
  for (let y = 3.9; y <= 34; y += 0.8) prof.push([3.62 + 1.1 * (y - 3.1) / 31 + 0.17 * Math.sin(y * 0.85) * Math.exp(-(y - 3.1) / 14), y]);
  const sleeve = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 40).scale(1, 1, 0.8).rotateX(-Math.PI / 2).translate(0, -0.1, -7.5);
  add(arm, sleeve, M.knit);
  return { root, fingers, thumb, arm };
}
/** The top of the palm's back at (X, Z) in palmGeo's frame (inverts its superellipsoid): where the tendons lie. */
function palmTop(X, Z) {
  const pz = Math.min(1, Math.abs(Z - 4.4) / 4.8) ** (1 / 0.55), k = (Z - 4.4 + 4.8) / 9.6;
  const px = Math.min(1, Math.abs(X - 0.1) / (4.1 * (0.8 + 0.2 * k))) ** 2;
  const py = Math.sqrt(Math.max(0, 1 - px * px - pz * pz));
  return py ** 0.75 * 1.35 * (1.15 - 0.3 * k);
}
// the three gestures, relative to the charger's front face centre (chargerAt): [palm centre offset], finger direction, the back's
// direction, curl, the forearm's droop. 0 hovering a centimetre off (fingers half open) · 1 the back of the fingers on the shell's
// top · 2 the grip from above, the fingers folded over its −x flank
const GEST = [
  { at: [7.4, 4.9, 0.4], fd: [-1, -0.1, -0.12], back: [0, -1, -0.42], curl: 0.6, thumb: 0.25, droop: -0.55 },
  { at: [6.4, 3.35, -0.2], fd: [-1, -0.05, -0.12], back: [0, -1, -0.3], curl: 0.12, thumb: 0.1, droop: -0.62 },
  // pass 3: the palm set back toward the wall and its thumb edge lifted (the thumb on the top's back edge, not over the face),
  // so the front face and its port stay seen from the front
  { at: [3.0, 3.7, -1.5], fd: [-1, -0.08, -0.08], back: [0, 1, -0.5], curl: 1.45, thumb: 0.4, droop: 0.4 },
];
const IN_FROM = new THREE.Vector3(24, 24, 22); // where the hand comes from at reach 0 (off-frame, up and right)

/* ─────────────────────────────────────────── the bedside table, the lamp, the phone */

function buildTable(M) {
  const g = new THREE.Group();
  const [x0, x1] = TABLE.x, [z0, z1] = TABLE.z, top = TABLE.h, LEG = 3.2;
  const add = (geo, mat = M.oak) => { const m = mesh(worldUV(geo, 50, 25), mat, { cast: true }); g.add(m); return m; };
  add(boxAt([x0, top - 2.6, z0], [x1, top, z1], 0.5)); // the top, oak
  // the frame in black lacquer (pass 2): from the skirting it reads as thin dark lines, and the pale bed shows between them
  for (const [x, z] of [[x0, z0], [x1 - LEG, z0], [x0, z1 - LEG], [x1 - LEG, z1 - LEG]]) add(boxAt([x, 0, z], [x + LEG, top - 2.6, z + LEG], 0.4), M.lacquer);
  // AN OPEN NIGHTSTAND (pass 2): no drawer box — from the skirting, through its frame, the hook sees the pillow and the sleeper's
  // face. Aprons on three sides only (front, back, left): the +x side stays open, the sight line leaves under the top there.
  const AP = 3.6;
  add(boxAt([x0 + LEG, top - 2.6 - AP, z0 + 0.4], [x1 - LEG, top - 2.6, z0 + 1.8], 0.2), M.lacquer);
  add(boxAt([x0 + LEG, top - 2.6 - AP, z1 - 1.8], [x1 - LEG, top - 2.6, z1 - 0.4], 0.2), M.lacquer);
  add(boxAt([x0 + 0.4, top - 2.6 - AP, z0 + LEG], [x0 + 1.8, top - 2.6, z1 - LEG], 0.2), M.lacquer);
  // the open shelf below, between the legs
  const sh = TABLE.shelf;
  add(boxAt([x0 + LEG - 0.3, sh - 1.8, z0 + 1], [x1 - LEG + 0.3, sh, z1 - 1], 0.3), M.lacquer);
  // on the shelf, a bedroom's things: two books lying flat (cloth covers, cream page edges), the near one askew
  const books = [[[x0 + 7, sh, z0 + 5], [x0 + 29, sh + 2.6, z0 + 20], 0x4f5560, 0.04], [[x0 + 8, sh + 2.6, z0 + 6], [x0 + 27, sh + 4.6, z0 + 19.5], 0x7c5a47, -0.09]];
  for (const [[a0, b0, c0], [a1, b1, c1], col, rot] of books) {
    const cx = (a0 + a1) / 2, cz = (c0 + c1) / 2;
    const cover = mesh(box(a1 - a0, b1 - b0, c1 - c0, 0.25).rotateY(rot).translate(cx, (b0 + b1) / 2, cz), M.bookCover(col), { cast: true });
    const pages = mesh(box(a1 - a0 - 0.6, b1 - b0 - 0.5, c1 - c0 - 0.3, 0.1).rotateY(rot).translate(cx + 0.35, (b0 + b1) / 2, cz), M.pages);
    g.add(cover, pages);
  }
  return g;
}
function buildLamp(M) {
  const g = new THREE.Group();
  const [lx, ly, lz] = LAMP.at;
  // the foot: glazed ceramic, a soft belly
  g.add(mesh(lathe([[0, 0], [4.6, 0], [5.0, 0.6], [6.4, 4.5], [6.9, 8.5], [6.0, 12.5], [3.2, 16.5], [2.0, 18.0], [2.1, 19.0], [0, 19.0]], 72, { bevel: 0.3, round: 2 }).translate(lx, ly, lz), M.ceramic, { cast: true }));
  g.add(mesh(cyl(0.9, SHADE_BOT + 4 - (ly + 19), 0.1, 20).translate(lx, (ly + 19 + SHADE_BOT + 4) / 2, lz), M.brass, { cast: true }));
  g.add(mesh(cyl(1.5, 3.4, 0.2, 24).translate(lx, SHADE_BOT + 3.4, lz), M.brass, { cast: true }));
  // the shade: linen lit from inside (outer a soft glow, inner brighter), thin rims
  const prof = [new THREE.Vector2(LAMP.shade.r[1], SHADE_BOT), new THREE.Vector2(LAMP.shade.r[0], SHADE_TOP)];
  const shadeGeo = new THREE.LatheGeometry(prof, 72).translate(lx, 0, lz);
  g.add(mesh(shadeGeo, M.shadeOut, { cast: false }), mesh(shadeGeo, M.shadeIn));
  for (const [r, y] of [[LAMP.shade.r[1], SHADE_BOT], [LAMP.shade.r[0], SHADE_TOP]]) g.add(mesh(new THREE.TorusGeometry(r, 0.16, 6, 72).rotateX(Math.PI / 2).translate(lx, y, lz), M.shadeRim));
  // the bulb, seen from under the shade only
  g.add(new THREE.Mesh(new THREE.SphereGeometry(2.4, 24, 16).translate(...BULB), M.bulb));
  return g;
}
function buildPhone(M) {
  const g = new THREE.Group();
  const [px, py, pz] = PHONE.at, [w, h, d] = PHONE.size;
  g.add(mesh(box(w, h, d, 0.38).translate(px, py, pz), M.phone, { cast: true }));
  // the frame's band, a touch lighter (it catches the lamp)
  g.add(mesh(box(w + 0.04, h * 0.42, d + 0.04, 0.36).translate(px, py, pz), M.phoneBand, { cast: false }));
  // the USB-C port on the −x end
  g.add(mesh(box(0.12, 0.26, 0.9, 0.1).translate(PHONE.port[0] - 0.02, py, pz), M.hole));
  // the screen (landscape standby: the battery and its %)
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(w - 1.0, d - 0.8).rotateX(-Math.PI / 2).translate(px, py + h / 2 + 0.015, pz), M.screen);
  g.add(scr);
  return g;
}

/** THE SLEEPER'S ARM (pass 2): her top arm out of the duvet, the forearm along the pillow's edge, the hand hanging limp over
 *  the mattress's edge: the forearm down the sheet's side, the fingers just above the bed skirt. From the skirting (the hook), it is the sleeper seen through the open nightstand,
 *  pale skin on the lit sheet, at the charger's own height. Static (wake moves the head only). */
const ARM = {
  sleeve: [[88, 57.5, 52], [81, 58.6, 46], 3.4, 3.0], upper: [[81.5, 58.5, 46.4], [65.5, 54.5, 27.5], 2.9, 2.5],
  fore: [[65.5, 54.5, 27.5], [58.8, 38.6, 22.8], 2.5, 1.9], palm: [[58.8, 38.6, 22.8], [58.3, 31.3, 22.2]],
};
function buildSleeperArm(M) {
  const g = new THREE.Group();
  const UP = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3();
  const limb = (A, B, r0, r1, mat) => {
    a.set(...A); b.set(...B); d.subVectors(b, a);
    const m = mesh(taper(r0, r1, d.length(), 20), mat, { cast: true });
    m.quaternion.setFromUnitVectors(UP, d.clone().normalize());
    m.position.addVectors(a, b).multiplyScalar(0.5);
    g.add(m);
    return m;
  };
  limb(...ARM.sleeve, M.shirt);
  limb(...ARM.upper, M.skinS);
  limb(...ARM.fore, M.skinS);
  // the wrist and the palm hanging (its back toward −x, the room), the knuckles at the bottom
  const [W, K] = ARM.palm;
  a.set(...W); b.set(...K); d.subVectors(b, a);
  const palm = mesh(new THREE.SphereGeometry(1, 28, 18), M.skinS, { cast: true });
  palm.scale.set(1.15, d.length() * 0.62, 2.2);
  palm.quaternion.setFromUnitVectors(UP, d.clone().normalize().negate());
  palm.position.addVectors(a, b).multiplyScalar(0.5);
  g.add(palm);
  limb(W, [W[0] - 0.3, W[1] + 2.2, W[2] + 0.5], 1.9, 1.9, M.skinS);
  // the fingers, limp, slightly curled toward the bed (+x); the thumb along the mattress side
  const fz = [-1.65, -0.55, 0.55, 1.6], fl = [5.4, 6.6, 7.0, 6.0];
  for (let i = 0; i < 4; i++) {
    const k0 = [K[0] + 0.1, K[1] + 0.6, K[2] + fz[i] * 0.95];
    const k1 = [k0[0] + 0.5, k0[1] - fl[i] * 0.55, k0[2] + fz[i] * 0.12];
    const k2 = [k1[0] + 1.3, k1[1] - fl[i] * 0.42, k1[2] + fz[i] * 0.05];
    limb(k0, k1, 0.78, 0.68, M.skinS);
    limb(k1, k2, 0.68, 0.58, M.skinS);
  }
  const t0 = [W[0] - 0.2, W[1] - 2.2, W[2] - 2.1], t1 = [t0[0] + 0.9, t0[1] - 3.2, t0[2] - 1.3], t2 = [t1[0] + 1.2, t1[1] - 2.4, t1[2] - 0.2];
  limb(t0, t1, 0.95, 0.8, M.skinS);
  limb(t1, t2, 0.8, 0.66, M.skinS);
  return g;
}

/* ─────────────────────────────────────────── the window, its shutter, the street */

function buildWindow(M, roomG, group, spot) {
  // the reveal (plaster) and the sill
  roomG.add(mesh(worldUV(planeXZ(W0 - REV, W0, WZ0, WZ1, WY1, -1), 120), M.reveal));
  roomG.add(mesh(worldUV(planeXZ(W0 - REV, W0, WZ0, WZ1, WY0, 1), 120), M.reveal));
  roomG.add(mesh(worldUV(planeXY(W0 - REV, W0, WY0, WY1, WZ0, 1), 120), M.reveal));
  roomG.add(mesh(worldUV(planeXY(W0 - REV, W0, WY0, WY1, WZ1, -1), 120), M.reveal));
  roomG.add(mesh(boxAt([W0 - 9, WY0 - 1.5, WZ0 - 2], [W0 + 3, WY0 + 0.6, WZ1 + 2], 0.4), M.sill, { cast: true }));
  // the frame: white PVC, two casements, the glazing's dark mirror
  const D = [W0 - 12, W0 - 7];
  const bar = (x0, x1, z0, z1, y0, y1) => roomG.add(mesh(boxAt([x0, y0, z0], [x1, y1, z1], 0.4), M.frame, { cast: true }));
  bar(...D, WZ0, WZ1, WY1 - 5, WY1);
  bar(...D, WZ0, WZ1, WY0, WY0 + 5);
  bar(...D, WZ0, WZ0 + 5, WY0, WY1);
  bar(...D, WZ1 - 5, WZ1, WY0, WY1);
  bar(D[0] + 0.5, D[1] - 0.5, WZC - 2.5, WZC + 2.5, WY0, WY1);
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0b0d10, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.35, envMapIntensity: 1.2 });
  glassMat.userData.finish = false;
  roomG.add(mesh(planeZY(WZ0 + 5, WZ1 - 5, WY0 + 5, WY1 - 5, W0 - 9.5, 1), glassMat, { receive: false }));
  // the roller shutter outside the glass, down but not shut: its slats (lit from behind: dark), the slits between them
  const SX = W0 - 16;
  const slats = [];
  for (let y = WY0 + SLAT.bottomGap; y < WY1; y += SLAT.pitch) {
    const y1 = Math.min(WY1 + 2, y + SLAT.pitch - SLAT.gap);
    const s = mesh(boxAt([SX - 0.8, y, WZ0 - 4], [SX + 0.8, y1, WZ1 + 4], 0.5), M.slat, { cast: true, receive: true });
    roomG.add(s);
    slats.push(s);
  }
  // the street beyond: a dim sodium-white glow behind the slats (≤ 1.5)
  const streetGlow = new THREE.Mesh(planeZY(WZ0 - 6, WZ1 + 6, WY0 - 6, WY1 + 6, SX - 6, 1), M.streetGlow);
  roomG.add(streetGlow);
  // the street lamp: enters only through the window (screens round the opening, outside the shutter)
  for (const [z0, z1, y0, y1] of [[-500, 800, -400, WY0], [-500, 800, WY1, 700], [-500, WZ0, WY0, WY1], [WZ1, 800, WY0, WY1]]) {
    if (y1 > y0) group.add(lightOnly(new THREE.Mesh(planeZY(z0, z1, y0, y1, SX - 3, 1)), spot));
  }
  return { slats, streetGlow };
}

/* ─────────────────────────────────────────── the bedroom */

export function buildChambre() {
  const group = new THREE.Group();
  group.name = "chambre";
  const roomG = new THREE.Group();
  group.add(roomG);
  const env = chambreEnv();

  const paint = paintTex(771), stipple = stippleTex(772), oakT = oakTex(773), weave = weaveTex(774), weaveH = weaveTex(775, { channels: 5, pitch: 3 }), hairT = hairTex(776);
  const nf = (m) => { m.userData.finish = false; return m; };
  const M = {
    wall: roomMat(paint, { key: 0.07, bump: stipple, bumpScale: 1.3, top: [60, 215, 0.12], holes: true }),
    side: roomMat(paint, { key: 0.05, bump: stipple, bumpScale: 1.3, top: [60, 215, 0.12], color: 0xdde2ea }),
    ceil: roomMat(null, { key: 0.12, color: 0x3a3e46, rough: 0.95 }),
    reveal: roomMat(paint, { key: 0.06, color: 0xdde2ea, top: [100, 245, 0.25] }),
    skirt: roomMat(null, { key: 0.2, color: 0xe6e9ee, rough: 0.42, env: 0.6 }),
    sill: roomMat(null, { key: 0.4, color: 0xd6dae0, rough: 0.5 }),
    oak: nf(solid(0xc8a27c, { rough: 0.52, coat: 0.25, coatRough: 0.5 })),
    oakDark: nf(solid(0x8c6a4a, { rough: 0.7 })),
    oakBed: nf(solid(0xa68562, { rough: 0.6 })),
    knob: nf(solid(0xb39363, { rough: 0.3, metal: 0.5 })),
    ceramic: nf(solid(0xd8ccb6, { rough: 0.3, coat: 0.6, coatRough: 0.25 })),
    brass: nf(solid(0xb08f5a, { rough: 0.32, metal: 0.5 })),
    shadeOut: nf(new THREE.MeshStandardMaterial({ color: 0xe8dfcf, roughness: 0.95, emissive: 0xffcf98, emissiveIntensity: 0 })),
    shadeIn: nf(new THREE.MeshStandardMaterial({ color: 0xf2e8d6, roughness: 0.95, emissive: 0xffd6a4, emissiveIntensity: 0, side: THREE.BackSide })),
    shadeRim: nf(solid(0xd8cdb8, { rough: 0.6 })),
    bulb: glow(0xfff0dc, 0),
    phone: nf(solid(0x1e2125, { rough: 0.25, coat: 0.6, coatRough: 0.15 })),
    phoneBand: nf(solid(0x6a6c70, { rough: 0.3, metal: 0.5 })),
    hole: nf(solid(0x070708, { rough: 0.95 })),
    screen: glow(0xffffff, 1),
    sheet: nf(solid(0xcdd2da, { rough: 0.95 })),
    pillow: nf(solid(0xe0e4ea, { rough: 0.95 })),
    duvet: nf(solid(0xaab4c4, { rough: 0.95, double: true })), // passe 6: a grey-blue duvet under the cold light (was 0x8e8374, brown: the shape under it did not read)
    headboard: nf(solid(0x9aa0aa, { rough: 0.92 })), // pass 4: paler linen — the lamp's glow on it is what the head stands against
    skin: skinMat(SKIN_COL),
    skinPalm: skinMat(SKIN_COL, "SK_PALM"),
    skinFinger: skinMat(SKIN_COL, "SK_FINGER"),
    skinS: skinMat(SKIN_COL), // the sleeper's (pass 4: her own, in silhouette)
    nail: nf(solid(0xf3d6cc, { rough: 0.25, coat: 0.7, coatRough: 0.15 })),
    hair: nf(new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.46, sheen: 0.7, sheenRoughness: 0.35, sheenColor: new THREE.Color(0x7a5238), clearcoat: 0.25, clearcoatRoughness: 0.35, envMapIntensity: 0.5 })),
    lip: nf(solid(0xc47a6e, { rough: 0.4, coat: 0.3, coatRough: 0.3 })),
    lash: nf(solid(0x2a1a14, { rough: 0.7 })),
    knit: nf(new THREE.MeshPhysicalMaterial({ color: 0x60656e, roughness: 0.95, sheen: 0.7, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xa8aeb8), side: THREE.DoubleSide })),
    shirt: nf(solid(0x4c4d52, { rough: 0.95 })),
    frame: nf(solid(0xe6e2da, { rough: 0.45 })),
    slat: nf(solid(0x5a564f, { rough: 0.6 })),
    streetGlow: glow(0xd2defa, 0),
    pages: nf(solid(0xe4dccb, { rough: 0.9 })),
    lacquer: nf(solid(0x2a2725, { rough: 0.4, coat: 0.35, coatRough: 0.3 })),
    bedSkirt: nf(solid(0xc6ccd6, { rough: 0.95, double: true })),
  };
  const covers = new Map();
  M.bookCover = (col) => { if (!covers.has(col)) covers.set(col, keyed(nf(solid(col, { rough: 0.85 })), 0.16)); return covers.get(col); };
  M.sheet.map = weave; M.pillow.map = weave; M.bedSkirt.map = weave; M.duvet.map = weave; M.headboard.map = weaveH; M.hair.map = hairT; M.knit.map = weaveTex(777, { pitch: 2 });
  M.oak.map = oakT; M.oakDark.map = oakT; M.oakBed.map = oakT;
  // pass 4: the night — the studio's key cut on everything of the room (the bed and its linen almost dark but for the lamp; the
  // sleeper in silhouette, cut out by the lit wall behind her; the hand in contre-jour, its edge lit by the lamp)
  for (const k of ["sheet", "headboard", "bedSkirt"]) keyed(M[k], 0.1);
  keyed(M.duvet, 0.3, RIM_BED);
  keyed(M.pillow, 0.4, RIM_BED); // passe 6: the pillow reads as a pillow in the foreground of « Tu tends l'oreille » // passe 6: a cold edge on the shoulder and the hip (the street behind): someone sleeps under it
  for (const k of ["oak", "oakDark", "oakBed", "lacquer", "pages", "ceramic", "frame", "slat"]) keyed(M[k], 0.16);
  keyed(M.skinS, 0.05, RIM_BED, 0.22); keyed(M.hair, 0.05, RIM_BED, 0.45); keyed(M.shirt, 0.05, RIM_BED, 0.45); keyed(M.lip, 0.05, null, 0.3); keyed(M.lash, 0.05, null, 0.3);
  for (const k of ["skin", "skinPalm", "skinFinger", "nail"]) keyed(M[k], 0.48, RIM_LAMP);
  keyed(M.knit, 0.3, RIM_LAMP);
  RIM_LAMP.pos.value.set(...BULB);
  RIM_BED.pos.value.set(250, 150, 30); // passe 6: behind the bed seen from the window side (the shoulder, the hip lined); was the lamp's scallop above the headboard
  M.screen.map = screenAtlas();
  M.screen.map.repeat.set(1, 1 / 3);
  M.screen.toneMapped = true;

  /* ── the shell of the room ── */
  roomG.add(mesh(planeXZ(W0, W1, 0, FAR, 0), parquetMat(oakGrainTex(770))));
  const PS = 120;
  roomG.add(mesh(worldUV(planeXY(W0, W1, 0, H, 0), PS), M.wall));
  for (const [z0, z1, y0, y1] of [[0, ZF, WY1, H], [0, ZF, 0, WY0], [0, WZ0, WY0, WY1], [WZ1, ZF, WY0, WY1]]) roomG.add(mesh(worldUV(planeZY(z0, z1, y0, y1, W0, 1), PS), M.side));
  roomG.add(mesh(worldUV(planeZY(0, ZF, 0, H, W1, -1), PS), M.side));
  roomG.add(mesh(planeXZ(W0, W1, 0, ZF, H, -1), M.ceil));
  // the skirting boards: white satin MDF, the top edge rounded, along the three walls
  const sk = new THREE.Shape();
  sk.moveTo(0, 0);
  sk.lineTo(PLINTHE.t, 0);
  sk.lineTo(PLINTHE.t, PLINTHE.h - 1);
  sk.quadraticCurveTo(PLINTHE.t, PLINTHE.h, PLINTHE.t - 0.8, PLINTHE.h);
  sk.lineTo(0, PLINTHE.h);
  sk.closePath();
  roomG.add(mesh(plate(sk, W1 - W0, { bevel: 0.1, curveSegments: 6 }).rotateY(-Math.PI / 2).translate(W1, 0, 0), M.skirt, { cast: true }));
  roomG.add(mesh(plate(sk, ZF - PLINTHE.t, { bevel: 0.1, curveSegments: 6 }).translate(W0, 0, PLINTHE.t), M.skirt));
  roomG.add(mesh(plate(sk, ZF - PLINTHE.t, { bevel: 0.1, curveSegments: 6 }).rotateY(Math.PI).translate(W1, 0, ZF), M.skirt));

  /* ── the lamp's light ── */
  const down = new THREE.SpotLight(0xffc995, 0, 0, 1.15, 0.75, 1.2);
  down.position.set(BULB[0], BULB[1] - 2, BULB[2]);
  down.target.position.set(BULB[0], 0, BULB[2]);
  down.castShadow = true;
  down.shadow.mapSize.setScalar(1024);
  down.shadow.bias = -0.0004;
  down.shadow.normalBias = 0.05;
  down.shadow.camera.near = 2;
  down.shadow.camera.far = 200;
  const spill = new THREE.SpotLight(0xffdcb8, 0, 0, 0.42, 0.9, 1.2); // passe 6: tighter, paler (was 0xffc28a, 0.5, 1): the halo round the charger, dark beyond
  spill.position.set(BULB[0] - 6, BULB[1] - 4, BULB[2] + 2);
  spill.target.position.set(6, 20, 0);
  spill.castShadow = true;
  spill.shadow.mapSize.setScalar(1024);
  spill.shadow.bias = -0.0003;
  spill.shadow.normalBias = 0.04;
  spill.shadow.camera.near = 10;
  spill.shadow.camera.far = 250;
  const up = new THREE.SpotLight(0xffd2a4, 0, 0, 0.95, 0.6, 1.2);
  up.position.set(...BULB);
  up.target.position.set(BULB[0], H, BULB[2] - 4);
  // the shade's linen glowing sideways: the pillow, the sleeper's face, the bed's edge, the wall round the table (no shadow)
  const glowL = new THREE.PointLight(0xffc48c, 0, 0, 1.3);
  glowL.position.set(...BULB);
  group.add(down, down.target, spill, spill.target, up, up.target, glowL);

  /* ── the street lamp ── */
  const winC = new THREE.Vector3(W0 - 10, (WY0 + WY1) / 2, WZC);
  const streetHome = winC.clone().addScaledVector(STREET_DIR, -700);
  const street = new THREE.SpotLight(0xc2d4ff, 0, 0, 0.17, 0.1, 0); // passe 6: cold (was 0xf2dcc0)
  street.position.copy(streetHome);
  street.target.position.copy(winC).addScaledVector(STREET_DIR, 200);
  street.castShadow = true;
  street.shadow.mapSize.setScalar(2048);
  street.shadow.bias = -0.0002;
  street.shadow.normalBias = 0.3;
  street.shadow.camera.near = 300;
  street.shadow.camera.far = 1700;
  group.add(street, street.target);
  const win = buildWindow(M, roomG, group, street);

  /* ── the furniture ── */
  const table = buildTable(M);
  const lamp = buildLamp(M);
  const phone = buildPhone(M);
  group.add(table, lamp, phone);
  for (const g of [table, lamp, phone]) g.traverse((o) => { if (o.isMesh && o.castShadow) notFor(o, spill); });
  const screenLight = new THREE.PointLight(0xdbe4ff, 0, 40, 1.4);
  screenLight.position.set(PHONE.at[0], PHONE.at[1] + 4, PHONE.at[2]);
  group.add(screenLight);
  group.add(buildBed(M));
  const sleeper = buildSleeper(M);
  group.add(sleeper.pivot);
  // passe 5 (17/12): no painted head on screen — the sleeper is the shape under the duvet (shoulder, hip), never a face or hair
  sleeper.pivot.visible = false;
  // pass 4: the arm hanging over the bed's edge is gone — from the skirting (1.5, 14.5) it read as a giant pale thumb in front
  // of the head; the sleeper is hair, an ear, a shoulder under the duvet (buildSleeperArm kept for a later framing)
  void buildSleeperArm;

  /* ── the hand ── */
  const hand = buildHand(M);
  group.add(hand.root);
  const Q = GEST.map((g) => {
    const z = new THREE.Vector3(...g.fd).normalize();
    const y = new THREE.Vector3(...g.back);
    y.addScaledVector(z, -y.dot(z)).normalize();
    const x = new THREE.Vector3().crossVectors(y, z);
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  });

  /* ── the socket: 075's, its vacuum plug and cord hidden (prise.update keeps running with every number at rest) ── */
  const prise = buildPrise();
  group.add(prise.group);
  if (prise.A.plug && prise.A.plug.parent) prise.A.plug.parent.visible = false;
  prise.group.traverse((o) => {
    if (o.isMesh && o.material && o.material.color && !Array.isArray(o.material) && o.material.color.getHex() === 0x2b2d30) o.visible = false;
  });

  // pass 4: the socket's plate is not the hero — at night it takes the studio key at 0.4 (the white charger stays the brightest)
  const priseMats = new Set();
  prise.group.traverse((o) => { if (o.isMesh && o.material && !Array.isArray(o.material)) priseMats.add(o.material); });
  for (const m of priseMats) keyed(m, 0.4);

  const A = {
    socket: anchor(group, 0, CHARGER.axis[1], 1),
    table: anchor(group, (TABLE.x[0] + TABLE.x[1]) / 2, TABLE.h, (TABLE.z[0] + TABLE.z[1]) / 2),
    lamp: anchor(group, ...BULB),
    phone: anchor(group, ...PHONE.at),
    screen: anchor(group, PHONE.at[0], PHONE.at[1] + PHONE.size[1] / 2, PHONE.at[2]),
    phonePort: anchor(group, ...PHONE.port),
    bed: anchor(group, BED.x[0], MAT_TOP, 90),
    head: anchor(sleeper.head, 0, 0, 0),
    ear: anchor(sleeper.head, 0.8, 7.6, 1.2),
    hand: anchor(hand.root, 0, 0, 0),
    window: anchor(group, W0, (WY0 + WY1) / 2, WZC),
  };

  /* ── scratch (nothing allocated in update) ── */
  const q = new THREE.Quaternion(), v = new THREE.Vector3(), keyOff = new THREE.Vector3();
  const P0 = GEST.map((g) => new THREE.Vector3(...g.at));
  let lastIdx = -1;
  const lerp3 = (out, a, b, t) => out.copy(a).lerp(b, t);

  return {
    group, prise, A, env,
    /** P: room lamp street wake charge screen reach touch pull hot mood (world.js FIRST). Nothing allocated. */
    update(P, time, px) {
      void px; void P.hot; void P.mood;
      const room = clamp01(P.room);
      SHARED.uDim.value = 0.3 + 0.7 * room;
      // the lamp: its shade, its bulb, its three cones (a warm point that stays when the room recedes)
      const lp = clamp01(P.lamp) * (0.45 + 0.55 * room);
      M.shadeOut.emissiveIntensity = 0.45 * lp; // passe 5: 1.1 burnt the shade white under the title card (1.22–2.6 s)
      M.shadeIn.emissiveIntensity = 1.1 * lp;
      setGlow(M.bulb, 2.0 * lp);
      SKIN_U.value.y = 0.05 + 0.07 * lp; // the lamp through the skin's edges
      down.intensity = 0.9 * LAMP_K * lp;
      spill.intensity = 0.8 * LAMP_K * lp;
      up.intensity = 0.7 * LAMP_K * lp;
      glowL.intensity = 0.55 * LAMP_K * lp;
      // pass 4: the contre-jour edges (the hand against the lamp; the sleeper against the lit wall above her bed)
      RIM_LAMP.col.value.set(1.7 * lp, 1.08 * lp, 0.62 * lp, 2.4);
      const stR = clamp01(P.street) * (0.35 + 0.65 * room);
      RIM_BED.col.value.set(1.3 * stR, 1.5 * stR, 1.9 * stR, 2.2); // passe 6: cold, from the street (was the lamp's, warm)
      // the street lamp, through the slits; its edges softened with the studio key's softbox (075's sun)
      const st = clamp01(P.street) * (0.35 + 0.65 * room);
      street.intensity = STREET_K * st;
      street.position.copy(streetHome);
      const stage = globalThis.SD?.stage;
      if (stage) {
        const k = stage.lights.key;
        keyOff.copy(k.position).sub(k.target.position);
        keyOff.addScaledVector(KEY_DIR, -keyOff.dot(KEY_DIR));
        street.position.addScaledVector(keyOff, 0.6);
      }
      setGlow(M.streetGlow, 1.3 * st);
      // passe 6: the nightstand, the lamp and the phone out of the frame for the shot from the pillow (their lights stay)
      const tb = P.table === undefined || P.table > 0.5;
      table.visible = lamp.visible = phone.visible = tb;
      // the phone: its standby screen, its light on the table and the cable's end
      const sc = clamp01(P.screen);
      M.screen.color.setScalar(1.25 * sc);
      screenLight.intensity = 6 * sc;
      const idx = P.charge >= 99.5 ? 2 : P.charge >= 98.5 ? 1 : 0;
      if (idx !== lastIdx) { lastIdx = idx; M.screen.map.offset.y = 1 - (idx + 1) / 3; }
      // the sleeper: the head lifts round the shoulder and turns toward the socket (« tu tends l'oreille »)
      const w = smooth(0, 1, P.wake);
      sleeper.pivot.rotation.set(0.3 * w, -0.22 * w, 0.12 * w);
      // THE HAND: off-frame at reach 0; at reach 1 by the charger — the three gestures blended by `touch`; it follows `pull`
      const r = clamp01(P.reach), tch = Math.max(0, Math.min(2, P.touch));
      hand.root.visible = false; // passe 5 (17/12): no painted hand on screen, whatever `reach` says — the objects tell it
      void r;
      if (!hand.root.visible) return;
      const i = tch < 1 ? 0 : 1, f = tch - i;
      const a = GEST[i], b = GEST[i + 1];
      q.slerpQuaternions(Q[i], Q[i + 1], f);
      lerp3(v, P0[i], P0[i + 1], f);
      const e = smooth(0, 1, r);
      // chargerAt(pull), inlined (it returns a new array)
      const cz = CHARGER.body.z[1] + Math.max(0, P.pull);
      // pass 3: once the pins are out, the grip slides back toward the wall end of the body (the face and its port in view)
      const gz = i === 1 ? -2.2 * f * smooth(1, 4, P.pull) : 0;
      hand.root.position.set(CHARGER.axis[0] + v.x + IN_FROM.x * (1 - e), CHARGER.axis[1] + v.y + IN_FROM.y * (1 - e), cz + v.z + gz + IN_FROM.z * (1 - e));
      hand.root.position.y += 0.18 * Math.sin(time * 2.3) * (1 - Math.min(1, tch)) * e; // it hesitates
      hand.root.quaternion.copy(q);
      const curl = mix(a.curl, b.curl, f), tc = mix(a.thumb, b.thumb, f);
      for (const joints of hand.fingers) for (let k = 0; k < 3; k++) joints[k].rotation.x = curl * CURL[k];
      for (let k = 0; k < 3; k++) hand.thumb[k].rotation.x = tc * 0.45;
      hand.arm.rotation.x = mix(a.droop, b.droop, f);
    },
  };
}
