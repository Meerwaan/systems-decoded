// CR03 — acte2c.js · t6 → issue (tot6 → todefaut): 16:43:56 the gear stays down; 16:44:00 Gonesse, Le Bourget; 16:44:29 the fall;
// 16:44:31 the empty runway. docs/CR03-actes.md « acte2c.js », docs/CR03-actes-maj.md (reprise 15/11: the subject FILLS the frame,
// never a flat amber or black plane). Four cuts, one move each (D.path), the aircraft FLYING all act, always big:
//   1. t6, the left gear — close, from ahead and below; « rentrer »: the legs twitch up and fall back on « Il »; « ne rentre pas »:
//      red, the red circle, punch on « pas ». « Ton Concorde reste à 60 mètres »: the camera pulls back WITHOUT a cut to its left
//      profile, a little from ahead and below: the whole aircraft nose to tail across the frame, its fire behind, the fields below.
//   2. t7, low behind it on its right, a little under it (el < 0): the aircraft large against the horizon's glow, its fire on the far
//      side, Gonesse's roofs right under it (« trop près du sol »); the camera closes in and swings until Le Bourget lies dead ahead
//      (« Le Bourget, Le Bourget »: its lights, two pulses).
//   3. t8, three-quarter rear right, closer — « s'effondre »: engines 3, 4, 1 die one after the other (their reheat goes out); « commandes »:
//      it starts to roll left; « penche… et tombe »: the left wing goes down, the nose drops, it falls out of the frame BY THE BOTTOM
//      above the roofs; the camera does not follow it down (it lifts its eyes: the sky). No image of the crash.
//   4. issue, the empty runway — the strip LARGE in the foreground, low, the runway and its edge lights running away to the glow
//      where it went; « 113 morts » (chip-bilan); « Deux minutes pile après le top »: the camera closes on the strip, red on « top ». The light stays small (fs 12, never tweened: fs ≥ 30 shimmered under the asphalt at 97.4).
// The sun (piste.js: az ≈ 56 seen from the camera, 6° up) is kept out of frame: no key between az 46 and 66.
// Starts with a complete cut at `tot6`; hands over at `todefaut` (acte3 cuts to the tank). Never writes the header (main.js).
// No sound written here (journal → « sons »).
import { feutre } from "@kit/reconstitution.js";
import { SET, LOOK, onPlane, lit } from "./world.js";
import { STRIP } from "./plan.js";

// every number the runway set reads, so that each cut says the whole state (nothing inherited from the act before)
const AIR = {
  culprit: 0, fault: 0, ok: 0, depuis: 0, gauge: 0, debit: 0, mark: 0,
  n1: 0.2, n2: 0, n3: 1, n4: 1, gear: 1, burst: 1, chunk: 1, surge: 0, cutaway: 0, tear: 1, leak: 1, fire: 1,
  stop: 0, v1: 0, ruler: 0, found: 0, soot: 0, traj: 0, bourget: 0, inspect: 0,
};
const SPEED = 484; // units per second (1 unit = 0.2 m): ≈ 200 kt, the BEA's speed at the fire alarm, kept to the end

export default function acte2c({ D, world }) {
  const { st, now, cut, path, punch, chip } = D;
  const t = D.times({
    tot6: "tot6", rentrer: "t6:rentrer", rentrepas: "rentrepas", pas: "t6:pas", ton: "t6:Ton", monte: "t6:monte",
    tot7: "tot7", alarme: "t7:alarme", sol: "t7:sol", ton7: "t7:Ton", bourget1: "bourget1", bourget2: "t7:Bourget#2",
    tot8: "tot8", effondre: "effondre", commandes: "t8:commandes", penche: "t8:penche", tombe: "tombe",
    toissue: "toissue", ecrase: "issue:s'écrase", hotel: "hotel", morts: "issue:113", deux: "issue:Deux", top: "issue:top", todefaut: "todefaut",
  });

  // the aircraft's flight: `run` grows at SPEED from just past the runway's end; level at ≈ 60 m (alt 300), nose up, not climbing
  // (run 25 500 — Gonesse's best pose in docs/journal/CR03-piste.md — falls in t7, run 30 000 — AT.fall — on « penche »)
  const R = (at) => 21500 + SPEED * (at - t.tot6);
  const fly = (at, o = {}) => ({ run: R(at), alt: 300, pitch: 10, bank: 0, ...o });
  const aim = (at, local, o) => {
    const [tx, ty, tz] = onPlane(fly(at, o), local);
    return { tx, ty, tz };
  };
  const light = (at, fs, o) => lit(onPlane(fly(at, o), [0, 20, 0]), fs);
  // a point at a WORLD offset from the aircraft's origin (the main gear): aims that do not tilt with its pitch or bank
  const aimW = (at, [dx, dy, dz], o) => {
    const [x, y, z] = onPlane(fly(at, o), [0, 0, 0]);
    return { tx: x + dx, ty: y + dy, tz: z + dz };
  };
  const base = { side: 0, roll: 0, drift: 0.25, fov: 30, shift: 0, dof: 0 };
  const MID = [-30, 16, 0]; // the middle of the aircraft (its origin is the main gear; +x is aft)

  /* ── 1 · t6, 16:43:56 — the left gear (raccord: engine 2 → the leg right beside it), then the profile at 60 m ── */
  const LEG = [0, 6, 19]; // the left leg, mid-height (concorde.A.gearLeft)
  const A0 = { ...base, ...aim(t.tot6, LEG), d: 128, az: -48, el: -7, dof: LOOK.dof };
  cut(t.tot6, SET.PISTE, A0, { ...AIR, ...fly(t.tot6), ...light(t.tot6, 130) });
  st(t.tot6, t.tot7 - t.tot6, { run: R(t.tot7) }, "none");
  st(t.tot6, t.ton - t.tot6, light(t.ton, 130), "none");
  // retouche 15/11 (b4): the light follows it (linear) and grows 130 → 400 early (power2.out): the fields and its shadow under it lit
  { const { fx, fy, fz } = light(t.tot7, 400); st(t.ton, t.tot7 - t.ton, { fx, fy, fz }, "none"); }
  st(t.ton, t.tot7 - t.ton, { fs: 400 }, "power2.out");
  path([
    [t.tot6, A0],
    [t.rentrer, { ...aim(t.rentrer, LEG), d: 116, az: -40, el: -6 }],
    [t.pas, { ...aim(t.pas, LEG), d: 106, az: -32, el: -5 }],
    [t.ton - 0.12, { ...aim(t.ton - 0.12, LEG), d: 104.5, az: -31, el: -5 }],
  ]);
  // « Ton Concorde reste à 60 mètres »: a clean cut a few frames before « Ton » to the whole profile (retouche 15/11: the
  // pull-back 106 → 620 in 1.5 s was the act's judder, qa 16.5 at 75.7), then a slow push; the nose kept off the left edge
  const tp = t.ton - 0.1;
  // retouche 15/11 (b4): seen from below (el −6) the profile was a thin line mid-frame over a black bottom → from above, ahead
  // and left: the delta's top lit, the aircraft across the width, the fields 60 m under it filling the bottom (the height reads)
  const TOPMID = [-40, 0, 0];
  const P0 = { ...base, ...aim(tp, TOPMID), d: 760, az: -46, el: 32, fov: 34, shift: 0 };
  cut(tp, null, P0);
  path([
    [tp, P0],
    [t.monte, { ...aim(t.monte, TOPMID), d: 740, az: -43, el: 31.5 }],
    [t.tot7 - 0.02, { ...aim(t.tot7 - 0.02, TOPMID), d: 725, az: -41, el: 31 }],
  ]);
  // « rentrer »: the legs start up… and fall back on « Il » (no reason shown: the BEA does not give one)
  st(t.rentrer, 0.3, { gear: 0.94 }, "power2.out");
  st(t.rentrepas - 0.3, 0.32, { gear: 1 }, "power2.in");
  // « Il ne rentre pas »: the gear in red, the circle round the left leg
  now(t.rentrepas, { culprit: 5 });
  st(t.rentrepas, 0.2, { fault: 1 }, "power2.out");
  feutre(D, { id: "feutre-train", anchor: world.concorde.A.gearLeft, w: 240, h: 330, from: t.rentrepas + 0.05, to: t.ton - 0.12, seed: 5 });
  punch(t.pas, 0.05, { up: 0.06, hold: 0.06, down: 0.1 }); // back to 0 before the cut (never a punch across a cut)
  chip("chip-alt", null, 96, 470, t.ton - 0.1, t.tot7 - 0.1);

  /* ── 2 · t7, 16:44:00 — low behind it, the roofs under it, round to Le Bourget ahead (raccord: the profile → the same aircraft from behind) ── */
  const fly7 = { bank: 2 };
  const AFT = [10, 16, 0];
  const C0 = { ...base, ...aim(t.tot7, AFT, fly7), d: 600, az: 100, el: -1, shift: 30 };
  cut(t.tot7, SET.PISTE, C0, { ...AIR, ...fly(t.tot7, fly7), ...light(t.tot7, 230, fly7) });
  st(t.tot7, t.tot8 - t.tot7, { run: R(t.tot8), ...light(t.tot8, 230, fly7) }, "none");
  path([
    [t.tot7, C0],
    [t.alarme, { ...aim(t.alarme, AFT, fly7), d: 540, az: 104, el: -3 }],
    [t.sol, { ...aim(t.sol, AFT, fly7), d: 500, az: 108, el: -4 }],
    [t.bourget1, { ...aim(t.bourget1, AFT, fly7), d: 470, az: 112, el: -3 }],
    [t.tot8 - 0.02, { ...aim(t.tot8 - 0.02, AFT, fly7), d: 455, az: 116, el: -2 }],
  ]);
  // « Le Bourget, Le Bourget »: the field ahead lights up, a second pulse on the second
  st(t.bourget1, 0.3, { bourget: 1 }, "power2.out");
  st(t.bourget2, 0.12, { bourget: 1.25 }, "power2.out");
  st(t.bourget2 + 0.12, 0.45, { bourget: 1 }, "sine.inOut");
  punch(t.bourget1, 0.06);

  /* ── 3 · t8, 16:44:29 — three-quarter rear right, closer: thrust collapses, it rolls left and drops out of the frame ── */
  const fly8 = { alt: 280, pitch: 12, bank: 10 };
  const D0 = { ...base, ...aimW(t.tot8, [10, 16, 0], fly8), d: 570, az: 142, el: -8, shift: 20 };
  cut(t.tot8, SET.PISTE, D0, { ...AIR, ...fly(t.tot8, fly8), ...light(t.tot8, 230, fly8), bourget: 1 });
  st(t.tot8, t.toissue - t.tot8, { run: R(t.toissue), ...light(t.toissue, 230, fly8) }, "none");
  // the camera keeps flying at its speed and its height: when the aircraft drops, the camera does not go down with it
  path([
    [t.tot8, D0],
    [t.effondre, { ...aimW(t.effondre, [15, 16, 0], fly8), d: 550, az: 134, el: -6 }],
    [t.commandes, { ...aimW(t.commandes, [20, 16, 0], fly8), d: 530, az: 124, el: -4 }],
    [t.penche, { ...aimW(t.penche, [25, 16, 0], fly8), d: 510, az: 114, el: -3 }],
    [t.tombe, { ...aimW(t.tombe, [30, 60, 0], fly8), d: 490, az: 106, el: -3, shift: 10 }],
    // « tombe »: the camera lifts its eyes as it drops: it leaves by the bottom above the roofs, the ground under it never in frame
    [t.toissue - 0.02, { ...aimW(t.toissue - 0.02, [30, 170, 0], fly8), d: 490, az: 104, el: -4, shift: 0 }],
  ]);
  // « La poussée s'effondre »: engines 3, 4, then 1 lose their thrust (BEA: 3 and 4 normal until 16:44:29)
  st(t.effondre, 0.5, { n3: 0 }, "power2.out");
  st(t.effondre + 0.2, 0.5, { n4: 0 }, "power2.out");
  st(t.effondre + 0.4, 0.5, { n1: 0 }, "power2.out");
  punch(t.effondre, 0.06);
  // « Une partie des commandes est détruite »: the roll to the left begins
  st(t.commandes, 1.2, { bank: 25 }, "sine.inOut");
  // « penche à gauche… et tombe »: the left wing goes down, then the nose, and it drops out of the frame (eased: no judder)
  st(t.penche, t.tombe + 0.3 - t.penche, { bank: 100 }, "sine.inOut");
  st(t.tombe - 0.1, t.toissue - t.tombe + 0.08, { alt: 40, pitch: -20 }, "power1.in");
  punch(t.tombe, 0.06);

  /* ── 4a · issue, 16:44:31 — « s'écrase sur un hôtel » (retouche 15/11, cadre plein): the camera flies with it, ahead and left,
     a little above; it falls, banked (we see its top, the delta), and the hotel rises from the bottom of the frame until it fills
     the lower half; cut while it is still above the roof (no image of the impact itself). The run is restated for this shot so that
     the aircraft is over the hotel (GROUND.hotel, run 32 000) at the cut, at its speed. ── */
  const tx2 = t.morts - 0.17; // the cut to the strip, a few frames before « 113 »
  const tB = t.ecrase - 0.1; // the cut to the hotel, a few frames before « s'écrase »
  const RH = (at) => 31870 + SPEED * (at - t.hotel); // over the hotel's middle (run 32 000) as « hôtel » ends
  const HT = tx2 - t.toissue;
  // it falls (power1.in) from 300 to 195: still above the roof at the cut (planche e2: at alt 153 the nose was in the roof)
  const altH = (at) => { const u = Math.min(1, Math.max(0, (at - t.toissue) / HT)); return 300 - 105 * u * u; };
  const posH = (at) => onPlane({ run: RH(at), alt: altH(at) }, [0, 0, 0]);
  const aimH = (at, [dx, dy, dz]) => { const [x, y, z] = posH(at); return { tx: x + dx, ty: y + dy, tz: z + dz }; };
  const H0 = { ...base, ...aimH(t.toissue, [-30, -20, 0]), d: 640, az: -40, el: 6, fov: 34 };
  cut(t.toissue, SET.PISTE, H0, {
    ...AIR, run: RH(t.toissue), alt: altH(t.toissue), pitch: -20, bank: 100, n1: 0, n3: 0, n4: 0, bourget: 1,
    ...lit(posH(t.toissue), 300),
  });
  st(t.toissue, HT, { run: RH(tx2) }, "none");
  st(t.toissue, HT, { alt: altH(tx2) }, "power1.in");
  st(t.toissue, HT, { pitch: -30, bank: 112 }, "sine.inOut");
  st(t.toissue, tB - t.toissue, lit(posH(tB), 300), "none");
  // A · it falls over the town, big, seen from above (its top, the delta): the camera flies with it
  path([
    [t.toissue, H0],
    [t.toissue + 1.2, { ...aimH(t.toissue + 1.2, [-30, -35, 0]), d: 625, az: -44, el: 8 }],
    [tB - 0.02, { ...aimH(tB - 0.02, [-30, -40, 0]), d: 615, az: -46, el: 9 }],
  ]);
  // B · « s'écrase sur un hôtel »: from ahead of the hotel, low — the hotel fills the lower half, the aircraft dives at it from
  // above, banked, nose down; the cut comes before it touches the roof (planche e2, B1)
  // retouche 15/11 (b4): from ahead of the hotel the aircraft entered small, top right → the camera chases it from behind and
  // above (the same left side as A): the aircraft big in the upper half, the hotel ahead and under its nose growing to the cut
  const HOTELP = [-32000, 90, 1600]; // plan.js GROUND.hotel, its roof
  const mid = (at) => { const p = posH(at); return [(p[0] + HOTELP[0]) / 2, (p[1] + HOTELP[1]) / 2, (p[2] + HOTELP[2]) / 2]; };
  const B0 = { ...base, ...aimH(tB, [-120, -80, 0]), d: 640, az: 62, el: 26, fov: 34 };
  cut(tB, null, B0, lit(mid(tB), 340));
  st(tB, tx2 - tB, lit(mid(tx2), 340), "none");
  path([
    [tB, B0],
    [tx2 - 0.02, { ...aimH(tx2 - 0.02, [-110, -85, 0]), d: 580, az: 66, el: 27 }],
  ]);

  /* ── 4b · « 113 morts » — the empty runway: the strip in close-up in the lower half, the runway running away (raccord: where it all began) ── */
  const SX = STRIP.at[0], SZ = STRIP.at[2];
  // retouche 15/11 (cadre plein): the strip close, from a little above (its holes, its torn end), its near end in the lower left —
  // the aim set beyond it so that it sits low in the frame (planche e1: at d 3 on the strip itself it crossed the middle, the bottom empty)
  const AT_STRIP = { tx: SX, ty: 0.35, tz: SZ }; // aimed above it: it sits below the middle (e2: an offset of 0.8 put it in the corner)
  const E0 = { ...base, ...AT_STRIP, d: 3.0, az: 26, el: 24, fov: 34, shift: -30, drift: 0.12 };
  cut(tx2, SET.PISTE, E0, {
    ...AIR, run: 0, alt: -100, pitch: 0, bank: 0, n1: 0, n3: 0, n4: 0, fire: 0, leak: 0, ...lit([SX, 0, SZ], 12),
  });
  st(tx2 + 0.1, 2.2, { soot: 1 }, "sine.inOut");
  path([
    [tx2, E0],
    [t.top - 0.05, { d: 2.8, az: 30, el: 25, dof: LOOK.dof }],
    [t.todefaut - 0.02, { d: 2.7, az: 32, el: 25.5 }],
  ]);
  chip("chip-bilan", null, 96, 470, t.morts - 0.1, t.todefaut - 0.1);
  // no punch on « 113 »: it would land 0.17 s after the cut (never a punch on a cut)
  // « le top »: the strip, red, one instant (it is where the two minutes started)
  now(t.top - 0.02, { culprit: 1 });
  st(t.top, 0.2, { fault: 1 }, "power2.out");
}
