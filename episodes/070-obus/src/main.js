// DOSSIER 070 — L'obus de 14-18. The film, assembled:
//   plan.js    where everything stands            world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   model.js   the shell and its fuse (system)    champ.js   the field, the sky, the site · tracteur.js the tractor, the plough, the people
//   acte1.js   01 MENACE (hook, promise, scene)   acte2.js   02 AUTOPSIE (« on l'ouvre », the exploded view)
//   acte2b.js  02 AUTOPSIE (principle, rest)      acte3.js   03 RÉPONSE (zéro → the démineurs → « il part »)
//   fin.js     chute, comment, like, next file, the loop
// Each act only writes st / shot / cut / tl calls on times read off the script (D.times, cues of episode.json).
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
  const stage = createStage($("stage"), { scale: SIZE, far: 120000, keySize: 2.5, ...LOOK }); // the sky dome stands at 500 m
  window.SD.stage = stage; // lets `look` and the cover exporter pose the camera
  const world = buildWorld(stage);
  const D = createDirector({ stage, first: FIRST, pose0: POSE0 });
  window.SD.S = D.S; // for the trial frames
  const co = createCallouts(stage, $("callouts"), $("leaders"));

  // the chips are shown by their act (D.chip): hidden until then
  for (const el of document.querySelectorAll(".chip")) el.style.opacity = 0;

  const ctx = { D, world, co };
  acte1(ctx);
  acte2(ctx);
  acte2b(ctx);
  acte3(ctx);
  fin(ctx);

  // THE STORY CLOCK, as the voice tells it: a countdown that runs in real time through act 1 (the share on the steel,
  // the engine running) to T−0,1 s, frozen through the autopsy, reaches 0 on « Zéro », runs again until « Ta main
  // s'arrête » and stops there (T+6,0 s: the hand has stopped — what follows takes hours, the clock does not pretend).
  // Past the loop: the first frame's.
  const toLoop = D.at("toloop");
  const CLOCK = [[0, -14], [D.at("tobench"), -0.1], [D.at("tozero"), -0.1], [D.at("zero"), 0], [D.at("stops"), 6]];
  const stamp = (s) => `T${s < 0 ? "−" : "+"}${Math.abs(s).toFixed(1).replace(".", ",")} s`;
  D.readout("hud-clock", (time) => stamp(time >= toLoop ? CLOCK[0][1] : along(CLOCK, time)));
  // the second readout: the engine — the consigne of the préfectures (no vibration near the shell: DDRM Haut-Rhin 2023)
  D.readout("hud-count-v", (time) => ((time >= toLoop ? FIRST.engine : D.W.engine) > 0.5 ? "Tourne" : "Coupé"));

  D.commit({ hook: ["accroche", "promesse"] });
  // the loop: the shock title comes back for the last frames, so the last image is the first
  { const ttl = document.querySelector("#root .ttl"); if (ttl) D.tl.fromTo(ttl, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.24, ease: "power2.out", immediateRender: false }, D.END - 0.3); }
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
