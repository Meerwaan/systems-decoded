// DOSSIER 079 — Le groupe de sécurité. The film, assembled:
//   plan.js    where everything stands (no import)      world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   ballon.js  the water heater in 069's laundry room    model.js   the system: the safety group, its hose, its funnel-trap
//   acte1.js   01 MENACE (hook, scene)                    acte2.js   02 AUTOPSIE (« on l'ouvre », exploded view, principle, rest)
//   acte3.js   03 RÉPONSE (« Sept bars », the climax)     fin.js     chute, comment (duel), like, next file, the loop
// Each act only writes st / shot / cut / tl calls on times read off the script (D.times, cues of episode.json):
// they do not depend on each other, only on world.js.
import { createStage } from "@kit/stage.js";
import { createDirector } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK } from "./world.js";
import acte1 from "./acte1.js";
import acte2 from "./acte2.js";
import acte3 from "./acte3.js";
import fin from "./fin.js";

const $ = (id) => document.getElementById(id);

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
  acte3(ctx);
  fin(ctx);

  // THE STORY CLOCK, as the voice tells it (« Cette nuit ») — a reconstitution, `sources` says so. `clock` is minutes after
  // midnight, moved by the acts: the hook IS the drop of « Une goutte » (03:12:04); the scene goes back to 03:04:10 and runs.
  // THE SECOND READOUT: the pressure in the tank, `bar` (the very number that pushes the valve): 4 → 7 bars, the valve's
  // set pressure (7 bars: Watts, via recherche); it turns signal from 6.8. Past the loop: the first frame's.
  const toLoop = D.at("toloop");
  const hms = (min) => {
    const s = Math.max(0, Math.round(min * 60));
    const p = (n) => String(n).padStart(2, "0");
    return `${p(Math.floor(s / 3600) % 24)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`;
  };
  const W = (time) => (time >= toLoop ? FIRST : D.W);
  D.readout("hud-clock", (time) => hms(W(time).clock));
  D.readout("hud-count-v", (time) => `${W(time).bar.toFixed(1).replace(".", ",")} bars`);
  const count = document.getElementById("hud-count");
  stage.onUpdate((time) => count.classList.toggle("is-hot", W(time).bar >= 6.8));

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
