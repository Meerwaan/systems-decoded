// 02 · AUTOPSIE — `tobench` → `torepos`, on the bench. docs/058-actes.md (« acte2.js »), docs/058-actes-maj.md.
//
// The ball against the passer's boot (act 1's last picture, VIEW.pass) stands on the bench at the same place of the
// picture (benchCut): « Alors… on l'ouvre. » — on « on » it comes apart, glass turning solid, and the camera pulls
// back round it to the whole exploded crown. The kicker's boot swings in from the top left and strikes the lifted
// panel on « frappe » (the envelope); under the knock the crown opens wide, and the front of the acceleration runs
// from that panel through the bladder to the centre, where the sensor flares on « centre ». « Et là, suspendu… » — a
// dive to the module hanging on its eight filaments; it lights up on « capteur ». The camera pulls back to the trace
// over the ball: it scrolls, and on « cinq cents » the story clock runs one second (the header's counter climbs 500).
// « Pourquoi lui ? » — the trace stops, the ball shuts, the clock goes back to just before the pass; « La règle juge
// l'instant de la passe » — the boot strikes the whole ball, the header lands on T 0,000 veille on « passe ».
// « Les caméras… » — a cut to the tracking camera on its mast, close; the camera follows its cone down to the floor of
// the strobe, where the runner's first image appears on « images »; the second on « deux » — the runner seen whole —,
// then a dive to the two toes: the signal arrow on « seize »; the ten samples of the sensor between them on « dix »,
// the fifth one on the line. Act 3 cuts to the stadium from there.
//
// Labels: this act's own ids, suffixed -b (docs/journal/058-acte2.md, « À changer ailleurs »: the lines of index.html).
// Until index.html carries them, `ensureChips` adds them to the page from the same list — the same text, the same tone.
import * as THREE from "three";
import { setAct } from "@kit/overlay.js";
import { benchCut } from "@kit/blocks.js";
import { SET, HOME, VIEW, BENCHED } from "./world.js";
import { LAB, KICK_DIR } from "./plan.js";

/* ── the labels of the act (id → tone, text) ── */
const CHIPS = {
  "chip-pied-b": ["ink", "<b>Pied</b>"],
  "chip-enveloppe-b": ["ink", "<b>Enveloppe</b>"],
  "chip-vessie-b": ["ink", "<b>Vessie</b>"],
  "chip-suspension-b": ["ink", "<b>Suspension</b>"],
  "chip-inertiel-b": ["veille", "<b>Capteur inertiel</b>"],
  "chip-500-b": ["veille", "<b>500 fois par seconde</b>"],
  "chip-instant-b": ["veille", "<b>Instant de la passe</b>"],
  "chip-camera-b": ["veille", "<span>Caméra</span><b>50 images par seconde</b>"],
  "chip-image1-b": ["ink", "<b>Image 1</b>"],
  "chip-image2-b": ["ink", "<b>Image 2</b>"],
  "chip-attaquant-b": ["ink", "<b>Attaquant</b>"],
  "chip-16-b": ["signal", "<span>Environ</span><b>16 centimètres</b>"],
  "chip-dix-b": ["veille", "<span>Capteur</span><b>10 mesures</b>"],
};
function ensureChips() {
  const root = document.getElementById("root");
  const before = document.getElementById("callouts");
  for (const [id, [tone, html]] of Object.entries(CHIPS)) {
    if (document.getElementById(id)) continue;
    const n = document.createElement("div");
    n.id = id;
    n.className = "chip chip--live";
    n.style.color = `var(--${tone})`;
    n.innerHTML = html;
    root.insertBefore(n, before);
  }
}

/* ── the poses (the bench: the ball on the origin, its centre at BALL.r) ── */
const P0 = { side: 0, roll: 0, drift: 0, dof: 0 };
// the exploded crown, the kicker's leg in the frame (journal model.js: VIEW.exploded with tx −8, d 190)
// The cut: the ball where act 1 leaves it, seen from the same side of the ball. In the stadium the ball rides turned
// to its kick (world.js: KICK_YAW about y), on the bench it is not: the camera turns by as much, and aims at the ball's
// centre (on the bench it stands at LAB.ball, not on the origin) — the panels do not jump on the cut.
const YAW = (Math.atan2(-KICK_DIR[2], KICK_DIR[0]) * 180) / Math.PI;
const CUT_VIEW = { ...VIEW.pass, az: VIEW.pass.az - YAW };
const CUT_ORIGIN = [HOME[0] - LAB.ball[0], HOME[1] - LAB.ball[1], HOME[2] - LAB.ball[2]];
// the exploded crown, the kicker's leg in the frame (journal model.js: VIEW.exploded with tx −8, d 190)
const EXPL = { ...VIEW.exploded, tx: -8, d: 210, shift: 60, dof: 0 };
const EXPL_B = { ...EXPL, az: -47, el: 18, d: 200 };
const EXPL_C = { ...EXPL, tx: -4, az: -54, el: 17, d: 185 };
// the sensor on its suspension (ball open), then a slow turn round it
const SENSOR = VIEW.sensor;
const SENSOR_B = { ...VIEW.sensor, az: -46, el: 9, d: 38 };
// the cut into it (retouche: the 1-s dive from the crown was a jolt, qa 27.9 at 23.8): a little wider, then a slow push
const SENSOR_IN = { ...VIEW.sensor, az: -32, el: 13, d: 56 };
// the trace over the open ball (it rose 10 cm with it), the sensor below it
const TRACE = { tx: 0, ty: 36, tz: 0, d: 185, az: -40, el: 8, fov: 28, shift: 30, ...P0 };
const TRACE_B = { ...TRACE, az: -34, d: 175 };
// the cut back out of the sensor (retouche: the 1.4-s pull-back d 38 → 185 was a jolt, qa 27.4 at 27.1), then it drifts
const TRACE_IN = { ...TRACE, ty: 26, az: -44, d: 170 };
// the ball shutting, the kicker coming back on its left
const SHUT = { tx: -6, ty: 15, tz: 0, d: 160, az: -24, el: 6, fov: 28, shift: 150, ...P0 };
// the boot on the whole ball: the ball inside the frame, clear of the buttons (VIEW.kick wider, aimed nearer the ball)
const KICK = { ...VIEW.kick, tx: -3, d: 150, shift: 90 };
const KICK_B = { ...KICK, az: -10, d: 140 };
// the tracking camera on its mast (its lens on the origin of its group, LAB.cam), three-quarter front from below — it
// looks down ≈ 60° toward +x −z (az ≈ 138 from its lens): the lens a lit ellipse, the box behind it, its cone leaving
// down to the right toward the strobe; low enough to stay under the label of the top zone (retouche: in profile, az 54,
// it was a dark plate seen edge on)
const BOX = { tx: -128, ty: 290, tz: -45, d: 470, az: 84, el: -14, fov: 28, shift: -190, ...P0 };
const BOX_B = { ...BOX, az: 77, el: -10, d: 452, shift: -170 };
// down the cone: the floor of the strobe and the runner whole at its foot
const RUN = { tx: LAB.strobe[0], ty: 85, tz: LAB.strobe[2], d: 920, az: 46, el: 6, fov: 28, shift: 160, ...P0 };
const RUN_B = { ...RUN, az: 40, d: 880 };
// the two toes, the line, the arrow, the ten samples (VIEW.strobe, a little closer)
// low over the floor (el 8, not 14): the glass boot of image 2 lies along the arrow instead of filling the top left
// (retouche)
const STROBE = { ...VIEW.strobe, ty: 4, d: 100, el: 8, shift: 90, dof: 0 };
const STROBE_B = { ...STROBE, az: 4, el: 7, d: 93 };

export default function acte2({ D, world }) {
  const { tl, st, shot, chip } = D;
  const H = world.hero.A;
  const L = world.lab.A;
  const t = D.times({
    ouvre: "ouvre", tobench: "tobench", explode: "explode",
    pied: "eclate:pied", frappe: "eclate:frappe", enveloppe: "eclate:l'enveloppe", ballon: "eclate:ballon",
    accelere: "eclate:accélère", jusque: "eclate:jusqu'en", centre: "eclate:centre", etla: "eclate:Et",
    suspendu: "eclate:suspendu", capteur: "eclate:capteur", il: "eclate:Il", mesure: "eclate:mesure",
    cinq: "eclate:500", eclateEnd: "eclate$",
    toprincipe: "toprincipe", juge: "principe:juge", passe: "principe:passe",
    cameras: "principe:caméras", images: "principe:images", parsec: "principe:seconde", deux: "principe:deux",
    attaquant: "principe:attaquant", seize: "principe:16", lecapteur: "principe:capteur", dix: "principe:dix",
    souvent: "principe:souvent", torepos: "torepos",
  });
  setAct(tl, 2, t.ouvre);
  ensureChips();
  // the runner's chest on the second image (the strobe stands still: a point of the world)
  const RUNNER = new THREE.Vector3(LAB.strobe[0] + LAB.stride / 2, 112, LAB.strobe[2]);

  /* ───────────── « …on l'ouvre. » — the same picture, the bench under it; it comes apart on « on » ───────────── */
  const pose = benchCut(D, { at: t.tobench, set: SET.BENCH, view: CUT_VIEW, origin: CUT_ORIGIN,
    state: { ...BENCHED, xray: 0.6, heart: 1.4, squash: 0.45, fx: 0, fy: 14, fz: 0, fs: 40 } });
  st(t.explode, 0.3, { squash: 0 }, "power2.out");
  st(t.explode, 1.5, { explode: 0.6 }, "sine.inOut"); // the crown rises as the camera backs off: never into the header
  st(t.explode + 0.05, 0.55, { xray: 0 }, "sine.inOut");
  st(t.explode, 1.4, { fx: -6, fy: 21, fs: 46 }, "sine.inOut");
  // ≈ 80° round the ball in 1.7 s (the crown is built to be seen from VIEW.exploded's side)
  shot(t.explode, t.pied + 0.1 - t.explode, EXPL, "sine.inOut", pose.d);

  /* ───────────── « Le pied frappe l'enveloppe. » ───────────── */
  st(t.pied - 0.45, 0.35, { kicker: 1 }, "sine.out");
  st(t.pied - 0.02, t.frappe + 0.02 - (t.pied - 0.02), { kick: 1 }, "power2.in");
  st(t.frappe + 0.02, 0.7, { explode: 1 }, "power3.out");
  D.jolt(t.frappe + 0.02, 0.35);
  shot(t.pied + 0.1, t.ballon - (t.pied + 0.1), EXPL_B, "sine.inOut");
  chip("chip-pied-b", L.kickToe, -190, -112, t.frappe, t.accelere - 0.1);
  chip("chip-enveloppe-b", H.panel, -70, 64, t.enveloppe, t.etla - 0.2);

  /* ───────────── « Tout le ballon accélère, jusqu'en son centre. » ───────────── */
  st(t.accelere, t.centre - t.accelere, { wave: 0.7 }, "none");
  st(t.centre, 0.3, { heart: 1.8 }, "power2.out");
  shot(t.ballon, t.etla - 0.1 - t.ballon, EXPL_C, "sine.inOut");
  chip("chip-vessie-b", H.bladder, 44, -34, t.jusque, t.etla - 0.2);

  /* ───────────── « Et là, suspendu… le capteur inertiel. » ───────────── */
  st(t.etla, 0.9, { wave: 1 }, "sine.inOut");
  st(t.etla + 0.1, 0.5, { kicker: 0 }, "sine.in");
  st(t.etla + 0.7, 0.1, { kick: 0 }, "none"); // drawn back while unseen: he kicks again on « passe »
  st(t.etla, 1.0, { fx: 0, fy: 21, fs: 18 }, "sine.inOut");
  D.cut(t.etla - 0.1, null, SENSOR_IN); // a cut into the module, a few frames before « Et là »
  shot(t.etla - 0.1, t.suspendu + 0.15 - (t.etla - 0.1), SENSOR, "sine.inOut");
  shot(t.suspendu + 0.15, t.il - 0.1 - (t.suspendu + 0.15), SENSOR_B, "sine.inOut");
  chip("chip-suspension-b", H.suspension, 48, -118, t.suspendu, t.il - 0.3); // gone before the cut back to the trace
  st(t.capteur - 0.05, 0.4, { heart: 2.0 }, "power2.out");
  D.punch(t.capteur, 0.06);
  chip("chip-inertiel-b", H.sensor, -205, 230, t.capteur, t.il - 0.3); // gone before the cut back to the trace

  /* ───────────── « Il mesure chaque mouvement, 500 fois par seconde. » ───────────── */
  st(t.il, 0.4, { trace: 1 }, "sine.out");
  st(t.mesure, 0.3, { stream: 1 }, "sine.inOut");
  st(t.il, 1.2, { fx: 0, fy: 30, fs: 44 }, "sine.inOut");
  D.cut(t.il - 0.1, null, TRACE_IN); // back out of the sensor on a cut, a few frames before « Il mesure »
  shot(t.il - 0.1, t.cinq - (t.il - 0.1), TRACE, "sine.inOut");
  shot(t.cinq, t.toprincipe - t.cinq, TRACE_B, "sine.inOut");
  st(t.cinq, t.eclateEnd - t.cinq, { clock: 1 }, "none");
  chip("chip-500-b", null, 96, 470, t.cinq, t.toprincipe);

  /* ───────────── « Pourquoi lui ? » — the trace stops, the ball shuts, back to just before the pass ───────────── */
  st(t.toprincipe, 0.25, { stream: 0 }, "sine.out");
  st(t.toprincipe + 0.1, 0.6, { trace: 0, heart: 1.0 }, "sine.inOut");
  st(t.toprincipe + 0.06, 0.85, { explode: 0, clock: -0.3 }, "sine.inOut");
  st(t.toprincipe + 0.4, 0.4, { kicker: 1 }, "sine.out");
  st(t.toprincipe, 1.2, { fx: -10, fy: 13, fs: 50 }, "sine.inOut");
  shot(t.toprincipe, t.juge - 0.2 - t.toprincipe, SHUT, "sine.inOut", TRACE_B.d);

  /* ───────────── « La règle juge l'instant de la passe. » — the clock lands on the contact ───────────── */
  shot(t.juge - 0.2, t.passe - (t.juge - 0.2), KICK, "sine.inOut");
  st(t.juge, t.passe - t.juge, { kick: 1, clock: 0 }, "none");
  st(t.passe - 0.02, 0.1, { squash: 0.5 }, "power2.out");
  shot(t.passe, t.cameras - 0.3 - t.passe, KICK_B, "sine.inOut");
  chip("chip-instant-b", H.contact, -250, -150, t.passe, t.cameras - 0.36);

  /* ───────────── « Les caméras filment 50 images par seconde : » — the camera on its mast, then its cone ───────────── */
  const tCam = t.cameras - 0.28; // the cut, a few frames before « Les caméras »
  // the ball stays on the bench, beside the strobe: glass and dim, it does not take the eye from the runner
  D.cut(tCam, SET.BENCH, BOX, { ...BENCHED, clock: 0, kicker: 0, kick: 0, lab: 1, xray: 0.6, heart: 0.15, pool: 0, grid: 0.12,
    fx: -128, fy: 296, fz: -40, fs: 130 });
  shot(tCam, 0.6, BOX_B, "sine.inOut");
  shot(tCam + 0.6, t.images + 0.25 - (tCam + 0.6), RUN, "sine.inOut", BOX_B.d);
  st(tCam + 0.6, t.images - (tCam + 0.6), { fx: LAB.strobe[0], fy: 90, fz: LAB.strobe[2], fs: 300 }, "sine.inOut");
  chip("chip-camera-b", null, 96, 462, t.cameras, t.deux - 0.15);
  // image 1 and the camera's flash over ≈ 18 frames (in 0.3 s the flash rose and fell in five: qa saw a jump at 34.03)
  st(t.images - 0.15, 0.9, { frames: 0.5 }, "power2.out");
  chip("chip-image1-b", L.toeA, -196, -34, t.images + 0.1, t.attaquant + 0.55);
  shot(t.images + 0.25, t.attaquant + 0.2 - (t.images + 0.25), RUN_B, "sine.inOut");

  /* ───────────── « entre deux, un attaquant lancé avance d'environ 16 centimètres. » ───────────── */
  st(t.deux - 0.04, 0.3, { frames: 0.75 }, "power1.out");
  chip("chip-image2-b", L.toeB, 34, -34, t.deux + 0.08, t.attaquant + 0.55);
  chip("chip-attaquant-b", RUNNER, 60, -30, t.attaquant, t.seize - 0.6);
  shot(t.attaquant + 0.2, t.seize - (t.attaquant + 0.2), STROBE, "sine.inOut", RUN_B.d);
  st(t.attaquant + 0.2, t.seize - (t.attaquant + 0.2), { fx: LAB.strobe[0], fy: 6, fz: LAB.strobe[2], fs: 70 }, "sine.inOut");
  st(t.seize - 0.04, 0.45, { frames: 1 }, "power2.out");
  chip("chip-16-b", L.arrow, -235, -120, t.seize + 0.1, t.dix - 0.12);
  shot(t.seize, t.torepos - t.seize, STROBE_B, "sine.inOut");

  /* ───────────── « Le capteur mesure 10 fois plus souvent. » — ten samples, the fifth on the line ───────────── */
  st(t.dix, t.souvent + 0.28 - t.dix, { ticks: 1 }, "none");
  chip("chip-dix-b", L.tick, -200, 60, t.dix, t.torepos - 0.14);
  D.punch(t.souvent, 0.06);
  void t.lecapteur; void t.parsec;
}
