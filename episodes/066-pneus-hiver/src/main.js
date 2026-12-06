// DOSSIER 066 — Pneus hiver. The film, assembled:
//   plan.js    where everything stands (two frames: the road, the bench)
//   world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   route.js   the snowy mountain road, the crosswalk, the two cars aux rayons X and their eight solid tyres, the pedestrian
//   pneu.js    the system: the winter tyre (carcass, sidewalls and their mark, tread band; rim, disc and caliper)
//   contact.js the snow plaque, the strip of blocks, the hero block and its sipes, the compound, the principle's pair
//   acte1.js   01 MENACE (0 → tobench)          acte2.js   02 AUTOPSIE (tobench → tozero)
//   acte3.js   03 RÉPONSE (tozero → toverdict)  fin.js     chute, the calls to action, the loop
// Each act only writes st / shot / cut / tl calls on times read off the script (cues of episode.json, D.times).
//
// THE HEADER IS THE COMPARISON THE VOICE MAKES. Its big readout is YOUR speed (`kmh`: « Tu freines à cinquante »,
// « tu roules encore à trente »), signal while you still move and the other is stopped (the threat), veille once your
// tyres are winter ones (`gripMine`), ink otherwise. Its second readout, « Hiver », is the other car's speed
// (`kmhOther`, veille): 0 next to your 30 is the promesse's picture. Past the loop both read the first frame's values.
import { createStage } from "@kit/stage.js";
import { createDirector } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK } from "./world.js";
import acte1 from "./acte1.js";
import acte2 from "./acte2.js";
import acte3 from "./acte3.js";
import fin from "./fin.js";

const $ = (id) => document.getElementById(id);
const INK = "#e9e4d8";
const VEILLE = "#5cffb0";
const SIGNAL = "#ff5b2e";

function build() {
  const stage = createStage($("stage"), { scale: SIZE, far: 60000, keySize: 2.5, ...LOOK }); // LOOK (world.js): the lens, the air, the surface
  window.SD.stage = stage; // lets `look` and the cover exporter pose the camera
  const world = buildWorld(stage);
  const D = createDirector({ stage, first: FIRST, pose0: POSE0 });
  window.SD.S = D.S; // for the trial frames
  const co = createCallouts(stage, $("callouts"), $("leaders"));

  const ctx = { D, world, co };
  acte1(ctx);
  acte2(ctx);
  acte3(ctx);
  fin(ctx);

  const toLoop = D.at("toloop");
  const clock = $("hud-clock");
  D.readout("hud-clock", (time) => {
    const W = time >= toLoop ? FIRST : D.W;
    const v = Math.max(0, W.kmh);
    clock.style.color = W.gripMine >= 0.5 ? VEILLE : v >= 1 && W.kmhOther < 1 ? SIGNAL : INK;
    return `${Math.round(v)} km/h`;
  });
  D.readout("hud-count-v", (time) => {
    const W = time >= toLoop ? FIRST : D.W;
    return `${Math.round(Math.max(0, W.kmhOther))} km/h`;
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
