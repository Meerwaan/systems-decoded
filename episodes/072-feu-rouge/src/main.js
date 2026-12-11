// DOSSIER 072 — Feu rouge. The film, assembled:
//   plan.js       where everything stands (one frame: the crossroads; a car's own frame inside it, 067's)
//   world.js      the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   carrefour.js  the crossroads at night: road, markings, pavements, façades, street lamps, the traffic lights
//   detection.js  the system: the plug, the copper loop in its groove, the lead, the pit, the duct, the grey cabinet,
//                 the detector card (the heart), the controller; the current, the field, the eddies, the trace
//   vehicules.js  your car (067's, wrapped), the car behind the cyclist, you on a bike
//   acte1.js      01 MENACE (0 → tobench)            acte2.js   02 AUTOPSIE (tobench → principe: on l'ouvre, l'éclaté)
//   acte2b.js     (principe → tozero: the principle, the rest)
//   acte3.js      03 RÉPONSE (tozero → toverdict)    fin.js     chute, the calls to action, the loop
// Each act only writes st / shot / cut / tl calls on times read off the script (cues of episode.json, D.times).
//
// THE HEADER IS THE WAIT AT THE RED. Its clock is how long someone has been stopped at the red light (`wait`, in
// seconds, mm:ss): 00:00 while nobody waits (the hook: you never stop), it runs while you are « planté là » (scene)
// and while the cyclist waits (act 3, from « Zéro »: back to 00:00), it freezes when the light turns green. signal
// while it runs under a red, veille once green, ink at rest. The second readout is the DETECTOR (« Détecteur »):
// « rien » (signal) while what is on the loop stays under its threshold (`sense` < 1), « présence » (veille) from the
// threshold — the detector sends a request to the controller when it feels a vehicle (Cerema fiche 38, Pepperl+Fuchs
// LC10: sources). Past the loop both read the first frame's values.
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
  const count = $("hud-count-v");
  D.readout("hud-clock", (time) => {
    const W = time >= toLoop ? FIRST : D.W;
    const s = Math.max(0, Math.floor(W.wait));
    clock.style.color = W.wait < 0.05 ? INK : W.go >= 0.5 ? VEILLE : SIGNAL;
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  });
  D.readout("hud-count-v", (time) => {
    const W = time >= toLoop ? FIRST : D.W;
    const on = W.sense >= 1;
    count.style.color = on ? VEILLE : SIGNAL;
    return on ? "présence" : "rien";
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
