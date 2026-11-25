// 02 · AUTOPSIE, the rest — back on the sea, at the story's own pace (torepos → tozero).
//
// Act 2 leaves the bench on the scoop in profile, from the left. The cut lays the whole plane back on the sea, from
// the same side (three-quarter rear-left, high, X-ray): it skims at full speed and the header's clock ticks down
// real seconds — `run` 105 → 410 linear to « Zéro », the water with it (0.30 → 1). One move, never stopping:
//   « L'eau remplit les réservoirs, bas et au centre. »  the camera closes on the tanks under the floor (the floor
//       steps aside on « remplit »: the level is seen climbing in both);
//   « Au bout des ailes, deux flotteurs gardent l'avion droit. »  it slides out along the left wing, down to its float
//       at the water: the left wing dips, the float bites the sea (its own sheet of spray) and rights the plane on
//       « droit »;
//   « Il s'alourdit… et les écopes boivent toujours. »  it rises over the wing and looks down on the hull's left side:
//       the hull sinks deeper (alt −0.35 → −0.55), the sea turns to glass under it and the two scoops are seen still
//       drinking, the water still climbing — punch on « toujours ». Act 3 cuts at tozero (« Zéro »).
// The plane passes your boat at ≈ 42.75 (run 205) on its RIGHT, 17 m out: the camera is high on the left side then and
// the boat stays out of the frame (seen on the planche at 42.5) — nothing crosses the frame unnamed.
import { SET, VIEW, STAGED, HANDOFF, WATER, TANKS, FLOAT } from "./world.js";

const TZ = (TANKS.z0 + TANKS.z1) / 2;

/* ── the poses (the plane at the origin; the sea slides under it) ── */
// the whole plane skimming, from behind-left and high enough to look into the hull: the tanks at its centre, both
// floats, the spray fanning aft (the camera turns slowly round it toward its left flank, never stopping)
const WIDE = { ...VIEW.xray, tx: 0, ty: 150, tz: TZ, d: 7000, az: -34, el: 30, shift: 120, dof: 0 };
const WIDE2 = { az: -46, el: 28, d: 3800, ty: 110, shift: 110 }; // « bas et au centre » : pushed in on the tanks (≈ 30 % of the width)
// « Au bout des ailes » : out along the left wing toward its tip, coming down
const WINGL = { tx: -800, ty: 120, tz: -80, d: 3800, az: -56, el: 14 };
// « flotteurs » : the left float at the water, from behind-left (the hull behind it)
const FLOATL = { tx: -FLOAT.x, ty: 70, tz: FLOAT.z, d: 2400, az: -64, el: 6, shift: 80, dof: 6 };
// « droit » : the camera turns a little round it as the plane rights itself
const RIGHTED = { tx: -1000, d: 2600, az: -68, el: 8, shift: 60 }; // lower in the frame: the left prop disc stays clear of the header
const RIGHTED2 = { d: 2650, az: -70 }; // still drifting when the cut comes
// « Il s'alourdit » : a CUT (retouche 22/11 — the glide float → hull was heurté, and the frame over the wing a grey blur)
// onto the hull's left side from above: the left tank full of green water, the wash at the waterline under it climbing
// (alt −0.35 → −0.55); high enough (el 30) that the float, its strut and the wing glass stay out of the frame
const SINK = { ...WIDE, tx: 0, ty: 30, tz: -120, d: 2000, az: -98, el: 30, shift: 80, dof: 0 };
// « et les écopes » : the hull's left side seen from above, the sea turned to glass under it: the two scoops drinking
const SCOOPS = { tx: 0, ty: 0, tz: 30, d: 1400, az: -100, el: 22, shift: 90, dof: 0 };
const DRINK = { az: -106, el: 24, d: 1250 };

/* ── the light: what it stands around, and how wide ── */
const L_OPEN = { fx: 0, fy: 150, fz: TZ, fs: 3000 };
const L_FLOAT = { fx: -FLOAT.x, fy: 80, fz: FLOAT.z, fs: 900 };
const L_HULL = { fx: 0, fy: 30, fz: 0, fs: 1600 };

export default function acte2b({ D, world }) {
  const { st, now, cut, chip } = D; // the float keeps floatL 1 to the end: its spray follows its contact (bank, alt)
  const A = world.plane.A;
  const t = D.times({
    torepos: "torepos", remplit: "remplit", bas: "repos:bas", centre: "centre", centreEnd: "repos:centre$",
    bout: "repos:bout", ailes: "repos:ailes", flotteurs: "flotteurs", gardent: "repos:gardent", droit: "droit",
    alourdit: "alourdit", ecopes: "repos:écopes", boivent: "boivent", toujours: "repos:toujours", tozero: "tozero",
  });

  /* ───────────── the cut: the whole plane on the sea again, from the same left side ───────────── */
  cut(t.torepos, SET.SEA, WIDE, { ...STAGED, ...HANDOFF, water: 0.3, seethru: 0, shell: 0.6, ...L_OPEN });
  // the story's pace: the header's clock ticks real seconds down to « Zéro », the tanks fill with the run
  st(t.torepos, t.tozero - t.torepos, { run: WATER.run, water: 1 }, "none");

  /* ───────────── the camera: one move from the tanks to the belly (it never stops on a pose) ───────────── */
  const tSink = t.alourdit - 0.24; // the cut, a few frames before « Il » (45.52), in the breath after « droit »
  D.path([
    [t.torepos, WIDE],
    [t.bas + 0.4, WIDE2], // « bas et au centre »
    [t.ailes, WINGL], // out along the left wing
    [t.flotteurs + 0.4, FLOATL], // the float at the water
    [t.droit + 0.18, RIGHTED], // the plane rights itself
    [tSink, RIGHTED2],
  ], { from: "go", to: "go" });
  cut(tSink, null, SINK, { litTanks: 1, ...L_HULL }); // the water it carries, in the tank: the weight
  D.path([
    [tSink, SINK], // the hull, sinking deeper
    [t.alourdit + 0.7, { d: 1850, tz: -90, el: 29 }], // held high while it sinks: the float's strut stays out of the frame
    [t.ecopes + 0.16, SCOOPS], // the scoops, under the glass sea
    [t.tozero - 0.02, DRINK],
  ], { from: "go", to: "go" });

  /* ───────────── « L'eau remplit les réservoirs, bas et au centre. » ───────────── */
  st(t.remplit, 0.4, { litTanks: 1 }, "sine.out"); // the floor steps aside: the level seen climbing in both tanks
  chip("chip-reservoirs-b2", A.tanks, -300, 120, t.bas, t.bout + 0.1);
  st(t.bout, 0.6, { litTanks: 0.6 }, "sine.inOut");

  /* ───────────── « Au bout des ailes, deux flotteurs gardent l'avion droit. » ───────────── */
  st(t.bout, t.flotteurs - t.bout, L_FLOAT, "sine.inOut");
  now(t.bout, { floatL: 1 }); // its spray follows its contact with the sea (the bank)
  st(t.ailes, t.flotteurs + 0.25 - t.ailes, { bank: -3 }, "sine.inOut"); // the left wing dips: the float bites (−3°: seen at 270 px)
  st(t.flotteurs, 0.3, { litFloats: 0.5 }, "sine.out");
  chip("chip-flotteurs-b2", null, 96, 470, t.flotteurs, t.droit + 0.25); // gone before the cut of « Il s'alourdit »
  st(t.gardent, t.droit + 0.1 - t.gardent, { bank: 0 }, "sine.inOut"); // …and rights the plane on « droit »
  st(t.droit + 0.2, 0.5, { litFloats: 0 }, "sine.inOut"); // litTanks stays 0.6, lit to 1 on the cut of « Il s'alourdit »

  /* ───────────── « Il s'alourdit… et les écopes boivent toujours. » ───────────── */
  st(t.alourdit, 0.7, { alt: -0.55 }, "sine.inOut"); // the hull sinks deeper under the water it carries
  chip("chip-alourdit-b2", null, 96, 470, t.alourdit + 0.05, t.ecopes - 0.2);
  // (the light L_HULL is set on the cut)
  st(t.alourdit + 0.5, t.ecopes - (t.alourdit + 0.5), { seethru: 1 }, "sine.inOut"); // the sea turns to glass under the hull
  st(t.ecopes, 0.3, { litScoops: 1 }, "sine.out");
  st(t.ecopes, 0.5, { litTanks: 0 }, "sine.inOut"); // the tank lets go: the scoops take the eye
  chip("chip-ecopes-b2", A.scoops, -330, 110, t.ecopes + 0.06, t.tozero - 0.12);
  D.punch(t.toujours, 0.06, { hold: 0.12, down: 0.45 }); // let go before the cut of tozero
}
