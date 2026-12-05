// 03 · RÉPONSE — zero, reponse (tozero → toverdict). In cuts: the voice comes in short breaths, one shot a breath.
//
// « Un bruit. Une détonation. » — cut in on the cowling (the same side as the wide shot act 2b leaves on): the flash at the
// exhaust, the knock, MOTEUR ARRÊTÉ, the engine spools down, the story clock starts (signal).
// « La roue libre débraie ton moteur… » — the freewheel IN the helicopter, cut open: the rollers fall free, the cam drops behind.
// « et ton rotor tourne seul. » — the dual tachometer: N2 falls away, NR stays up (the needles part).
// « Ta main baisse le levier. » — the lever, the pilot's hand on it: down to the stop; the clock stops, veille. NR has sagged
// under NR_LOW (the disc is signal from here until the air spins it back).
// « Tu descends. » — the whole helicopter dropping through the frame, the mountain coming up behind it; Descente 9 m/s.
// « L'air remonte dans ton rotor… il tourne. » — under the disc: the veille arrows rise through the blades; on « tourne » NR
// back to 1, the disc veille (the principle, now for real).
// « Le sol arrive. Juste avant le sol, tu tires. Tu glisses. » — THE shot of the film, uncut: the grass rushes up under the
// skids, the touchdown grid in signal, the wash flattens the grass; the camera comes down with the ground to the height of
// a man; on « tires » the lever comes up, the nose rises, Descente 9 → 1; on « glisses » the skids bite, the furrows open,
// stones and clods fly, the knock.
// « Quatre à bord. Pas un blessé. » — cut to the rear-left: the four in the cabin, the furrows behind, mood 0, the giant 4.
// The energy ring is NOT shown at the flare: it is the answer to the C (« avec quoi ? »), given by fin.js at tocta.
// The rotor turns in every shot: `nr` and `rotor` move in the same linear tweens (spin below).
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, STAGED, LOOK, GAUGE, DEG, turnsOver } from "./world.js";

const P = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };
const CLOSE = { dof: LOOK.dof };
const G = GAUGE.panel.at;

/* ── the poses (helicopter frame: nose −x, its left +z; az < 0 front-left, az > 0 rear-left) ── */
// « Un bruit. Une détonation. » — the cowling and the mast, from the front-left (the wide shot, cut in on its axis)
const DET = { ...P, fov: 36, tx: 60, ty: 210, tz: 0, d: 1950, az: -36, el: 6, shift: 40 };
const DET_B = { d: 1820, az: -40, el: 7 };
// « La roue libre débraie ton moteur… » — the freewheel in place, cut open (VIEW.wheelIn)
// (retouche 04/12) closer, centred on the freewheel, from a little under: the bright top of the block above it goes
const WHEEL = { ...VIEW.wheelIn, tx: 80, ty: 222, tz: 20, d: 185, el: -6, shift: 0, dof: 0 };
const WHEEL_B = { d: 176, az: -40, el: -4 };
// « et ton rotor tourne seul. » — the dual tachometer on the panel (VIEW.panel)
const PANEL = { ...VIEW.panel };
const PANEL_B = { d: 62, az: 64 };
// « Ta main baisse le levier. » — the lever and the hand, from above the bubble (VIEW.lever)
// (retouche 04/12) inside the cabin, the airframe solid: the pilot's solid hand on the grip (in the glass airframe the
// hand was glass, only the lever floated, glass legs blurred on the right) — acte1's promise frame
const LEVER = { ...P, tx: -118, ty: 82, tz: -8, d: 70, az: -80, el: 40, fov: 40, shift: 0, dof: 0 };
const LEVER_B = { d: 64, az: -76, el: 38 };
// « Tu descends. » — the whole helicopter dropping through the frame, the mountain rising behind
const DESC = { ...P, fov: 40, tx: -30, ty: 170, tz: 0, d: 2400, az: -36, el: -9, shift: 30 };
const DESC_B = { az: -41, el: -7, d: 2300 };
// « L'air remonte dans ton rotor… il tourne. » — a little under the disc, from the left (act 2b's UNDER, mirrored)
const UNDER = { ...P, fov: 36, tx: 0, ty: 230, tz: 0, d: 2700, az: -6, el: -7, shift: -10 };
const UNDER_B = { az: 8, el: -9, d: 2550 };
// « Le sol arrive… tu tires… Tu glisses. » — front-left, coming down with the ground to the height of a man
const GROUND = { ...P, fov: 46, tx: -40, ty: 330, tz: 0, d: 1750, az: -45, el: -2, shift: 10 };
// « Quatre à bord. Pas un blessé. » — the four in the cabin, from the rear-left; the figure above them
const REAR = { ...P, fov: 36, tx: -90, ty: 140, tz: 0, d: 1200, az: 55, el: 15, shift: -170 };
const REAR_B = { d: 1120, az: 47, el: 13 };

const LIGHT = (x, y, z, fs) => ({ fx: x, fy: y, fz: z, fs });
const HELI = LIGHT(0, 180, 0, 900);

export default function acte3({ D, co }) {
  const { tl, cut, st, now, path, punch, jolt } = D;
  const t = D.times({
    tozero: "tozero", zero: "zero", bruit: "zero:bruit", det: "zero:détonation", la: "zero:la", debraie: "zero:débraie",
    moteur: "zero:moteur", et: "zero:et", rotor: "zero:rotor", seul: "zero:seul",
    ta: "reponse:ta", baisse: "reponse:baisse", levier: "reponse:levier", tu: "reponse:tu", descends: "reponse:descends",
    air: "reponse:l'air", remonte: "reponse:remonte", tourne: "reponse:tourne", sol: "reponse:sol", arrive: "reponse:arrive",
    juste: "reponse:juste", tires: "reponse:tires", glisses: "reponse:glisses", quatre: "reponse:quatre",
    blesse: "reponse:blessé", toverdict: "toverdict",
  });
  setAct(tl, 3, t.zero);

  // the cuts, each 0.12 s before the phrase it serves
  const cWheel = t.la - 0.12;
  const cPanel = t.et - 0.12;
  const cLever = t.ta - 0.12;
  const cDesc = t.tu - 0.12;
  const cUnder = t.air - 0.12;
  const cGround = t.sol - 0.24; // « Le sol arrive. » (« Le » 0.12 s before « sol »)
  const cRear = t.quatre - 0.12;
  const land = t.glisses; // the skids touch on « glisses »
  // (retouche) a 3 m slide, the camera keeps all of it: the ground stands still under the lens (9 m with 5 kept: 4 m ran)
  const SLIDE = 3;

  /* ───────────── the rotor: NR and the angle in the same linear tweens ───────────── */
  const R0 = 0.05;
  const spin = [
    [t.tozero, 1],
    [cLever - 0.03, 1], // « tourne seul »: NR holds while the engine falls away
    [cLever + 0.03, 0.86], // on the cut to the lever (the disc is off frame): NR has sagged, under NR_LOW
    [t.tourne - 0.07, 0.86],
    [t.tourne + 0.2, 1], // « il tourne »: back over the threshold at once, veille
    [t.tires, 1],
    [t.tires + 0.6, 0.9], // the flare spends a little of it (never under NR_LOW: the disc stays veille)
    [t.toverdict, 0.9],
  ];
  let r = R0;
  for (let i = 1; i < spin.length; i++) {
    const [a, n0] = spin[i - 1];
    const [b, n1] = spin[i];
    r += turnsOver(n0, n1, b - a);
    st(a, b - a, { nr: n1, rotor: r }, "none");
  }

  /* ───────────── the story in numbers, across the cuts ───────────── */
  // the clock: starts on the detonation, stops (≈ 1.0, veille) when the lever is down
  st(t.det, t.baisse + 0.1 - t.det, { clock: 1.0 }, "none");
  // the ground: cruise, then the descent once the lever is down (the crest of the massif passes the helicopter in « Tu descends »)
  st(t.tozero, t.baisse - t.tozero, { alt: 440, travel: -36 }, "none");
  st(t.baisse, cDesc - t.baisse, { alt: 385, travel: -34 }, "none");
  st(cDesc, cUnder - cDesc, { alt: 250, travel: -31 }, "none"); // « Tu descends »: the crest of the massif climbs past the helicopter
  st(cUnder, cGround - cUnder, { alt: 120, travel: -27 }, "none");
  st(t.descends, 0.7, { vz: 9 }, "power2.out");

  /* ───────────── « Un bruit. Une détonation. » — the cowling ───────────── */
  cut(t.tozero, SET.SCENE, DET, {
    ...STAGED, alt: 450, travel: -40, nose: 0, lever: 0.55, rotor: R0, nr: 1, n2: 1, slip: 0, clutch: 1, smoke: 1,
    mood: 1, clock: 0, vz: 2, ...LIGHT(130, 230, 0, 600),
  });
  path([[t.tozero, DET], [cWheel, DET_B]]);
  // the flash and the knock ON the cut (the sound's detonation falls on tozero), not on the word
  st(t.tozero, 0.06, { blast: 1 }, "power2.out");
  st(t.tozero + 0.08, 0.26, { blast: 0 }, "power2.in");
  st(t.det, 0.45, { n2: 0.75 }, "power2.out");
  jolt(t.tozero, 0.5);
  punch(t.det, 0.06, { hold: 0.18, down: 0.4 });
  D.chip("chip-moteur", null, 96, 470, t.det + 0.08, cWheel - 0.14);

  /* ───────────── « La roue libre débraie ton moteur… » — the freewheel, in place ───────────── */
  cut(cWheel, null, WHEEL, { skin: 0, shell: 0.4, crew: 0, section: 1, litWheel: 1, ...LIGHT(80, 215, 0, 60) });
  path([[cWheel, WHEEL], [cPanel, WHEEL_B]]);
  st(t.debraie - 0.05, 0.4, { clutch: 0 }, "power2.out");
  st(t.debraie - 0.05, cLever - t.debraie + 0.05, { slip: 1.4 }, "power1.in");
  D.chip("chip-debraye", null, 96, 470, t.debraie - 0.08, cPanel - 0.14);

  /* ───────────── « et ton rotor tourne seul. » — the needles part ───────────── */
  cut(cPanel, null, PANEL, { skin: 0, shell: 0.4, crew: 0.3, section: 0, litWheel: 0, ...LIGHT(G[0], G[1], G[2], 80) });
  path([[cPanel, PANEL], [cLever, PANEL_B]]);
  st(t.rotor - 0.1, t.seul + 0.15 - t.rotor, { n2: 0 }, "sine.inOut");
  punch(t.seul, 0.06, { hold: 0.18, down: 0.4 });
  D.chip("chip-aiguilles", null, 96, 470, t.rotor - 0.05, cLever - 0.14);

  /* ───────────── « Ta main baisse le levier. » ───────────── */
  cut(cLever, null, LEVER, { skin: 1, shell: 1, crew: 1, litLever: 1, ...LIGHT(-118, 82, -8, 150) });
  path([[cLever, LEVER], [cDesc, LEVER_B]]);
  st(t.baisse - 0.04, 0.4, { lever: 0 }, "power2.inOut");

  /* ───────────── « Tu descends. » — the helicopter drops, the mountain rises ───────────── */
  cut(cDesc, null, DESC, { skin: 1, shell: 1, crew: 1, litLever: 0, ...HELI });
  path([[cDesc, DESC], [cUnder, DESC_B]]);

  /* ───────────── « L'air remonte dans ton rotor… il tourne. » ───────────── */
  cut(cUnder, null, UNDER, {});
  path([[cUnder, UNDER], [cGround, UNDER_B]]);
  st(t.remonte - 0.1, 0.6, { flow: 1 }, "sine.out");
  punch(t.tourne, 0.06);

  /* ───────────── « Le sol arrive. Juste avant le sol, tu tires. Tu glisses. » — one shot, uncut ───────────── */
  // the hook's side (az ≈ −38, the breach and its halo behind the helicopter, travel ≈ 0 at the end of the slide): the camera
  // low under the rotor's level, looking up; the col and the massif climb into the frame from below as the helicopter comes
  // down. On the skids the camera lets go of the helicopter and stays on the ground: the helicopter slides at us, the grass
  // under the lens stands still (no fine blades racing under it). Camera over the grass at touchdown ≈ 1.6 m.
  cut(cGround, null, GROUND, { alt: 22, travel: -16, flow: 0 });
  const last = path([
    [cGround, GROUND],
    [t.arrive + 0.25, { d: 1650, az: -42, el: -4 }],
    [t.tires, { d: 1520, az: -38, el: -6, shift: 0 }],
    [land, { d: 1460, az: -36, el: -7 }],
  ]);
  // (retouche: shift +260, at +150 the cabin sat in the captions at 59.2–59.5)
  // the camera keeps 5 of the 9 m of the slide on the ground (its offset from the helicopter worked out: same aim, the
  // camera point moved +500 cm in x) — the helicopter slides by, turned on, and stays in the frame
  const off = [-Math.cos(last.el * DEG) * Math.sin(-last.az * DEG) * last.d + SLIDE * 100, Math.sin(last.el * DEG) * last.d, Math.cos(last.el * DEG) * Math.cos(last.az * DEG) * last.d];
  const rr = Math.hypot(off[0], off[2]);
  D.shot(land, cRear - land, { ...last, d: Math.hypot(rr, off[1]), az: Math.atan2(off[0], off[2]) / DEG, el: Math.atan2(off[1], rr) / DEG, shift: last.shift + 260 }, "power2.out");
  st(cGround, t.tires - cGround, { alt: 3.2, travel: -5 }, "none");
  st(t.sol - 0.05, 0.3, { threat: 1 }, "power2.out");
  // the flare: lever up, nose up, the descent arrested; then the skids bite
  // (retouche) lever 0.29, not 0.8: off frame here, and main.js keeps the header veille under 0.3 — the system works;
  // the nose 12°, not 6: the flare is seen
  st(t.tires - 0.03, 0.35, { lever: 0.29 }, "power2.out");
  st(t.tires, 0.4, { nose: 12 }, "sine.out");
  st(t.tires + 0.4, land - t.tires - 0.4 + 0.1, { nose: 0 }, "sine.inOut");
  st(t.tires, land - t.tires, { alt: 0, travel: -SLIDE }, "power2.out");
  st(t.tires, 0.5, { vz: 1 }, "power2.out");
  st(land, cRear - land, { skid: 1, travel: 0 }, "power2.out");
  st(land, 0.25, { vz: 0, threat: 0 }, "power2.out");
  st(land + 0.3, 0.5, { lever: 0 }, "sine.inOut"); // down again on the skids: the clock back to veille
  jolt(land, 0.4);

  /* ───────────── « Quatre à bord. Pas un blessé. » ───────────── */
  cut(cRear, null, REAR, { mood: 0, smoke: 0.35, threat: 0, flow: 0, ...LIGHT(-60, 130, 0, 900) });
  path([[cRear, REAR], [t.toverdict, REAR_B]]);
  keyFigure(tl, { at: cRear + 0.06, hideAt: t.toverdict - 0.3, value: 4, count: 0, unit: "à bord", kicker: "Au col", tone: "veille" });
  punch(t.blesse, 0.05);
}
