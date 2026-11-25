// DOSSIER 057 — Machine à laver. The film, assembled:
//   plan.js    where everything stands         world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   model.js   the system: the machine — its cabinet of glass, the suspended unit (tub, drum, laundry, concrete,
//              springs, dampers), the transport bolts; and the bench's props (twin tub, 500-kilo weight)
//   cuisine.js 047's kitchen (009's, moved), the moving boxes, you, the skid marks — and its dressing
//   acte1.js   01 MENACE (hook, promise, scene)          acte2.js   02 AUTOPSIE (bench: « on l'ouvre », exploded view)
//   acte2b.js  02 AUTOPSIE (bench: the principle · scene: the tub at rest)
//   acte3.js   03 RÉPONSE (zéro, the climax)             fin.js     chute, the three calls to action, the loop
// Each act only writes st / shot / cut / tl calls on times read off the script (D.times, cues of episode.json):
// they do not depend on each other, only on world.js.
//
// THE HEADER. The clock is the drum's speed, in rpm (`rpm`): the story's own clock, the one the voice gives
// (« Le tambour accélère » … « Mille quatre cents tours »; « vingt-trois tours par seconde » = 1 400 rpm). The count
// is what one kilo of laundry against the drum pulls like at that speed (`kgOf`, world.js: F = m·ω²·r, r 23 cm —
// 1 400 rpm → 500 kg, the voice's « comme cinq cents kilos »; `sources`). Past the loop, the first frame's.
import { createStage } from "@kit/stage.js";
import { createDirector } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK, kgOf } from "./world.js";
import acte1 from "./acte1.js";
import acte2 from "./acte2.js";
import acte2b from "./acte2b.js";
import acte3 from "./acte3.js";
import fin from "./fin.js";

const $ = (id) => document.getElementById(id);
/** « 1 400 tr/min » (a thin space for thousands, tens rounded: the readout never flickers). */
const rpmStamp = (rpm) => `${String(Math.round(Math.max(0, rpm) / 10) * 10).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} tr/min`;

function build() {
  const stage = createStage($("stage"), { scale: SIZE, far: 6000, keySize: 2.5, ...LOOK }); // LOOK (world.js): the lens, the air, the surface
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

  // the header: the drum's speed and what a kilo of laundry pulls like at it, read off the state; past the loop, the first frame's
  const toLoop = D.at("toloop");
  const rpmAt = (time) => (time >= toLoop ? FIRST.rpm : D.W.rpm);
  D.readout("hud-clock", (time) => rpmStamp(rpmAt(time)));
  D.readout("hud-count-v", (time) => `${kgOf(rpmAt(time))} kg`);

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
