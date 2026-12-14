// DOSSIER 074 — La vitre anti-pincement. The film, assembled:
//   plan.js       where everything stands             world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   habitacle.js  the car's cabin in its evening sun, the street outside, the people (your hand, your child, the parent)
//   portiere.js   THE HERO DOOR: skin, door card, armrest and THE SWITCH, handle, frame and seals (it comes apart)
//   levevitre.js  the system: THE GLASS, rails, carriages, cable, drum, worm, motor, and the door ECU — the heart
//   acte1.js   01 MENACE (accroche, promesse, scene)            acte2.js   02 AUTOPSIE (ouvre, eclate: the door apart, the heart)
//   acte2b.js  02 AUTOPSIE (principe: the current; repos)       acte3.js   03 RÉPONSE (zero, reponse: the climax)
//   fin.js     chute, the three calls to action, the loop
// Each act only writes st / shot / cut / tl calls on times read off the script (D.times, cues of episode.json):
// they do not depend on each other, only on world.js.
import { createStage } from "@kit/stage.js";
import { createDirector } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK, forceOf } from "./world.js";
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
  //   the clock — « Écart »: the gap between the glass's edge and what it is about to pinch, in cm, off `gap` (the acts move
  //   it: ≈ 1 cm at the first frame, 0 on « coincé », opening on « redescend »; closing on « monte vers son poignet »; held
  //   through the autopsy; 0 on « Zéro »; opening on « redescend »). Signal under 3 cm.
  //   « Force »: the motor's push past its normal effort, 0 … 100 N (R21 5.8.3.1.1), off `amps` and `ref`. Signal over 60 N.
  //   Past the loop: the first frame's.
  const toLoop = D.at("toloop");
  const clock = $("hud-clock");
  const count = $("hud-count");
  D.readout("hud-clock", (time) => {
    const g = Math.max(0, time >= toLoop ? FIRST.gap : D.W.gap);
    clock.style.color = g < 3 ? SIGNAL : INK;
    return `${g < 9.95 ? g.toFixed(1).replace(".", ",") : Math.round(g)} cm`;
  });
  D.readout("hud-count-v", (time) => {
    const W = time >= toLoop ? FIRST : D.W;
    const f = forceOf(W.amps, W.ref);
    count.style.color = f > 60 ? SIGNAL : INK;
    return `${Math.round(f)} N`;
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
