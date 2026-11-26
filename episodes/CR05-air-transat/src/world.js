// CR05 — Air Transat 236 : the world. This file is the contract between the sets and the acts:
//   · plan.js   where everything stands (no import): the plane, its fuel system, the right nacelle opened, the deck, the world
//   · FIRST     the state of the world on the first frame — the CLOSED list of numbers the acts may move
//   · POSE0     the camera of the first frame, and VIEW: the poses the acts start from (PROVISIONAL: set on grey stubs)
//   · STAGED    what a cut to a place sets (place, site, light) · BENCHED: the maquette at the start of `depuis`
//   · apply     what each number does to the world, every frame (it places the world around the plane — placeOf —, shows one
//               place, writes the gauge of the page: #jauge)
// Three sets, three files (one agent each): avion.js THE A330 (the 023's plane in clay: its fuel system, its right nacelle that
// opens on its two tubes, the RAT, the gear) · piste.js ITS WORLD (the studio floor or the night: Toronto, the Atlantic, Terceira and
// Lajes's runway, the 360° loop, the crash tenders, the slides; and habillage.js, copied from the 023) · cockpit.js THE FLIGHT DECK
// (its own place: the two ECAM screens drawn live, the overhead WING X FEED pushbutton, the two documents on the floor).
// The acts (acte1, acte2, acte2b, acte2c, acte3, fin) only write st / shot / path / cut / chip / tl calls against it.
//
// LE NOIR CHAUD (kit/lib/reconstitution.js): satin clay maquettes, the studio's softbox and an amber spot, ONE part in fault in red
// (`culprit` picks it — plan.js CULPRIT —, `fault` lights it), green = what works (`ok`: the fuel that flows where it should, the
// RAT, the engine that runs), `depuis` 0 → 1 the correction. Never call blocks.js's setMood: recon.setMood(S.depuis) after
// stage.focus, every frame.
//
// THE PLANE STANDS STILL, THE WORLD COMES TO IT (the 023's law). Three numbers say where it is (placeOf):
//   the ground under the wheels   y = −(FUSE.r + GEAR.h) − ALT.depth · alt / ALT.cruise
//   the runway's threshold        x = −ISLAND.far · ahead          (ahead < 0: past the threshold, the plane rolls)
//   the 360° left turn            orbit 0 → 1: the world turns about the plane (yaw) and slides (x, z) — LOOP.r
// Every sky shot moves `ahead` a little, straight ("none"): the plane flies — a still sea is a still plane.
import * as THREE from "three";
import { setupReconstitution, setOk } from "@kit/reconstitution.js";
import { FUSE, GEAR, ENGINES, XFEED, PIPES, BAY, LOOKOUT, DECK, ECAM, OVERHEAD, DOCS, FUEL, BURN, CULPRIT, ALT, ISLAND, LOOP } from "./plan.js";
import { buildAvion } from "./avion.js";
import { buildPiste } from "./piste.js";
import { buildCockpit } from "./cockpit.js";

export const SET = { CIEL: 0, POSTE: 1 };
export const SITE = { STUDIO: 0, TORONTO: 1, ATLANTIQUE: 2 };
/** ≈ the radius of the subjects: sizes the light, the shadows (createStage scale). The nacelle is 520 long, a screen 20. */
export const SIZE = 400;

/** The studio options (docs/recette-agents.md). `dof` on the close-ups only (poses that spread CLOSE); `finish` off: clay has no machining. */
export const LOOK = { dof: 6, air: 0, finish: 0, ...(typeof window !== "undefined" ? window.__SD_KIT : null) };
const CLOSE = { dof: LOOK.dof };
const P = { side: 0, roll: 0, drift: 0.25, dof: 0, shift: 0 };

/* ── WHERE THINGS ARE (pure: the same law apply uses) ── */
/** The ground under the wheels (cm, plane's frame), for a state. */
export const groundOf = (S) => -(FUSE.r + GEAR.h) - (ALT.depth * Math.max(0, S.alt)) / ALT.cruise;
/** The runway's threshold, x in the plane's frame (before the turn). */
export const thresholdOf = (S) => -ISLAND.far * S.ahead;
/**
 * Where the world stands around the plane: { ground, threshold, yaw, x, z }. The world group is turned by `yaw` (radians, about +y)
 * and moved by (x, 0, z); inside it, the ground at `ground` and the threshold at `threshold`. The 360° turn: the loop's centre is
 * LOOP.r to the plane's left (+z); at orbit φ = 2π·orbit the plane, in the world, stands at C + r(−sin φ, 0, −cos φ), heading φ —
 * so the world, in the plane's frame, is Ry(−φ)·T(−p). orbit 0 and 1 are the same place.
 */
export function placeOf(S) {
  const f = 2 * Math.PI * (S.orbit ?? 0), r = LOOP.r;
  const px = -r * Math.sin(f), pz = r - r * Math.cos(f); // the plane in the world (the loop's centre at (0, 0, r))
  const c = Math.cos(-f), s = Math.sin(-f);
  return { ground: groundOf(S), threshold: thresholdOf(S), yaw: -f, x: -(c * px + s * pz), z: -(-s * px + c * pz) };
}
/** The light around a point (fx fy fz: the subject, fs: its size). */
export const lit = ([fx, fy, fz], fs) => ({ fx, fy, fz, fs });
/** A complete pose from a camera point and the point it looks at. */
export function lookFrom(cam, target, o = {}) {
  const dx = cam[0] - target[0], dy = cam[1] - target[1], dz = cam[2] - target[2];
  const d = Math.hypot(dx, dy, dz);
  const r = (v) => Math.round(v * 100) / 100;
  return { ...P, fov: 30, tx: r(target[0]), ty: r(target[1]), tz: r(target[2]), d: r(d), az: r((Math.atan2(dx, dz) * 180) / Math.PI), el: r((Math.asin(dy / d) * 180) / Math.PI), ...o };
}

/** A complete pose around a target: distance, azimuth (0 = the flank +z, −90 = the nose, 180 = the right flank), elevation. */
export const around = ([tx, ty, tz], d, az, el, o = {}) => ({ ...P, fov: 30, tx, ty, tz, d, az, el, ...o });

/* ── POINTS THE ACTS AIM AT (plane's frame, or the deck's for POSTE) ── */
const ENG_L = [ENGINES.x, ENGINES.y, ENGINES.z];
const ENG_R = [ENGINES.x, ENGINES.y, -ENGINES.z];
export const AT = {
  engL: ENG_L, engR: ENG_R, xfeed: XFEED.at, pipes: [-322, -432, -932.2], crack: [-303, -433.6, -931.6], chamber: [-311, -335, -960], bay: BAY.at, lookout: LOOKOUT.at,
  plane: [-200, -150, 0], ewd: ECAM.ewd, sd: ECAM.sd, ecam: [ECAM.sd[0], (ECAM.ewd[1] + ECAM.sd[1]) / 2, 0], overhead: OVERHEAD.xfeed,
  bulletin: DOCS.bulletin, page: DOCS.page, docs: [DOCS.page[0], 0.6, (DOCS.page[2] + DOCS.bulletin[2]) / 2],
};

/** What a cut to a place sets: the place, what stands under the plane, the light. A cut states every other number it changes. */
export const STAGED = {
  nuit: { set: SET.CIEL, site: SITE.ATLANTIQUE, ...lit(AT.plane, 3200) }, //  the plane in the night over the sea
  studio: { set: SET.CIEL, site: SITE.STUDIO, ...lit(AT.plane, 3200) }, //    the maquette on its warm floor (the world hidden)
  toronto: { set: SET.CIEL, site: SITE.TORONTO, ...lit(AT.plane, 3200) }, //  the takeoff over the city lights
  poste: { set: SET.POSTE, site: SITE.STUDIO, ...lit(AT.ecam, 40) }, //        the flight deck on its floor
  docs: { set: SET.POSTE, site: SITE.STUDIO, ...lit(AT.docs, 40) }, //        the two documents on the floor
};

export const FIRST = {
  // THE PLACE and the light: `set` (SET), `site` (SITE: 0 studio · 1 Toronto · 2 the Atlantic; under the plane in CIEL), what the light
  // stands around (fx fy fz) and its size (fs)
  ...STAGED.nuit, ...lit(ENG_L, 520),
  // WHERE THE PLANE IS (placeOf): `alt` TRUE metres (the depth of the ground under it: 10 500 at the first frame, 0 wheels on the
  // runway) · `ahead` the threshold ahead, 0 … 1 of ISLAND.far (≈ 120 km told, 800 m drawn; < 0 past it, rolling; move it straight in
  // every sky shot) · `pitch` degrees (+ nose up) · `bank` degrees (+ the LEFT wing down) · `orbit` the 360° left turn (0 → 1) ·
  // `dawn` 0 night → 1 a low warm band on the horizon (the landing is before sunrise: ≤ 0.3)
  alt: 10500, ahead: 1, pitch: -2, bank: 0, orbit: 0, dawn: 0,
  // THE ENGINES (avion.js): `engL` `engR` 1 running (the fan a blur, the exhaust glowing, the chamber lit when the cowl is open) →
  // 0 dead (cold, the fan windmilling slowly, by time); the fraction is the spool-down
  engL: 0.35, engR: 0,
  // THE FUEL (avion.js; the ECAM reads the same numbers): `fuelL` `fuelR` TONNES in each wing (plan.js FUEL, TANKS.cap) ·
  // `xfeed` the crossfeed valve 0 shut → 1 open (and the overhead pushbutton « ON ») · `pumpsR` the right wing's pumps 1 on → 0 off ·
  // the flows are drawn from these (a tank feeds its engine while its pumps run and the engine burns; the valve open, the LEFT tank
  // also feeds the right engine — dashes along the lines, by time) · `wingcut` the wings' skin opened over the tanks (top and
  // bottom: they are seen from above and from below) · `bodycut` the centre section opened (the crossfeed valve and its line)
  fuelL: 0, fuelR: 0, xfeed: 1, pumpsR: 0, wingcut: 0.6, bodycut: 0,
  // THE RIGHT NACELLE (avion.js): `cowl` its cowl doors lifted off (the core, the chamber, the gearbox, the two tubes) · `rub` the
  // hydraulic flexible shaking against the fuel tube (0 … 1, the amplitude; by time) · `crack` 0 a sound tube → wear marks → 1 the L
  // crack open · `leak` the fuel jetting out of the crack and trailing aft of the nacelle (0 … 1: from a drip to ≈ 13 t/h)
  cowl: 0, rub: 0, crack: 1, leak: 0,
  // THE REST OF THE PLANE (avion.js): `gear` 0 up → 1 down · `tires` the main tyres locked, smoking, worn flat (0 → 1) · `rat` the RAT
  // 0 stowed → 1 out (its door opens, the arm swings down, the propeller turns by time, veille) · `cabin` the windows lit ·
  // `look` a silhouette at the right window over the wing (LOOKOUT), leaning toward it (0 nobody → 1)
  gear: 0, tires: 0, rat: 0, cabin: 1, look: 0,
  // THE WORLD (piste.js): `glide` the amber glide line from the plane down to the island's light (drawn 0 → 1) · `route` the route
  // bending from Lisbon to the Azores (t5, drawn 0 → 1) · `runway` Lajes's lights on (0 → 1, a slow pulse by time) · `trucks` the
  // crash tenders there, beacons turning · `slides` the slides out of the left doors (0 → 1)
  glide: 0, route: 0, runway: 0, trucks: 0, slides: 0,
  // THE FLIGHT DECK (cockpit.js, SET.POSTE): `ecam` the two screens on · `fob` the fuel on board shown on the fuel page (TONNES;
  // the screen writes kg: sourced at the key times only — plan.js FUEL) · `adv` the white « ADV » pulsing on the memo line (0 → 1) ·
  // `caution` the `depuis` alert written in the warning area (0 → 1) · `bulletin` the closed booklet there · `cross` a red band
  // drawn across it (0 → 1) · `page` the procedure page there (its note: culprit 4)
  ecam: 1, fob: 0, adv: 0, caution: 0, bulletin: 0, cross: 0, page: 0,
  // THE PART IN FAULT: `culprit` names it (plan.js CULPRIT: 1 the two tubes and the crack · 2 the crossfeed (valve and line) · 3 the
  // bulletin · 4 the procedure's note · 5 the ECAM's warning area, EMPTY · 6 the two wing tanks, empty; 0 none), `fault` 0 → 1 lights
  // it red · `ok` 0 → 1 what works in green · `depuis` 0 → 1 the correction (light, grid, halo to green; the crossfeed red → green)
  culprit: CULPRIT.tanks, fault: 0.6, ok: 0, depuis: 0,
  // THE PAGE'S GAUGE (#jauge, index.html, written by apply — zone haute, never with a chip): `jauge` shown · `jmode` 0 the burn
  // (t/h: `moteur` one engine's bar with its « 2,5 » mark, `fuite` the leak's bar, red, its ticks at every 2,5 = « cinq moteurs ») →
  // 1 the discrepancy (`ecart` t, the « 3,5 t » mark: past it the alert lights, green)
  jauge: 0, jmode: 0, moteur: 0, fuite: 0, ecart: 0,
};

/** `depuis`: the maquette on the studio floor, from above, its wings and centre opened, the crossfeed open and red (as it failed). */
export const BENCHED = {
  ...STAGED.studio, alt: 120, ahead: 1, pitch: 0, bank: 0, orbit: 0, dawn: 0,
  engL: 0, engR: 0, fuelL: FUEL.kept[0], fuelR: 0, xfeed: 1, pumpsR: 0, wingcut: 1, bodycut: 1,
  cowl: 0, rub: 0, crack: 1, leak: 0, gear: 0, tires: 0, rat: 0, cabin: 0, look: 0,
  glide: 0, route: 0, runway: 0, trucks: 0, slides: 0, ecam: 1, adv: 0, caution: 0, bulletin: 0, cross: 0, page: 0,
  culprit: CULPRIT.xfeed, fault: 1, ok: 0, depuis: 0, jauge: 0,
};

/* The camera. Each pose is complete (nothing is inherited across a cut). PROVISIONAL: set on grey stubs (docs/journal/CR05-architecte.md);
   the decor agents give the poses that frame best in their journals. Built from a camera point and a target (lookFrom). The rule of
   this film (the CR03's lesson): THE SUBJECT FILLS THE FRAME — the plane, the nacelle, the tubes, the screen, the button, the page.
   Plane's frame for CIEL, the deck's frame for POSTE. Part of the frame's WIDTH the subject holds, in the comment. */
export const VIEW = {
  // THE FIRST IMAGE, four candidates (docs/CR05-actes.md « Les candidates ») — 06:26, the left engine dying, the Atlantic below
  // (a) « sous l'aile »: under the left wing, low, front-outboard: the left nacelle ≈ 50 %, its fan slowing; beyond the fuselage the
  //     right nacelle already dark; the wing's lower skin opened on the empty tank (red); the sea at the bottom
  hook: around([-420, -300, 1000], 2300, -38, -16, { fov: 34, shift: 0 }),
  // (b) « la soufflante »: in front of the left engine, low and a little outboard: the intake and its slowing fan ≈ 60 %, the wing above
  face: around([-360, -335, 960], 2200, -68, 4, { fov: 30, shift: 0 }),
  // (c) « la tuyère »: behind and under the left engine: its exhaust going out ≈ 45 %, the wing's trailing edge above, the right one far
  tuyere: around([-150, -340, 960], 1900, 38, -14, { fov: 34, shift: 0 }),
  // (d) « plongée sur l'aile »: above and behind the left wing, looking down: the wing's top opened on its empty tank (red), the nacelle
  //     under its leading edge, its exhaust going out; BELOW, the sea and the cloud deck (never the empty sky)
  ventreHook: around([-200, -250, 1200], 4200, 30, 42, { fov: 34, shift: 0 }),

  // promesse — the whole plane from above, front-left three-quarter: ≈ 90 % (it glides; the sea and the clouds behind it, the glide
  // line ahead) · then higher, the two camps
  avion: around([-200, -150, 0], 15000, -68, 26, { fov: 34, shift: 0 }),
  // promesse (piste.js journal): rear three-quarter, above — the plane low, the glide line climbing to the island at the top
  promesse: around([-9965, -3000, -906], 30000, 88, 30, { fov: 34, shift: 0 }),
  camps: around([-250, -200, -200], 15000, -70, 50, { fov: 34, shift: 0 }),
  // principe — the maquette from above, three-quarter, on its warm floor (studio): wings and centre opened, ≈ 100 % · the valve, close
  dessus: around([-100, -150, 0], 17000, -75, 52, { fov: 34, shift: 0 }),
  vanne: around(XFEED.at, 900, -40, 60, { fov: 30, shift: 0, ...CLOSE }),
  // seuil — the right engine, cowl opened, front-right three-quarter: the chamber and its fuel, ≈ 70 %
  coeur: around([-300, -335, -960], 1300, -150, 8, { fov: 30, shift: 0 }),
  // t1 — the takeoff over Toronto, rear-left three-quarter, low · the right nacelle opened on the studio floor (the plane on its wheels)
  decollage: around([-600, -100, 0], 16000, 40, 22, { fov: 34, shift: 0 }),
  nacelle: around([-320, -380, -940], 1500, -140, 5, { fov: 30, shift: 0 }),
  // t2 — very close in the right nacelle: the two tubes touching ≈ 90 % (the crack at the centre)
  tuyaux: around([-305, -433, -932], 95, -125, -35, { fov: 30, shift: 0, ...CLOSE }),
  // t3, t4 — THE DECK (POSTE): the two screens ≈ 85 % · the memo line close · the overhead pushbutton, looking up
  ecran: around(AT.ecam, 140, 62, 16, { fov: 30, shift: -40, ...CLOSE }),
  memo: around([-82, 122.5, -5.6], 34, 60, 4, { fov: 30, shift: 0, ...CLOSE }),
  plafond: around([-31.5, 179, -8.5], 95, 70, -40, { fov: 30, shift: 0, ...CLOSE }),
  // the fuel page alone · the two wings on it · each document alone (cockpit.js journal)
  carbu: around(AT.sd, 80, 64, 3, { fov: 30, shift: -60, ...CLOSE }),
  ailes: around([-82, 99, 0], 62, 64, 3, { fov: 30, shift: 0, ...CLOSE }),
  bulletin: around(AT.bulletin, 78, 16, 60, { fov: 30, shift: -40, ...CLOSE }),
  page: around([60, 0.3, 28], 76, 16, 62, { fov: 30, shift: -40, ...CLOSE }),
  // t4, defaut — the plane from above (night), close on the centre and the right wing: the flow through the valve to the crack ≈ 100 %
  fuite: around([-200, -200, -300], 9000, -60, 55, { fov: 34, shift: 0 }),
  // t5 — the turn: front-left, above, the plane banked ≈ 90 % · outside the RIGHT side over the wing: the lit window, the dark wing,
  // the red trail behind the right nacelle
  virage: around([-200, -150, 0], 15000, -60, 35, { fov: 34, shift: 0 }),
  // t5: the line bending toward the Azores, rear-left, high (from VIEW.virage the lines run behind the camera)
  route: around([-6000, 1150, -3860], 30000, 59.7, 31.9, { fov: 34, shift: 0 }),
  hublot: around([-420, 25, -268], 320, 160, 8, { fov: 30, shift: 0 }),
  // the trail alone, behind the right nacelle (the window does not read past ≈ 9 m: two shots) — avion.js journal
  trainee: around([500, -450, -960], 5500, 140, 18, { fov: 34, shift: 0 }),
  // the crack alone, very close
  fissure: around([-303, -434, -932], 40, -160, -50, { fov: 30, shift: 0, ...CLOSE }),
  // the valve, wide
  vanneLarge: around(XFEED.at, 2500, -60, 50, { fov: 34, shift: 0 }),
  // t6 — the right nacelle from the front, its glow dying ≈ 60 % · under the belly: the RAT's bay, the RAT unfolding ≈ 50 %
  droite: around(ENG_R, 2600, -125, -6, { fov: 30, shift: 0 }),
  ventre: around([-850, -400, 95], 1500, -40, -25, { fov: 30, shift: 0 }),
  // t7 — behind and above the plane, the island ahead and the loop on the sea: the plane ≈ 45 % in front, the island beyond ·
  // on the runway, low, ahead-left: the plane over the threshold ≈ 80 % · the main gear close, its tyres
  tour: around([-9000, -3000, 0], 22000, 90, 16, { fov: 34, shift: 0 }),
  // t7: the loop on the sea, from above (cut to it: orbit turns the world; never orbit 0 → 1 in under 3 s in VIEW.tour)
  boucle: around([0, -13500, 12000], 42000, 180, 60, { fov: 38, shift: 0 }),
  seuil: around([-300, -300, 0], 7000, -50, 3, { fov: 34, shift: 0 }),
  pneus: around([150, -500, 530], 1700, -15, 3, { fov: 30, shift: 0 }),
  // issue — at runway height, front-left three-quarter: the plane stopped ≈ 90 %, the tenders round it, the slides
  arret: around([-200, -250, 0], 11000, -55, 10, { fov: 34, shift: 0 }),
  // issue: the slides out of the left doors
  toboggans: around([-600, -350, 900], 6500, -35, 14, { fov: 34, shift: 0 }),
  // defaut, depuis — the two documents on the floor in front of the deck (POSTE) ≈ 80 %
  docs: around(AT.docs, 190, 16, 62, { fov: 30, shift: -50 }),
  couverture: around([-300, -330, 960], 3100, -47, -22, { fov: 34, shift: 120 }),
};
/** The first frame: (b) « la soufflante » chosen on the board of four on the real decors (22/11). Sharp. */
export const POSE0 = { ...VIEW.face, drift: 0 }; // board .cache/planches/CR05/image0/image0b.jpg: (b) « la soufflante », el 4 (the clouds streaming below)

/* ── THE PAGE'S GAUGE (index.html #jauge), written only when it changes ── */
function writers() {
  const $ = (id) => (typeof document !== "undefined" ? document.getElementById(id) : null);
  const g = $("jauge"), mot = $("j-mot"), fui = $("j-fuite"), val = $("j-val"), unit = $("j-unit"), note = $("j-note");
  const last = {};
  const set = (k, v, fn) => {
    if (last[k] === v) return;
    last[k] = v;
    fn(v);
  };
  const r2 = (v) => Math.round(v * 100) / 100;
  const pc = (v) => `${(100 * Math.max(0, Math.min(BURN.max, v))) / BURN.max}%`;
  return (S) => {
    if (!g) return;
    set("o", r2(S.jauge), (v) => (g.style.opacity = String(v)));
    if (S.jauge <= 0.001) return;
    const m = S.jmode >= 0.5 ? "ecart" : "debit";
    set("m", m, (v) => (g.dataset.mode = v));
    if (m === "debit") {
      const a = Math.round(S.moteur * 10) / 10, b = Math.round(S.fuite * 10) / 10;
      set("a", a, (v) => (mot.style.width = pc(v)));
      set("b", b, (v) => (fui.style.width = pc(v)));
      set("n", Math.min(5, Math.floor((b + 0.05) / BURN.engine)), (v) => (g.dataset.ticks = String(v)));
      set("v", b > 0.05 ? b : a, (v) => (val.textContent = v.toFixed(1).replace(".", ",")));
      set("u", b > 0.05 ? "t/h · la fuite" : "t/h · un moteur", (v) => (unit.textContent = v));
      set("t", "au plus fort, vers 05:30", (v) => (note.textContent = v));
    } else {
      const e = Math.round(S.ecart * 10) / 10;
      set("a", e, (v) => (mot.style.width = pc(v)));
      set("b", 0, (v) => (fui.style.width = "0%"));
      set("v", e, (v) => (val.textContent = v.toFixed(1).replace(".", ",")));
      set("u", "t d'écart", (v) => (unit.textContent = v));
      set("t", "brûlé + reste, contre le plein du départ", (v) => (note.textContent = v));
      set("al", e >= BURN.alert - 0.05 ? "1" : "0", (v) => (g.dataset.alert = v));
    }
  };
}

export function buildWorld(stage) {
  const { scene } = stage;
  const recon = setupReconstitution(stage, { floor: 0 });
  const avion = buildAvion();
  const piste = buildPiste({ plane: avion.group });
  const cockpit = buildCockpit();
  scene.add(avion.group, piste.group, cockpit.group);
  const faultAt = new THREE.Vector3();
  const write = writers();
  const owner = (c) =>
    c === CULPRIT.pipes ? avion.A.crack : c === CULPRIT.xfeed ? avion.A.xfeed : c === CULPRIT.tanks ? avion.A.tankL :
    c === CULPRIT.bulletin ? cockpit.A.bulletin : c === CULPRIT.note ? cockpit.A.note : c === CULPRIT.alarm ? cockpit.A.warn : null;

  return {
    avion, piste, cockpit,
    /** Every frame (and several times per frame: it depends on S and `time` only — no allocation). */
    apply(S, time) {
      const px = stage.pixelScale();
      setOk(S.ok ?? 0); // before the sets' update: their setAlarm reads it
      const sky = Math.round(S.set) === SET.CIEL;
      const site = Math.round(S.site);
      const place = placeOf(S);
      avion.group.visible = sky;
      piste.group.visible = sky;
      cockpit.group.visible = !sky;
      if (sky) {
        avion.update(S, time, px);
        piste.update(S, place, time, px);
      } else cockpit.update(S, time, px);
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      // the floor: the studio's (site 0) under the maquette, or the deck's; none in the night (the sea is piste.js's)
      const floorY = sky ? place.ground : DECK.floor;
      const onFloor = !sky || site === SITE.STUDIO;
      // the halo under the part in fault, on the floor under it (none in the night: no floor)
      const c = Math.round(S.culprit);
      const o = c > 0 ? owner(c) : null;
      if (o && onFloor && o.parent?.visible !== false) {
        o.getWorldPosition(faultAt);
        const heal = c === CULPRIT.xfeed ? S.depuis : 0;
        recon.halo({ at: [faultAt.x, floorY + 0.8, faultAt.z], r: sky ? 900 : 18, amount: 0.5 * Math.max(S.fault, heal), k: heal });
      } else recon.halo({ amount: 0 });
      recon.setMood(S.depuis); // after stage.focus: the light re-aims
      if (recon.floor) {
        recon.floor.visible = onFloor;
        recon.floor.position.y = floorY + 0.02;
      }
      const d = stage.pose?.d ?? stage.cam.d;
      if (scene.fog) scene.fog.density = sky ? 0.45 / Math.max(60000, d * 2.4) : 0.0006;
      write(S);
    },
  };
}

export { FUEL, BURN, CULPRIT };
