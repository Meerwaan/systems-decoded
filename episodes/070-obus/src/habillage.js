// DOSSIER 070 — L'obus de 14-18 : the dressing of the field and of the démineurs' site (the decorator's file —
// docs/recette-decorateur.md, the bar docs/standard-064.md). champ.js is already a lived place (the stubble, the
// turned furrows, the clods, the hedges, the steeple, the low sun). What it lacks is what MOVES in a real field at the
// end of a working day. Three touches, never on the shell, never in front of it, never under the hook's title:
//   · THE ROOKS over the plough: a loose flock wheeling low over the field toward the sun, dark against the warm
//     horizon band. Why: rooks and gulls follow every plough for the worms it turns up — it says « a field being
//     worked, now », and gives the far sky a scale (a bird is 90 cm across). Time-driven (they wheel), field only.
//   · THE DUST in the raking light: chaff and dust the plough lifts, hanging low over the land toward the sun, lit
//     from behind — streaks, slow. Why: the low sun is the film's light (standard 064, point 2); dust is how a raking
//     light shows itself in the air of a ploughed field.
//   · THE BIRDS THAT FLEE the blast: at the démineurs' site, a dozen birds sitting on the bare plain far from the pit
//     lift off at the charge and scatter away from the column. Why: the climax is the biggest shot of the film
//     (point 7); the birds give the column its size and the blast its violence, nobody is hurt. Follows `blast`.
// Neither the rooks nor the dust are there before the hook's title has gone (HOOK_END, the end of the accroche) nor in
// the loop's last shot (LOOP): the first frame — and so the last — stays exactly what the hook chose.
//
//   dressChamp() → { group, update(P, time, px) }   group: added to champ.js's `group` (the field frame, origin at the shell)
//   P = champ.js's P: { dusk, cut, site, blast, … }
import * as THREE from "three";
import { makeDresser } from "@kit/details.js";
import { SUN } from "./plan.js";

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** The accroche ends (« …il peut encore partir », 5.24 s): the title-choc is gone, the camera is on the fuse, close. */
const HOOK_END = 5.3;
/** fin.js cuts back to the field for the loop at 89.86 s (docs/070-actes.md): from there on, the first frame's world. */
const LOOP = 89.8;

/* ── A bird, drawn as a silhouette (a rook: 45 cm long, 90 cm across) ──
   Local frame: x forward, y up, z to the right. Body (a keel seen from the side, a diamond seen from below), a fanned
   tail, and two wings of two panels each that flap about the shoulder (the outer panel more). 11 triangles. */
const TRIS = 11;
const VPB = TRIS * 3; // vertices per bird
function birdVerts(out, o, a, fold) {
  // a: the flap angle (rad, + up); fold: 0 open → 1 folded along the body (a bird on the ground)
  const span = 1 - 0.8 * fold;
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(1.45 * a), sb = Math.sin(1.45 * a);
  const ex = 2 - 8 * fold, ey = 22 * span * sa, ez = 4 + 22 * span * ca; // elbow (right side: +z)
  const tx = ex - 10 - 10 * fold, ty = ey + 24 * span * sb, tz = ez + 24 * span * cb; // tip
  const mx = ex - 12, my = ey * 0.95, mz = ez - 1; // the trailing edge at the elbow
  let k = o;
  const P = (x, y, z) => { out[k++] = x; out[k++] = y; out[k++] = z; };
  // body: keel (vertical) and belly (horizontal)
  P(24, 0, 0); P(-20, 0, 0); P(2, 4, 0);
  P(24, 0, 0); P(2, -5, 0); P(-20, 0, 0);
  P(24, 0, 0); P(2, 0, -5); P(-20, 0, 0);
  P(24, 0, 0); P(-20, 0, 0); P(2, 0, 5);
  // tail fan
  P(-18, 0, 0); P(-29, 0, -6); P(-29, 0, 6);
  // the two wings, mirrored in z
  for (const s of [1, -1]) {
    P(6, 0, 4 * s); P(-9, 0, 4 * s); P(ex, ey, ez * s);
    P(-9, 0, 4 * s); P(mx, my, mz * s); P(ex, ey, ez * s);
    P(ex, ey, ez * s); P(mx, my, mz * s); P(tx, ty, tz * s);
  }
}

/** A flock: one mesh, its vertices rewritten each sample (nothing allocated). `place(i, out)` gives a bird its
 *  [x, y, z, yaw, bank, flap, fold] (yaw: the heading, radians from +x toward −z, i.e. about +y). */
function makeFlock(n, color) {
  const pos = new Float32Array(n * VPB * 3);
  const local = new Float32Array(VPB * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, fog: true });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  const st = new Float32Array(7);
  return {
    mesh,
    write(place) {
      for (let i = 0; i < n; i++) {
        place(i, st);
        const [x, y, z, yaw, bank, flap, fold] = st;
        birdVerts(local, 0, flap, fold);
        const cy = Math.cos(yaw), sy = Math.sin(yaw), cr = Math.cos(bank), sr = Math.sin(bank);
        for (let v = 0; v < VPB; v++) {
          const lx = local[v * 3], ly0 = local[v * 3 + 1], lz0 = local[v * 3 + 2];
          // roll about the body's axis (x), then turn to the heading (about y)
          const ly = ly0 * cr - lz0 * sr, lz = ly0 * sr + lz0 * cr;
          const j = (i * VPB + v) * 3;
          pos[j] = x + lx * cy + lz * sy;
          pos[j + 1] = y + ly;
          pos[j + 2] = z - lx * sy + lz * cy;
        }
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}

export function dressChamp() {
  const group = new THREE.Group();
  group.name = "habillage";
  // toward the sun, on the ground (SUN is the direction of the light, x and z)
  const sl = Math.hypot(SUN[0], SUN[2]);
  const sx = SUN[0] / sl, sz = SUN[2] / sl;

  /* ── THE DUST: low over the land, out toward the sun (where the raking light makes it glow), and a thinner swarm
     round the plough. Kept low (under ≈ 1.2 m) so it never climbs into the sky band. ── */
  const d = makeDresser({ order: 20, seed: 70 });
  const far = [sx * 1500, sz * 1500]; // ≈ 15 m out toward the sun
  d.motes({ count: 190, psize: [10, 20], k: 0.55, min: [far[0] - 1600, 6, far[1] - 900], size: [3200, 120, 1800], drift: [16, 3, -5] });
  d.motes({ count: 80, psize: [4, 8], k: 0.42, min: [-1100, 6, -900], size: [1500, 90, 700], drift: [12, 2, -4] });
  d.done();
  group.add(d.group);

  /* ── THE ROOKS: eleven birds wheeling in a loose ellipse ≈ 30 m out, between the field's cameras and the sun, 2.5 to 6 m up (under the header in VIEW.you) ── */
  const ROOKS = 11;
  const rc = [-700, 0, -2800]; // the ellipse's centre: where the wide shots of the field look (az −8 → 35), right of the sun
  const rooks = makeFlock(ROOKS, 0x1b1714);
  group.add(rooks.mesh);
  const R = [];
  for (let i = 0; i < ROOKS; i++) {
    const f = (i * 0.618) % 1;
    R.push({ th: i * 0.71 + f * 0.9, r: 600 + 700 * f, h: 250 + 280 * ((i * 0.37) % 1), w: 0.62 + 0.18 * f, ph: i * 1.9 });
  }
  let rookT = 0;
  const placeRook = (i, o) => {
    const b = R[i];
    const time = rookT;
    const th = b.th + b.w * time;
    const ex = 1.0, ez = 0.55; // the ellipse, flattened along the line of sight
    o[0] = rc[0] + b.r * ex * Math.cos(th);
    o[1] = b.h + 70 * Math.sin(0.6 * time + b.ph);
    o[2] = rc[2] + b.r * ez * Math.sin(th);
    // heading: the tangent (dx, dz) = (−sinθ·ex, cosθ·ez)
    o[3] = Math.atan2(-(Math.cos(th) * ez), -Math.sin(th) * ex);
    o[4] = 0.28; // banked into the turn
    const glide = smooth(-0.2, 0.4, Math.sin(0.45 * time + b.ph)); // flaps, then glides
    o[5] = 0.12 + 0.55 * glide * Math.sin(2 * Math.PI * 2.6 * time + b.ph);
    o[6] = 0;
  };

  /* ── THE BIRDS THAT FLEE the blast: twelve on the bare plain 11 to 26 m beyond the pit, beside the column as the
     blast camera sees it (VIEW.blast, az 30), so that once up they stand against the bright horizon, not in the clods
     of the column; they lift off at the charge, staggered, and fly up and away from the column, across the frame. ── */
  const FLEE = 12;
  const flee = makeFlock(FLEE, 0x1d1915);
  group.add(flee.mesh);
  const F = [];
  const bu = [Math.sin(30 * (Math.PI / 180)), Math.cos(30 * (Math.PI / 180))]; // toward the blast camera (x, z)
  const bl = [bu[1], -bu[0]]; // to its right
  for (let i = 0; i < FLEE; i++) {
    const f = (i * 0.618 + 0.13) % 1;
    const side = (i % 2 ? 1 : -1) * (450 + 800 * ((i * 0.37) % 1));
    const back = 1100 + 1500 * f;
    const sg = Math.sign(side);
    const ux = bl[0] * sg * 0.4 - bu[0] * 0.9, uz = bl[1] * sg * 0.4 - bu[1] * 0.9; // mostly away: they stay in frame, shrinking
    const ul = Math.hypot(ux, uz);
    F.push({ x: -bu[0] * back + bl[0] * side, z: -bu[1] * back + bl[1] * side, ux: ux / ul, uz: uz / ul, b0: 0.02 + 0.07 * ((i * 0.41) % 1), v: 800 + 500 * f, c: 380 + 200 * ((i * 0.53) % 1), ph: i * 2.3 });
  }
  let blastNow = 0, timeNow = 0;
  const placeFlee = (i, o) => {
    const b = F[i];
    const s = Math.max(0, (blastNow - b.b0) * 2.5); // seconds since this bird took off (blast runs 0 → 1 over ≈ 2.5 s)
    const run = b.v * (s - 0.35 * (1 - Math.exp(-s / 0.35))); // it gathers speed
    o[0] = b.x + b.ux * run;
    o[1] = 6 + b.c * s + 120 * (1 - Math.exp(-s / 0.25));
    o[2] = b.z + b.uz * run;
    o[3] = Math.atan2(-b.uz, b.ux);
    o[4] = 0.15 * Math.sin(1.7 * s + b.ph);
    o[5] = s > 0 ? 0.1 + 0.7 * Math.sin(2 * Math.PI * 4.2 * (timeNow + b.ph)) : 0.3;
    o[6] = s > 0 ? 0 : 1;
  };

  let lastRook = -1;
  return {
    group,
    update(P, time, px = 1) {
      const atSite = P.site >= 0.5;
      // the field's life: after the hook's title, before the loop's last shot; not in 1916 (dusk), not at the site
      const gate = smooth(HOOK_END, HOOK_END + 0.3, time) * (time < LOOP ? 1 : 0);
      const life = atSite ? 0 : gate * (1 - smooth(0.3, 0.6, P.dusk ?? 0));
      d.update({ amount: life, motes: 1 }, time, px);
      rooks.mesh.visible = life > 0.5;
      if (rooks.mesh.visible && time !== lastRook) {
        lastRook = time;
        rookT = time;
        rooks.write(placeRook);
      }
      flee.mesh.visible = atSite;
      if (atSite) {
        blastNow = P.blast ?? 0;
        timeNow = time;
        flee.write(placeFlee);
      }
    },
  };
}
