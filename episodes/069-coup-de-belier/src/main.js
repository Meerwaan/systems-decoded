// DOSSIER 069 — Coup de bélier. The film, assembled:
//   plan.js       where everything stands             world.js     the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   buanderie.js  the room and the washing machine    tuyau.js     the water line, the front, the electrovalve
//   model.js      the anti-bélier (the system)
//   acte1.js   01 MENACE (accroche, promesse, scene)          acte2.js   02 AUTOPSIE (ouvre, eclate: the bench)
//   acte2b.js  02 AUTOPSIE (principe: the section; repos)     acte3.js   03 RÉPONSE (zero, reponse: the climax)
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

  // THE STORY CLOCK, as the voice tells it (world.js, « THE STORY CLOCK »):
  //   0 → « À chaque remplissage »  the blow of a fill without the anti-bélier, frozen: T+0,01 → +0,03 s
  //   « À chaque remplissage » → « Zéro »  the next fill's countdown, in real time: T−36,5 s → 0
  //   « Zéro » → the chute          that blow, in deep slow motion: T+0,00 → +0,05 s; then held. Past the loop: the first frame's.
  const toLoop = D.at("toloop");
  const refill = D.at("refill");
  const zero = D.at("zero");
  const CLOCK = [[0, 0.01], [refill - 0.01, 0.03], [refill, -(zero - refill)], [zero, 0], [D.at("toverdict"), 0.05]];
  const stamp = (s) => {
    const a = Math.abs(s);
    const txt = a < 1 ? a.toFixed(2) : a.toFixed(1);
    return `T${s < 0 ? "−" : "+"}${txt.replace(".", ",")} s`;
  };
  D.readout("hud-clock", (time) => stamp(time >= toLoop ? CLOCK[0][1] : along(CLOCK, time)));
  // the second readout: the blow felt at the raccord, % of the full blow (100 without the anti-bélier; under 40 with it:
  // « plus de 60 % absorbé », Caleffi/KIWA) — it reads `jolt`, the very number that shakes the tube
  D.readout("hud-count-v", (time) => `${Math.round(100 * (time >= toLoop ? FIRST.jolt : D.W.jolt))} %`);

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
