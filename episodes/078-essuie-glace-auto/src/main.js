// DOSSIER 078 — L'essuie-glace automatique. The film, assembled:
//   plan.js     where everything stands             world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   lavage.js   the wash bay: floor, walls, tube lights, the open exit and its daylight, THE GANTRY and its brushes, jets, foam
//   voiture.js  067's car wrapped: THE WIPERS (arms, blades, motor, linkage), the water on the windscreen, the stalk, your thumb
//   capteur.js  the system: THE RAIN SENSOR behind the mirror (cover, board, IR diodes, optic, adhesive, the glass's section,
//               THE PHOTODIODE), the beam, the drop, the gauge, the ECU and its wire
//   acte1.js   01 MENACE (accroche, promesse, scene)            acte2.js   02 AUTOPSIE (ouvre, eclate: the sensor apart)
//   acte2b.js  02 AUTOPSIE (principe: total reflection; repos)  acte3.js   03 RÉPONSE (zero, reponse: the climax)
//   fin.js     chute, the three calls to action, the loop
// Each act only writes st / shot / cut / tl calls on times read off the script (D.times, cues of episode.json):
// they do not depend on each other, only on world.js.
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
const SIGNAL = "#ff5b2e";

function build() {
  const stage = createStage($("stage"), { scale: SIZE, far: 9000, keySize: 2.5, ...LOOK }); // LOOK (world.js): the lens, the air, the surface
  window.SD.stage = stage; // lets `look` and the cover exporter pose the camera
  const world = buildWorld(stage);
  const D = createDirector({ stage, first: FIRST, pose0: POSE0 });
  window.SD.S = D.S; // for the trial frames
  const co = createCallouts(stage, $("callouts"), $("leaders"));

  // every chip starts hidden: each act shows its own with D.chip (index.html lists them, act by act)
  for (const el of document.querySelectorAll(".chip--live")) D.tl.set(el, { opacity: 0 }, 0);

  const ctx = { D, world, co };
  acte1(ctx);
  acte2(ctx);
  acte2b(ctx);
  acte3(ctx);
  fin(ctx);

  // THE HEADER, as the voice tells it (world.js « THE HEADER »):
  //   the clock — seconds before the jets reach your windscreen, off `clock` (the acts move it: −6,0 held through the
  //   hook, running in real time from « La brosse roule », held through the autopsy, running again to 0 on « Zéro », then
  //   T+ through the climax and the chute). Signal under 2 s before zero and on zero.
  //   « Balayages »: the wipers' strokes, off `wipe` (one up-and-back = one): they go by themselves while your hands stay still.
  //   Past the loop: the first frame's.
  const toLoop = D.at("toloop");
  const clock = $("hud-clock");
  D.readout("hud-clock", (time) => {
    const c = time >= toLoop ? FIRST.clock : D.W.clock;
    clock.style.color = c > -2 && c <= 0.05 ? SIGNAL : INK;
    const r = Math.round(c * 10) / 10;
    return `T${r < 0 ? "−" : "+"}${Math.abs(r).toFixed(1).replace(".", ",")} s`;
  });
  D.readout("hud-count-v", (time) => String(Math.max(0, Math.floor(time >= toLoop ? FIRST.wipe : D.W.wipe))));

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
