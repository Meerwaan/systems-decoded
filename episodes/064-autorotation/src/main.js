// DOSSIER 064 — Hélicoptère sans moteur. The film, assembled:
//   plan.js     where everything stands (no import)      world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   col.js      the col at ≈ 2 000 m, its grass, the ridges, the rock wall, the sky (X-ray lines)
//   helico.js   the AS350 in glass around the system: skids, four people, door, smoke, the air rising through the disc
//   model.js    the system, solid: lever, linkage, swashplate, rotor head and blades, mast, BTP, freewheel, engine, tachometer
//   acte1.js    01 MENACE (accroche, promesse, scene)     acte2.js   02 AUTOPSIE (ouvre, eclate)   acte2b.js (principe, repos)
//   acte3.js    03 RÉPONSE (zero, reponse)                fin.js     chute, comment, like, abo, boucle
// Each act only writes st / shot / cut / tl calls on times read off the script (D.times, cues of episode.json).
//
// THE HEADER IS THE STORY'S CLOCK, AS THE VOICE SAYS IT: « une à deux secondes… pour baisser le levier ». `clock` is the
// story's seconds since the engine quit (the acts move it, slowed down: the story's two seconds last a whole sentence).
// Its colour says the race: ink while the engine runs (n2 ≥ 0.9), SIGNAL once it has quit and the lever is still up,
// VEILLE once the lever is down (lever < 0.3). The second readout is the descent, « Descente · 9 m/s » (`vz`): in
// autorotation 7 to 10 m/s [S, SKYbrary/AOPA; AS350 B3 flight manual ≈ 9 m/s at 65 kt], ≈ 1 at the touchdown (BEA:
// « une faible vitesse verticale ») — the values in between are illustrative, inside that range (`sources`).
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
  const stage = createStage($("stage"), { scale: SIZE, far: 90000, keySize: 2.5, ...LOOK }); // LOOK (world.js): the lens, the air, the surface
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
    const w = W(time);
    clock.style.color = w.n2 >= 0.9 ? INK : w.lever < 0.3 ? VEILLE : SIGNAL;
    const s = Math.max(0, w.clock);
    return `T+${s.toFixed(1).replace(".", ",")} s`;
  });
  D.readout("hud-count-v", (time) => {
    const v = Math.max(0, W(time).vz);
    count.style.color = v >= 6.5 ? INK : v > 0.05 ? VEILLE : INK;
    return `${Math.round(v)} m/s`;
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
