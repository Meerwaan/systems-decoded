// 01 · MENACE — from the first frame to `tobench` (22.06). Three shots, two cuts (docs/051-actes.md, « ## acte1.js »;
// docs/051-actes-maj.md first).
//
// THE HOOK, one move. The first frame (POSE0 / FIRST): at the ice's level, past the trapped ship's X-ray hull, the
// icebreaker on the horizon, the signal glow behind both. The floes close on the hull from frame 1 (`close` 0.55 →
// 0.85 on « referme », the punch there). On « Même le brise-glace venu te chercher… » the camera cranes up and
// sideways off the trapped ship (it slides out at the bottom-left) and the lens closes on the icebreaker — the long
// lens of someone stuck looking at the help that comes: it moves (`run`, the camera rides with the ice), its channel
// open behind; « …reste coincé » : it settles, the channel closes.
// CUT 1 (matched on the bow we were looking at): the bow in profile at the ice's level, the sea seen through
// (`bowWater`): the ice files by, the plate bends under the stem and breaks (« casse », punch) — no blow; the blocks
// turn on edge and slide under the hull (« sans la frapper »). On « Alors » the camera pulls back by ratio and climbs
// to the icebreaker stopped in the pack, closed all round (« qui l'a bloqué ? », punch).
// CUT 2 (from the ship caught to « ton navire »): the trapped ship's deck, its glass people (`apart` → 11 000 on this
// cut: only the trapped ship is in the frame, the icebreaker beyond the fog). One path from there to the end: along
// the deck, down to its port flank where the plates press (« pressent », punch), up by ratio to the map (the line
// unrolls on « dizaine »), across the map to the icebreaker's beacon (« qui se serre »), and the dive onto its bow,
// VIEW.bow, where act 2 cuts to the bench (« Alors… »: the field's lines go down, the time stops).
import { setAct } from "@kit/overlay.js";
import { POSE0, VIEW, SET, STAGED, shokAt } from "./world.js";
import { APART } from "./plan.js";

const P = { fov: 28, side: 0, roll: 0, drift: 0.3, dof: 0 };

/* ── the hook (the trapped ship at APART.hook; the camera rides with the ice: tz + run × 100) ── */
// POSE0 pushed in and a little lower
const PUSH = { ...POSE0, d: 8840, el: 5, fov: 38 };
// trucks 30 m to the right of the trapped ship, 18 m up (the ice-patch round the icebreaker seen edge-on), aimed at the icebreaker 1.2 km away through a long lens:
// the target is 82 m down the line of sight (constant d: the move stays a crane + pan, it never flies)
const LONG = { tx: -7212, ty: 1712, tz: -116015, d: 8240, az: -176.35, el: 0.61, fov: 18, shift: 150, side: 0, roll: 0, drift: 0, dof: 0 };
const RUN_A = 25; // m, the icebreaker going (the ice slides by): on « venu te chercher »
const RUN_B = 28.9; // …and settling on « coincé »

/* ── cut 1: the bow in profile, then up to the icebreaker stopped ── */
// wide enough for the whole bow and the plate under the stem, low in the frame (clear of the header)
const SIDE0 = { ...P, tx: 0, ty: 400, tz: -4500, d: 21000, az: -116, el: 6, fov: 30, shift: -70 };
// a slow push onto the stem while the plate bends and splits (6 → 9 s keeps moving)
const SIDE1 = { tz: -5000, d: 17500, az: -107, el: 5, shift: -60 };
const HIGH = { ...VIEW.high };

/* ── cut 2: the trapped ship at APART.real, then the map, then the dive ── */
const [SX, SY, SZ] = shokAt(APART.real, 0); // its deck centre
// its bow points (−0.766, −0.643) in x, z (yaw 50); its port side faces az −40
const DECK0 = { ...P, tx: SX - 300, ty: 600, tz: SZ - 250, d: 9500, az: -44, el: 26, fov: 36, shift: 100 };
const DECK1 = { tx: SX - 766, ty: 600, tz: SZ - 643, d: 8500, az: -54, el: 23 };
// its port side, the whole hull against the pack: the signal contact line and the blocks pressing along it
const FLANK0 = { tx: SX - 600, ty: 100, tz: SZ, d: 18000, az: -30, el: 30, fov: 34, shift: 80 };
const FLANK1 = { d: 15500, az: -36, el: 25 };
const RISE = { tx: SX, ty: 0, tz: SZ, d: 160000, az: -112, el: 50, fov: 40, shift: 100 };
const MAP = { tx: -1300, ty: 0, tz: -550000, d: 2400000, az: -140, el: 75, fov: 50, shift: 120 };
const MAP1 = { d: 2200000, az: -143 };
const OVER = { tx: 0, ty: 0, tz: -2500, d: 1300000, az: -140, el: 72, fov: 44, shift: 120 };
const BOW = { ...VIEW.bow };

export default function acte1({ D }) {
  const { tl, st, cut, chip, punch, path } = D;
  const t = D.times({
    choc: "choc", navire: "navire", meme: "meme", coince: "coince", promesse: "promesse", casse: "promesse:casse",
    metre: "metre", frapper: "frapper", alors: "promesse:Alors", bloque: "bloque", scene: "scene", passagers: "passagers",
    plaques: "plaques", pressent: "pressent", arrive: "arrive", dizaine: "dizaine", serre: "serre1", ouvre: "ouvre",
    tobench: "tobench",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /* ── 0 → promesse: the hook, one move ── */
  // « La glace se referme sur ton navire » : the floes close from frame 1 — fast first, then they press
  st(0, t.choc, { close: 0.9 }, "power3.out");
  st(t.choc, t.meme - t.choc, { close: 0.93 }, "sine.inOut");
  punch(t.choc, 0.06);
  // « Même le brise-glace venu te chercher… » : it goes (the ice slides by), its channel open behind
  st(t.meme, t.coince - t.meme, { run: RUN_A }, "none");
  // « …reste coincé » : it settles, the channel closes behind it
  st(t.coince, t.promesse - 0.12 - t.coince, { run: RUN_B }, "power2.out");
  st(t.coince, 0.9, { wake: 0 }, "power2.out");
  const ride = (pose, run) => ({ ...pose, tz: pose.tz + run * 100 });
  // a clean cut a few frames before « Même » (matched on the icebreaker on the horizon): the crane past the X-ray
  // hull read as a jolt at 3.3 s
  const cA = t.meme - 0.1;
  path([
    [0, POSE0],
    [cA, PUSH],
  ], { from: "go" });
  cut(cA, null, ride({ ...LONG, fov: 15.5 }, 0));
  path([
    [cA, ride({ ...LONG, fov: 15.5 }, 0)],
    [t.coince, ride(LONG, RUN_A)],
    [t.promesse - 0.12, ride({ ...LONG, fov: 16.5 }, RUN_B)],
  ], { from: "go" });
  chip("chip-brise", null, 96, 470, t.meme + 0.4, t.promesse - 0.4);

  /* ── cut 1: « Pourtant, il casse un mètre de glace… sans la frapper. » ── */
  const c1 = t.promesse - 0.12;
  cut(c1, SET.ICE, SIDE0, {
    ...STAGED, shok: 1, apart: APART.hook, close: 0.9, wake: 1, run: RUN_B, bend: 0, crack: 0, tumble: 0, crush: 0,
    bowWater: 1, prop: 0.7, mood: 1, fx: 0, fy: 150, fz: -5000, fs: 4000,
  });
  // the ice files by (≈ 4.3 m/s), then the icebreaker is held
  const vRun = 4.3;
  const tHold = t.alors - 0.5;
  st(c1, tHold - c1, { run: RUN_B + vRun * (tHold - c1) }, "none");
  st(tHold, 1.5, { run: RUN_B + vRun * (tHold - c1) + (vRun * 1.5) / 2 }, "power2.out");
  // the stem lays on the plate: it bends… and on « casse » it splits
  st(c1 + 0.12, t.casse - c1 - 0.12, { bend: 1 }, "sine.inOut");
  st(t.casse + 0.1, 0.8, { crack: 1 }, "power1.out");
  punch(t.casse, 0.06);
  chip("chip-metre", null, 96, 470, t.metre, t.alors - 0.2);
  // « sans la frapper » : no blow, the blocks turn on edge and go under the hull
  st(t.frapper - 0.6, t.bloque - t.frapper, { tumble: 1 }, "sine.inOut");
  // « Alors ce jour-là, qui l'a bloqué ? » : up and back, the pack tight all round
  st(t.alors, 2.0, { close: 1 }, "sine.inOut");
  st(t.alors, t.scene - t.alors, { fy: 300, fz: -1000, fs: 15000 }, "sine.inOut");
  punch(t.bloque, 0.06);
  path([
    [c1, SIDE0],
    [t.alors, SIDE1],
    [t.scene - 0.12, HIGH],
  ], { from: "go" });

  /* ── cut 2: « 52 passagers à bord, en Antarctique. » … to the bow ── */
  const c2 = t.scene - 0.12;
  cut(c2, SET.ICE, DECK0, {
    ...STAGED, apart: APART.real, run: 0, shok: 1, crowd: 1, close: 0.8, wake: 0, bend: 0, crack: 0, tumble: 0,
    bowWater: 0, prop: 0.3, line: 0, mood: 1, fx: SX, fy: 600, fz: SZ, fs: 12000,
  });
  chip("chip-navire", null, 96, 470, t.passagers, t.plaques - 0.3);
  // « Les plaques se pressent contre ta coque » : the pack shuts on the hull, the contact turns signal
  st(t.plaques, 1.1, { close: 1 }, "sine.out");
  st(t.plaques, 1.0, { fx: FLANK0.tx, fy: 100, fz: FLANK0.tz, fs: 6000 }, "sine.inOut");
  punch(t.pressent, 0.06);
  // « Un brise-glace arrive : une dizaine de kilomètres à ouvrir… » : up to the map, the line unrolls from the bow
  const tMap = t.dizaine + 1.3;
  st(t.arrive, tMap - t.arrive, { fx: -1300, fy: 0, fz: -550000, fs: 600000 }, "sine.inOut");
  st(t.dizaine + 0.1, 1.2, { line: 1 }, "sine.inOut");
  chip("chip-distance", null, 96, 470, t.dizaine + 0.9, t.serre - 0.2);
  // « …dans une glace qui se serre. » : across to the icebreaker's beacon, then the dive onto its bow
  const tOver = t.serre + 0.05;
  st(t.serre - 0.15, 0.4, { line: 0 }, "power2.in");
  st(tOver, t.tobench - tOver, { fx: 0, fy: 300, fz: -1000, fs: 15000 }, "sine.inOut");
  // « Alors… » : the time stops, the field's lines go down — the solid icebreaker alone
  st(t.ouvre, 0.5, { shell: 0.5 }, "sine.inOut");
  path([
    [c2, DECK0],
    [t.plaques - 0.3, DECK1],
    [t.pressent + 0.5, FLANK0],
    [t.arrive - 0.1, FLANK1],
    [t.dizaine + 0.2, RISE],
    [tMap, MAP],
    [t.serre - 0.7, MAP1],
    [tOver, OVER],
    [t.tobench - 0.3, BOW], // settles on « Alors… »: the time stops
  ], { from: "go", to: "rest" });
}
