// DOSSIER 071 — Bouilloire. The film, assembled:
//   plan.js        where everything stands            world.js     the set, the state (FIRST), the camera (POSE0, VIEW), apply()
//   cuisine.js     the kitchen, its sun, you          bouilloire.js the kettle, solid and painted: body, lid, water, steam
//   controle.js    the mechanism: conduit, THE DISC, lever, contacts, element, dry-boil safety, current, the principle's section
//   acte1.js   01 MENACE (accroche, promesse, scene)        acte2.js   02 AUTOPSIE (ouvre, eclate: the exploded view, in the kitchen)
//   acte2b.js  02 AUTOPSIE (principe: the section; repos)   acte3.js   03 RÉPONSE (zero, reponse: the climax)
//   fin.js     chute, the three calls to action, the loop
// Each act only writes st / shot / cut / tl calls on times read off the script (D.times, cues of episode.json):
// they do not depend on each other, only on world.js.
import { createStage } from "@kit/stage.js";
import { createDirector, along } from "@kit/direct.js";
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
  const stage = createStage($("stage"), { scale: SIZE, far: 6000, keySize: 2.5, ...LOOK }); // LOOK (world.js): the lens, the air, the surface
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

  // THE HEADER, as the voice tells it (world.js, « THE HEADER »). No duration is ever shown (the scene is a reconstruction).
  //   the clock: what is in the kettle — « 100 °C » while there is water (it boils: 100 °C at sea level); from « Zéro »
  //   the dry plate, « > 100 °C » in signal (never a number above 100: the sources disagree), ink again once the current
  //   is cut (« Il lâche »). Past the loop: the first frame's.
  //   « Eau »: the story's countdown — 100 % until « L'eau bout » (scene), 0 % on « Zéro » (the voice's word), held.
  const toLoop = D.at("toloop");
  const zero = D.at("zero");
  const cutOff = D.at("trigger");
  const clock = $("hud-clock");
  D.readout("hud-clock", (time) => {
    const dry = time >= zero && time < toLoop;
    clock.style.color = dry && time < cutOff ? SIGNAL : INK;
    return dry ? "> 100 °C" : "100 °C";
  });
  const WATER = [[0, 100], [D.at("bout"), 100], [zero, 0]];
  const count = $("hud-count");
  D.readout("hud-count-v", (time) => {
    const w = time >= toLoop ? 100 : along(WATER, time);
    count.style.color = w < 35 ? SIGNAL : INK;
    return `${Math.round(w)} %`;
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
