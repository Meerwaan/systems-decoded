// DOSSIER 087 — Le grille-pain. The film, assembled:
//   plan.js        where everything stands              world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   grillepain.js  THE HERO and its mechanism           cuisine.js, personne.js   the morning kitchen, someone against the window
//   tranche.js     the bread, the smoke                 second.js, fiches.js, poele.js   the other toaster, the plugs, the next file
//   acte1.js   01 MENACE (accroche, promesse, scene)    acte2.js   02 AUTOPSIE (ouvre, eclate: the toaster opens)
//   acte2b.js  02 AUTOPSIE (principe, repos, seuil)     acte3.js   03 RÉPONSE (zero, reponse: the climax)
//   fin.js     chute, the comment, the like, the next file, the loop
// Each act only writes st / shot / cut / path / tl calls on times read off the script: they depend on world.js alone.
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
  const stage = createStage($("stage"), { scale: SIZE, far: 4000, keySize: 2.5, ...LOOK }); // LOOK (world.js): the lens, the air, the surface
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

  // THE HEADER. The clock: the seconds since the toasting time ran out (« Temps écoulé »). The hook finds you at + 8 s and the story runs
  // in real time; the autopsy holds it; « Zéro »: 0, the very second of the hook, seen from inside. Past the loop: the first frame's.
  const T = D.times({ tobench: "tobench", tozero: "tozero", trigger: "trigger", certains: "reponse:certains", debranches: "reponse:débranches", toverdict: "toverdict", tocta: "tocta", laisse: "comment:laisse", like: "like", toloop: "toloop" });
  const CLOCK = [[0, 8], [T.tobench, 23], [T.tozero - 0.01, 23], [T.tozero, 0], [T.toverdict, 9], [T.toloop, 9]];
  const clock = $("hud-clock");
  D.readout("hud-clock", (time) => {
    clock.style.color = time < T.tobench || (time > T.tozero && time < T.debranches) || time >= T.toloop ? "#ff5b2e" : "#e9e4d8";
    return `T+${Math.floor(time >= T.toloop ? 8 : along(CLOCK, time))} s`;
  });
  // the question of the film, held in the second line: is the current cut?
  const cur = $("hud-count-v");
  D.readout("hud-count-v", (time) => {
    const [w, c] = time < T.trigger || time >= T.toloop ? ["Coupé ?", "#e9e4d8"] : time < T.certains - 0.1 ? ["Coupé", "#5cffb0"] : time < T.debranches ? ["Encore là", "#ff5b2e"] : time < T.toverdict ? ["Coupé", "#5cffb0"] : time < T.tocta ? ["Cycle normal", "#e9e4d8"] : time < T.laisse ? ["Selon le modèle", "#e9e4d8"] : ["Débranché", "#5cffb0"];
    cur.style.color = c;
    return w;
  });

  D.commit({ hook: ["accroche", "promesse"] });
  // past the loop the smoke and the shakes run on the first frame's clock: last frame = first frame
  stage.onUpdate((time) => world.apply(D.W, time >= T.toloop ? time - 63.467 : time));
  stage.start();
  return D.tl;
}

window.SD = { build };
