// CR03 — acte1.js · 01 L'HEURE — accroche → principe (0 → toreservoir). Starts from POSE0 and FIRST (no cut); hands over at
// `toreservoir`, the aircraft past V1 and rotating, the stopping bar red. REPRISE 15/11: the subject FILLS the frame (the bar is
// CR04's locomotive): no wide shot of a small aircraft, no flat ochre or black background.
//   accroche  POSE0 (low three-quarter rear, the delta and fin across the frame, the fire tearing behind): the camera rides with it,
//             slowly round toward its flank; « feu »: the fire swells (punch). Cut on « 16 » to its LEFT MAIN GEAR, from ahead and
//             low, close: the four wheels spinning on the asphalt, the intrados and the nacelles above, the fire away behind;
//             « Trop »: the wheels leave the ground; punch « freiner »
//   promesse  cut on « Il te reste » up to the intrados above that gear (same side): tank 5, seen from ahead and below, the state
//             an instant before the rupture; « réservoir »: tank 5 red; « ouvert »: the panel goes, the kerosene pours, the camera
//             swings to the flank so the jet streams back ACROSS the frame; « l'intérieur »: the red circle (punch); the fire takes
//   principe  cut to a low chase behind it on its left, at the start of its roll (the aircraft ≈ two thirds of the width): the
//             green stopping bar ahead of it to the runway's end; « V1 » the line draws across (punch); the nose gear crosses the
//             line ON « Après »: the bar passes the end and turns red (punch « non-retour »); « tu décolles »: it rotates, the
//             camera slides toward its flank; « 150 »: the chip
// The aircraft moves: every camera aim and the light are worked out from its state at the key's instant (onPlane), the same
// piecewise-linear law the tweens follow — the subject stays where the frame puts it.
import { SET, POSE0, onPlane, lit } from "./world.js";
import { feutre } from "@kit/reconstitution.js";

const R2D = 180 / Math.PI;
const aim = (pt) => ({ tx: pt[0], ty: pt[1], tz: pt[2] });
/** The aircraft's state at `time` along piecewise-linear keys [[time, { run, alt, pitch }], …]. */
const planeAt = (keys, time) => {
  if (time <= keys[0][0]) return { bank: 0, ...keys[0][1] };
  for (let i = 1; i < keys.length; i++) {
    const [t1, b] = keys[i];
    if (time <= t1) {
      const [t0, a] = keys[i - 1];
      const u = (time - t0) / (t1 - t0);
      return { bank: 0, run: a.run + (b.run - a.run) * u, alt: a.alt + (b.alt - a.alt) * u, pitch: a.pitch + (b.pitch - a.pitch) * u };
    }
  }
  return { bank: 0, ...keys.at(-1)[1] };
};
const lerp = (a, b, u) => a + (b - a) * u;

export default function acte1({ D, world }) {
  const { st, now, cut, path, punch, chip } = D;
  const t = D.times({
    choc: "choc", seize: "accroche:16", trop: "accroche:Trop", freiner: "accroche:freiner",
    promesse: "promesse", aile: "promesse:aile", reservoir: "promesse:réservoir", ouvert: "promesse:ouvert",
    interieur1: "interieur1", comment: "promesse:Comment",
    toprincipe: "toprincipe", vun: "vun", avant: "principe:Avant", apres: "apres", non: "principe:non",
    decolles: "principe:décolles", ce: "principe:Ce", cent: "principe:150", toreservoir: "toreservoir",
  });
  D.captionStyle({ hit: 0.12 });

  const c1 = t.seize - 0.1; // cut: its left main gear
  const c2 = t.promesse - 0.12; // cut: up to the intrados above it
  const c3 = t.toprincipe; // cut: the chase down the runway
  // retouche 2 (15/11): the last frame of the gear shot (frame instants k/30 strictly before c2). The climb to the under-wing
  // height (alt 110) is no longer FILMED: 104 up in 0.58 s with the lens riding the gear streamed the runway's markings through
  // the frame (qa « heurté » 14.1 at 4.1 s); the aircraft now climbs gently on screen and jumps the rest INSIDE the cut, between
  // that last frame and c2 (no shutter sample there: the motion blur never straddles a cut)
  const jb = Math.ceil(c2 * 30 - 1e-6) / 30 - 1 / 30;
  const jRun = 11420 + (180 * (jb - (t.trop + 0.6))) / (c2 - (t.trop + 0.6)); // the run as before (≈ 310 /s), unbroken

  /* ── THE AIRCRAFT, 0 → toprincipe: ≈ 290 /s (rotation), lift-off on « Trop », then slower and higher under the wing (an
     explanation: the camera must get under the intrados without touching the ground) ── */
  const PK = [
    [0, { run: 10300, alt: 0, pitch: 2 }],
    [t.choc, { run: 10700, alt: 0, pitch: 5 }],
    [c1, { run: 10860, alt: 0, pitch: 6 }],
    [t.trop - 0.2, { run: 11200, alt: 0, pitch: 7.5 }],
    [t.trop + 0.6, { run: 11420, alt: 6, pitch: 8.5 }],
    [jb, { run: jRun, alt: 20, pitch: 9 }], // the wheels clear of the asphalt, climbing ≈ 24 /s: the ground drops away slowly
    [Math.max(c2, jb + 0.0005), { run: 11600, alt: 110, pitch: 9 }], // the state at c2, unchanged
    [c3, { run: 11600 + (c3 - c2) * 130, alt: 135, pitch: 10 }],
  ];
  const at = (time) => planeAt(PK, time);
  for (let i = 1; i < PK.length; i++) {
    const [t0] = PK[i - 1], [t1, s] = PK[i];
    // the light rides with it: on the whole aircraft until c1, on the gear until c2, then on tank 5 under the wing
    const L = t1 <= c1 ? lit(onPlane(s, [0, 20, 0]), 160) : t1 <= c2 ? lit(onPlane(s, [-4, 8, 19]), 110) : lit(onPlane(s, [-12, 12, 16]), 90);
    st(t0, t1 - t0, { ...s, ...L }, "none");
  }

  /* ── « Ton Concorde décolle en feu » — POSE0, the camera rides with it, slowly round toward its flank (the fire opens out) ── */
  st(t.choc, 0.3, { fire: 1 }, "power2.out");
  const rear = (time, o) => ({ ...aim(onPlane(at(time), [70, 20, 0])), ...o });
  path([
    [0, POSE0],
    [t.choc, rear(t.choc, { d: 470, az: 45, el: 1.8 })],
    [c1, rear(c1, { d: 455, az: 39, el: 2.4 })],
  ]);
  punch(t.choc, 0.06, { hold: 0.12, down: 0.3 }); // let go before the cut at « 16 »

  /* ── « 16 h 43. Trop tard pour freiner. » — its left main gear, from ahead and low, close: the camera runs with it on the
     asphalt (3 above the ground) and slides round toward its side; « Trop »: the wheels leave the ground ── */
  const GEARPT = [-2, 7, 19.3]; // the left bogie, half-way up its leg
  const gearKey = (time, az, d, o = {}) => {
    const s = at(time), p = onPlane(s, GEARPT);
    // the lens 3 above the asphalt, then it climbs WITH the aircraft (retouche 15/11: a lens left on the ground tilted ≈ 50°
    // up in the 0.7 s after « freiner » as the gear rose — qa 14.3 at 4.0 s; now the ground simply drops away under the wheels)
    const el = Math.asin(Math.max(-0.95, Math.min(0.95, (3 + 0.85 * s.alt - p[1]) / d))) * R2D;
    return { ...aim(p), az, d, el, ...o };
  };
  const g0 = gearKey(c1, -64, 125, { fov: 36, shift: 60, side: 0, dof: 0 });
  cut(c1, SET.PISTE, g0, { fire: 0.7 }); // the fire's root, close, is a flat sheet: shorter here, from ahead it sits behind the gear
  const gs = [0.35, 0.7].map((u) => lerp(c1, t.trop, u));
  path([
    [c1, g0],
    [gs[0], gearKey(gs[0], -68, 122)],
    [gs[1], gearKey(gs[1], -72, 120)],
    [t.trop + 0.4, gearKey(t.trop + 0.4, -76, 118)],
    // a key on the climb's knee (alt 6 at « Trop » + 0.6, then ≈ 100 /s): the spline of the aim stays on the gear
    ...(t.trop + 0.6 < t.freiner - 0.1 ? [[t.trop + 0.6, gearKey(t.trop + 0.6, -77, 118)]] : []),
    [t.freiner, gearKey(t.freiner, -79, 118)],
    [jb, gearKey(jb, -81, 119)], // retouche 2: the last frame before c2, on the aircraft as it is there (not its jump)
  ]);
  punch(t.freiner, 0.06, { hold: 0.12, down: 0.35 });

  /* ── « Il te reste 78 secondes. Et sous ton aile, le réservoir s'est ouvert… de l'intérieur. Comment ? » ──
     up to the intrados above that gear, from ahead and below: tank 5 an instant before the rupture; the panel goes on « ouvert »,
     and the camera swings to its flank so the jet (then the fire) streams back across the frame, away from the lens */
  const WING = [-16, 12, 18]; // tank 5, above the gear
  const wingAt = (time, o) => ({ ...aim(onPlane(at(time), WING)), ...o });
  const UW0 = wingAt(c2, { d: 125, az: -40, el: -52, fov: 34, shift: 90, side: 0, dof: 0 });
  cut(c2, SET.PISTE, UW0, { tear: 0.25, leak: 0.2, fire: 0.02, culprit: 0, fault: 0 });
  path([
    [c2, UW0],
    [t.aile, wingAt(t.aile, { d: 105, az: -30, el: -58 })],
    [t.ouvert, wingAt(t.ouvert, { d: 100, az: -18, el: -60 })],
    // « ouvert »: the camera swings to its flank without letting go of the tank — the jet pours out and streams back, to the right
    [t.interieur1, wingAt(t.interieur1, { d: 130, az: 2, el: -48 })],
    [t.comment, wingAt(t.comment, { d: 150, az: 16, el: -42 })],
    [c3, wingAt(c3, { d: 175, az: 26, el: -38 })],
  ]);
  now(t.reservoir, { culprit: 2 });
  st(t.reservoir, 0.15, { fault: 1 }, "power2.out");
  st(t.ouvert, 0.3, { tear: 1 }, "power2.in");
  st(t.ouvert + 0.1, 0.5, { leak: 1 }, "power2.out");
  st(t.interieur1 + 0.3, 1.0, { fire: 1 }, "sine.inOut");
  feutre(D, { id: "feutre-tank5", anchor: world.concorde.A.tank5, kind: "circle", w: 230, h: 160, from: t.interieur1, to: c3 - 0.15 });
  punch(t.interieur1, 0.06);

  /* ── « D'abord, une règle : V1. Une vitesse. Avant elle, tu peux encore freiner. Après, c'est le point de non-retour : tu
     décolles, quoi qu'il arrive. Ce jour-là, V1, c'est 150 nœuds. » — a low chase behind it on its left ── */
  // (retouche 15/11, see RW below: behind on its right, then along its right flank and ahead of it as it rotates)
  // retouche 15/11: it ACCELERATES (run = 2500 + v0·τ + ½·a·τ², 6 200 on « Après », 11 300 at the handover), laid as straight
  // tweens between the camera's keys so the aim of each key sits exactly on it
  const T1 = t.apres - c3, T2 = t.toreservoir - c3;
  const ACC = (2 * (8800 / T2 - 3700 / T1)) / (T2 - T1), V0 = 3700 / T1 - (ACC * T1) / 2;
  const quad = (time) => { const u = Math.max(0, Math.min(T2, time - c3)); return 2500 + V0 * u + 0.5 * ACC * u * u; };
  const c4 = t.decolles - 0.12; // a camera key just before « tu décolles »
  const RK = [c3, t.vun, t.avant, t.apres, c4, t.ce, t.toreservoir].map((k) => [k, quad(k)]);
  const runAt = (time) => {
    if (time <= RK[0][0]) return RK[0][1];
    for (let i = 1; i < RK.length; i++) if (time <= RK[i][0]) return RK[i - 1][1] + (RK[i][1] - RK[i - 1][1]) * (time - RK[i - 1][0]) / (RK[i][0] - RK[i - 1][0]);
    return RK.at(-1)[1];
  };
  const p0 = t.ce + 0.6;
  const rollAt = (time) => ({ run: runAt(time), alt: 0, bank: 0, pitch: time <= p0 ? 0 : 3.5 * (1 - Math.cos(Math.PI * Math.min(1, (time - p0) / (t.toreservoir - p0)))) });
  const chase = (time, o) => ({ ...aim(onPlane(rollAt(time), [-30, 16, 0])), ...o });
  const glow = (time) => lit(onPlane(rollAt(time), [-250, 0, 0]), 1100); // the light on it and the runway just ahead
  // retouche 15/11: the camera chases it from behind on its RIGHT (az 98: the low sun, west-south-west, never in the frame),
  // the aircraft big and LOW in the frame (shift −300), the runway, the bar and the V1 line rising above it to the header;
  // then it overtakes along its right flank (az 98 → 190) as the aircraft accelerates and rotates
  const RW = chase(c3, { d: 600, az: 98, el: 12, fov: 32, shift: -300, side: 0, dof: 0 });
  cut(c3, SET.PISTE, RW, {
    ...glow(c3),
    run: 2500, alt: 0, pitch: 0, bank: 0, n1: 1, n2: 1, n3: 1, n4: 1, gear: 1,
    burst: 0, chunk: 0, surge: 0, cutaway: 0, tear: 0, leak: 0, fire: 0,
    stop: 1, v1: 0, ruler: 0, found: 0, soot: 0, traj: 0, bourget: 0, inspect: 0,
    culprit: 0, fault: 0, ok: 0, depuis: 0, gauge: 0, debit: 0, mark: 0,
  });
  // the roll: the nose gear on the V1 line exactly on « Après » (RUN.v1 6 200), then on, rotating at the end (« tu décolles »)
  for (let i = 1; i < RK.length; i++) st(RK[i - 1][0], RK[i][0] - RK[i - 1][0], { run: RK[i][1] }, "none");
  st(p0, t.toreservoir - p0, { pitch: 7 }, "sine.inOut");
  st(t.vun - 0.05, 0.5, { v1: 1 }, "power2.out");
  for (let i = 1; i < RK.length; i++) st(RK[i - 1][0], RK[i][0] - RK[i - 1][0], glow(RK[i][0]), "none");
  path([
    [c3, RW],
    // the camera CATCHES IT UP (d 600 → 440) and slides down toward the asphalt, which streams under the lens; it stays behind
    // on its right (the side view of a delta is a thin line in a vertical frame: tried, r3), the delta filling the width
    [t.vun, chase(t.vun, { d: 580, az: 102, el: 11.5, shift: -320 })], // the V1 line far ahead, above it
    [t.avant, chase(t.avant, { d: 580, az: 108, el: 11, shift: -330 })],
    [t.apres, chase(t.apres, { d: 560, az: 114, el: 10.5, shift: -330, side: 20 })], // the nose crosses the line
    [c4, chase(c4, { d: 520, az: 118, el: 9.5, side: 30 })], // side: its nose clear of TikTok's buttons
    [t.ce, chase(t.ce, { d: 480, az: 120, el: 8.5, shift: -320, side: 40 })],
    [t.toreservoir, chase(t.toreservoir, { d: 440, az: 124, el: 7, shift: -300, side: 40 })], // nose up, the wings out of the frame
  ]);
  punch(t.vun, 0.06);
  punch(t.non, 0.06);
  punch(t.cent, 0.06, { hold: 0.15, down: 0.4 }); // let go before the cut of acte 2
  chip("chip-v1", null, 96, 470, t.cent - 0.1, t.toreservoir - 0.1);
}
