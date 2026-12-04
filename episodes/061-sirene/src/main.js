// DOSSIER 061 — Sirène. The film, assembled:
//   plan.js     where everything stands            world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   sirene.js   the system: mast, head (motor, rotor, stator, horns, cap), the cabinet and its contactor
//   ville.js    the town aux rayons X: the roof and its pigeons, the street, you, your door, the school, the prefecture
//   panache.js  the sky (dawn / Wednesday noon), the factory on fire, its plume over the town, the smoke in the street
//   acte1.js    01 MENACE (accroche, promesse, scene)       acte2.js   02 AUTOPSIE (ouvre, eclate)   acte2b.js (principe, repos)
//   acte3.js    03 RÉPONSE (zero, reponse)                  fin.js     chute, comment, like, abo, boucle
// Each act only writes st / shot / cut / tl calls on times read off the script (D.times, cues of episode.json).
//
// THE HEADER IS THE SIREN'S CYCLE, as the voice says it. Its clock is the time left in the cycle that sounds,
// `chrono` (« 1:41 » = one cycle, arrêté du 23/03/2007): held at 1:41 until the scene launches it, then it runs down to
// 0:00 on « Zéro » (compressed: 101 s of story in ≈ 37 s of film — the acts tween `chrono`, nothing here invents time).
// Its second readout is WHICH cycle: « Cycle 1 », then « Cycle 2 / 3 » once the voice has said « trois » (`ofThree`).
// Two exceptions: the five seconds of silence after zero (`quiet` > 0: « Silence », 1 … 5 s, signal), and the test's
// date during the repos (`cal`: « Test », « mer. 2/12 » — 02/12/2026, the first Wednesday of December, [P] + [S]).
// Past the loop both read the first frame's values.
import { createStage } from "@kit/stage.js";
import { createDirector } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK } from "./world.js";
import acte1 from "./acte1.js";
import acte2 from "./acte2.js";
import acte2b from "./acte2b.js";
import acte3 from "./acte3.js";
import fin from "./fin.js";

const $ = (id) => document.getElementById(id);
const INK = "#e9e4d8";
const VEILLE = "#5cffb0";
const SIGNAL = "#ff5b2e";

function build() {
  const stage = createStage($("stage"), { scale: SIZE, far: 900000, keySize: 2.5, ...LOOK }); // LOOK (world.js): the lens, the air, the surface
  window.SD.stage = stage; // lets `look` and the cover exporter pose the camera
  const world = buildWorld(stage);
  const D = createDirector({ stage, first: FIRST, pose0: POSE0 });
  window.SD.S = D.S; // for the trial frames
  const co = createCallouts(stage, $("callouts"), $("leaders"));

  const ctx = { D, world, co };
  acte1(ctx);
  acte2(ctx);
  acte2b(ctx);
  acte3(ctx);
  fin(ctx);

  const toLoop = D.at("toloop");
  const W = (time) => (time >= toLoop ? FIRST : D.W);
  const clock = $("hud-clock");
  const count = $("hud-count");
  D.readout("hud-clock", (time) => {
    const s = Math.max(0, Math.ceil(W(time).chrono - 1e-6));
    clock.style.color = W(time).quiet > 0.01 ? SIGNAL : INK;
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  });
  D.readout("hud-count-l", (time) => {
    const w = W(time);
    return w.quiet > 0.01 ? "Silence" : w.cal > 0.5 ? "Test" : "Cycle";
  });
  D.readout("hud-count-v", (time) => {
    const w = W(time);
    if (w.quiet > 0.01) {
      count.style.color = SIGNAL;
      return `${Math.min(5, Math.max(1, Math.round(w.quiet)))} s`;
    }
    if (w.cal > 0.5) {
      count.style.color = INK;
      return "mer. 2/12";
    }
    count.style.color = w.cyc > 1.5 ? SIGNAL : VEILLE;
    if (w.cyc < 0.5) return "—";
    return w.ofThree > 0.5 ? `${Math.round(w.cyc)} / 3` : `${Math.round(w.cyc)}`;
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
