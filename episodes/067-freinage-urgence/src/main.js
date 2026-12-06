// DOSSIER 067 — Freinage d'urgence. The film, assembled:
//   plan.js     where everything stands (one frame: the street; the car's own frame inside it)
//   world.js    the set, the state (FIRST), the camera (POSE0, VIEW), apply()
//   rue.js      the street after the rain under a low sun, the façades, the child, the ball, the bag
//   voiture.js  your car (the hero, solid, painted; it dives and stops) and the parked cars (same body, glass on demand)
//   systeme.js  the system: radar, camera, control unit, hydraulic block, lines; beams, frames, band on the street
//   acte1.js    01 MENACE (0 → ouvre)          acte2.js    02 AUTOPSIE (ouvre → principe)   acte2b.js  (principe → tozero)
//   acte3.js    03 RÉPONSE (tozero → toverdict) fin.js      chute, the calls to action, the loop
// Each act only writes st / shot / cut / tl calls on times read off the script (cues of episode.json, D.times).
//
// THE HEADER IS WHAT THE CONTROL UNIT COMPUTES. Its clock is « the time before the shock » (`ttc`, said in the
// principle: « la distance par ta vitesse : le temps avant le choc ») — « —,— s » while it has no target (the child is
// hidden: the sensors do not see through the parked cars), then counting down from the moment the child is out, frozen
// at the trigger (decide / speed = 1.3 s, plan.js STORY: a calculation, `sources`); signal while the car still moves
// toward it, veille once it is stopped. The second readout is your speed (« Vitesse », `kmh`, said: « à cinquante »).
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
  const stage = createStage($("stage"), { scale: SIZE, far: 60000, keySize: 2.5, ...LOOK }); // LOOK (world.js): the lens, the air, the surface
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
  const clock = $("hud-clock");
  D.readout("hud-clock", (time) => {
    const W = time >= toLoop ? FIRST : D.W;
    clock.style.color = W.ttc < 0 ? INK : W.kmh >= 1 ? SIGNAL : VEILLE;
    return W.ttc < 0 ? "—,— s" : `T−${Math.max(0, W.ttc).toFixed(1).replace(".", ",")} s`;
  });
  D.readout("hud-count-v", (time) => {
    const W = time >= toLoop ? FIRST : D.W;
    return `${Math.round(Math.max(0, W.kmh))} km/h`;
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
