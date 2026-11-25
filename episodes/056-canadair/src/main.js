// DOSSIER 056 — Canadair. The film, assembled:
//   plan.js      where everything stands        world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   canadair.js  the CL-415: its airframe of glass, solid in it the boat hull and its step, the tanks under the floor,
//                the two scoops, the four doors, the floats — the system
//   mer.js       the sea and the evening sky, the spray, the wake, the marks on the sea
//   cote.js      the shore and the burning hill, the water on the fire, your boat and you, your friend, the diver,
//                the next file's washing machine
//   acte1.js   01 MENACE (hook, promise, scene)        acte2.js   02 AUTOPSIE (« on l'ouvre », the exploded view, the principle)
//   acte2b.js  02 the rest, back on the sea (the tanks fill, the floats, heavier)
//   acte3.js   03 RÉPONSE (zero, the scoops up, the hill, the doors)    fin.js  chute, calls to action, the loop
// Each act only writes st / shot / cut / tl calls on times read off the script (cues of episode.json).
//
// THE HEADER IS THE PLANE'S 12 SECONDS. Its big readout counts down what is left of them, read from `run` (plan.js
// fillLeft: 12,0 s at the touch → 0,0 s at 410 m: « Zéro. Plein. ») — the acts never write it, they move `run`;
// held on the bench (the run is held). Signal while the tanks brim over (`brim`: « trop lourd »). Its second readout,
// « Eau », is what the tanks hold, read from `water` (× 6 137 L, fiche DHC-515 [P]): veille while it comes in, signal
// while it brims over, it falls back to 0 as the water leaves on the fire. Past the loop both read FIRST.
import { createStage } from "@kit/stage.js";
import { createDirector } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK, fillLeft, WATER } from "./world.js";
import acte1 from "./acte1.js";
import acte2 from "./acte2.js";
import acte2b from "./acte2b.js";
import acte3 from "./acte3.js";
import fin from "./fin.js";

const $ = (id) => document.getElementById(id);
const INK = "#e9e4d8";
const VEILLE = "#5cffb0";
const SIGNAL = "#ff5b2e";
const litres = (n) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} L`;

function build() {
  const stage = createStage($("stage"), { scale: SIZE, far: 1500000, keySize: 2.5, ...LOOK }); // LOOK (world.js): the lens, the air, the surface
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
  const toVerdict = D.at("toverdict"); // from the chute to the loop the clock is spent: 0,0 s
  const clock = $("hud-clock");
  const count = $("hud-count");
  D.readout("hud-clock", (time) => {
    const W = time >= toLoop ? FIRST : D.W;
    const left = W.over >= 0.5 || (time >= toVerdict && time < toLoop) ? 0 : fillLeft(W.run);
    clock.style.color = W.brim > 0.5 ? SIGNAL : INK;
    return `${left.toFixed(1).replace(".", ",")} s`;
  });
  D.readout("hud-count-v", (time) => {
    const W = time >= toLoop ? FIRST : D.W;
    const w = Math.min(1, Math.max(0, W.water));
    count.style.color = W.brim > 0.5 ? SIGNAL : w > 0.002 ? VEILLE : INK;
    return litres(w * WATER.litres);
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
