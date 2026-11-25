// DOSSIER 055 — Roulette du dentiste. The film, assembled:
//   plan.js    where everything stands (two scales: the maquette ×10, the cabinet true)
//   model.js   the system: the handpiece          bouche.js  the mouth (X-ray) and the molar's three layers
//   habillage.js the cabinet: chair, you, the dentist, the pedal (light dressing)
//   world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   acte1.js   01 MENACE (hook, promise, scene)      acte2.js  02 AUTOPSIE (« on l'ouvre », the exploded view)
//   acte2b.js  02 the principle and the rest          acte3.js  03 RÉPONSE (the bite, the jets)
//   fin.js     chute, what is owed, the three calls to action, the loop
// Each act only writes st / shot / cut / path / tl calls on times read off the script (D.times, cues of episode.json).
//
// THE HEADER. The clock is the story's: how long the bur has been biting your tooth, as the voice tells it — a few tenths
// in the hook (slow motion), held while the promise digresses, running « quelques secondes » in the scene (the heat
// climbs), stopped for the autopsy (time stops on « on l'ouvre »), running again from « La fraise mord » to « sauf ».
// Its second readout is the turbine's speed in turns a minute (`spin` × 400 000: W&H, free; « la moitié » at work).
import { createStage } from "@kit/stage.js";
import { createDirector, along } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK } from "./world.js";
import { RPM_FREE } from "./plan.js";
import acte1 from "./acte1.js";
import acte2 from "./acte2.js";
import acte2b from "./acte2b.js";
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

  const ctx = { D, world, co };
  acte1(ctx);
  acte2(ctx);
  acte2b(ctx);
  acte3(ctx);
  fin(ctx);

  // the story clock (s of contact), key by key; past the loop, the first frame's
  const toLoop = D.at("toloop");
  const CLOCK = [
    [0, 0.2], [D.at("promesse"), 0.5], [D.at("scene:quelques"), 0.5], [D.at("scene:remettre"), 2.4],
    [D.at("tozero"), 2.4], [D.at("zero:chauffe"), 3.2], [D.at("reponse:sauf"), 5.0],
  ];
  const stamp = (s) => `T+${s.toFixed(1).replace(".", ",")} s`;
  D.readout("hud-clock", (time) => stamp(time >= toLoop ? CLOCK[0][1] : along(CLOCK, time)));
  // the turbine's speed, to the thousand, with a thin space: « 400 000 »
  const rpm = (spin) => {
    const n = Math.round((RPM_FREE * Math.max(0, spin)) / 1000);
    return n <= 0 ? "0" : n >= 1000 ? `${Math.floor(n / 1000)} ${String(n % 1000).padStart(3, "0")} 000` : `${n} 000`;
  };
  D.readout("hud-count-v", (time) => rpm(time >= toLoop ? FIRST.spin : D.W.spin));
  D.readout("rpm-v", (time) => rpm(time >= toLoop ? FIRST.spin : D.W.spin));

  D.commit({ hook: ["accroche", "promesse"] });
  // the heat gauge (#gauge) reads `gauge`: its bar, no figure
  const fill = $("gauge-fill");
  stage.onUpdate((time) => {
    world.apply(D.W, time);
    if (fill) fill.style.transform = `scaleX(${Math.min(1, Math.max(0, D.W.gauge)).toFixed(3)})`;
  });
  stage.start();
  return D.tl;
}

window.SD = { build };
