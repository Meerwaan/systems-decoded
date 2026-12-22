// DOSSIER 081 — Le radar tourelle. The film, assembled:
//   plan.js        where everything stands               world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   voie.js        the road at dusk, its light, what is drawn on the ground (ribbons, line, infrared)
//   voitures.js    your car, his, the tracking frames, the waves
//   tourelle.js    the system: THE TURRET, shut, apart, firing      interieurs.js   Rennes, the envelope, the tree
//   vue.js         the infrared camera's view (split screen)
//   acte1.js   01 MENACE (accroche, promesse, scene)      acte2.js   02 AUTOPSIE (ouvre, eclate: the turret apart)
//   acte2b.js  02 AUTOPSIE (principe, repos, seuil)       acte3.js   03 RÉPONSE (zero, reponse: the climax)
//   fin.js     chute, the comment, the like, the next file, the loop
// Each act only writes st / shot / cut / path / tl calls on times read off the script: they depend on world.js alone.
import { createStage } from "@kit/stage.js";
import { createDirector, along } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK, ride } from "./world.js";
import acte1 from "./acte1.js";
import acte2 from "./acte2.js";
import acte2b from "./acte2b.js";
import acte3 from "./acte3.js";
import fin from "./fin.js";

const $ = (id) => document.getElementById(id);

function build() {
  const stage = createStage($("stage"), { scale: SIZE, far: 30000, keySize: 2.5, ...LOOK }); // LOOK (world.js): the lens, the air, the surface
  window.SD.stage = stage; // lets `look` and the cover exporter pose the camera
  const world = buildWorld(stage);
  const D = createDirector({ stage, first: FIRST, pose0: POSE0, ride });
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

  // THE HEADER, as the voice tells it. The clock counts to the instant both cars cross the line (« Zéro »). The hook is
  // just after it (your car has passed the mast: 39 m at 115 = 1.2 s), slowed down; the scene goes back three seconds; the autopsy holds the last half-second (it never quite stops); the
  // threshold lets it go. « Limite 90 · 115 km/h » is the speed RETAINED (sources). Past the loop: the first frame's.
  const toLoop = D.at("toloop"), scene = D.at("scene");
  const promise = D.at("promesse");
  const CLOCK = [[0, 1.2], [promise - 0.14, 1.4], [promise - 0.13, -1], [scene - 0.13, -0.2], [scene - 0.12, -3], [D.at("tobench"), -0.8], [D.at("seuil"), -0.5], [D.at("zero"), 0], [D.at("trigger"), 0], [D.at("toverdict"), 0], [D.at("tocta"), -1.4]];
  const clock = $("hud-clock");
  D.readout("hud-clock", (time) => {
    const s = time >= toLoop ? CLOCK[0][1] : along(CLOCK, time);
    clock.style.color = Math.abs(s) < 0.05 ? "#ff5b2e" : "#e9e4d8";
    return `T${s < -0.04 ? "−" : "+"}${Math.abs(s).toFixed(1).replace(".", ",")} s`;
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
