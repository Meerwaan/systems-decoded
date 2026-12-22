// DOSSIER 082 — Le sapin qui s'embrase. The film, assembled:
//   plan.js      where everything stands                 world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   salon.js     your room, the neighbour's, the test bay, the corridor, and THE LIGHTS
//   sapin.js     THE HERO: two firs, dry and watered      feu.js     the fire, its light, the vapour
//   coupe.js     the autopsy: foot, trunk, cut, bough, giant needles       chaise.js   the next file       outils.js   small tools
//   acte1.js   01 MENACE (accroche, promesse, scene)      acte2.js   02 AUTOPSIE (ouvre, eclate: the tree opens)
//   acte2b.js  02 AUTOPSIE (principe, repos, seuil)       acte3.js   03 RÉPONSE (zero, reponse: the climax)
//   fin.js     chute, the comment, the like, the next file, the loop
// Each act only writes st / shot / cut / path / tl calls on times read off the script: they depend on world.js alone.
import { createStage } from "@kit/stage.js";
import { createDirector, along } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK, SET } from "./world.js";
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

  // THE HEADER, as the voice tells it: the seconds since the fire took. The hook runs from 5 s to the thirty it says; at the
  // neighbour's the same seconds, from the start; the scene picks yours up at 8; the autopsy holds it, barely moving; « Zéro »: the test,
  // from 0 to the 31 s the voice says, and there it stops. Past the loop: the first frame's.
  const T = D.times({ brasier: "accroche:brasier", chez: "accroche:chez", promesse: "promesse", scene: "scene", tobench: "tobench", seuil: "seuil", tozero: "tozero", s31: "reponse:secondes", verdict: "verdict", toloop: "toloop" });
  const CLOCK = [[0, 5], [T.brasier + 0.2, 30], [T.scene - 0.2, 38], [T.scene - 0.19, 0], [T.tobench, 8], [T.tozero - 0.01, 10], [T.tozero, 0], [T.s31, 31], [T.toloop, 31]];
  const clock = $("hud-clock");
  D.readout("hud-clock", (time) => {
    const s = Math.round(time >= T.toloop ? CLOCK[0][1] : along(CLOCK, time));
    clock.style.color = s >= 30 && time < T.verdict && (time < T.chez - 0.1 || time > T.tozero) ? "#ff5b2e" : "#e9e4d8";
    return `T+${s} s`;
  });
  // whose tree this is (the second line of the header)
  const who = $("hud-count-v");
  D.readout("hud-count-v", () => {
    const s = D.W.set, [w, c] = s === SET.VOISIN ? ["Le voisin", "#5cffb0"] : s === SET.LABO ? ["Un essai", "#e9e4d8"] : s === SET.COUPE || s === SET.AIGUILLE ? ["Ouvert", "#e9e4d8"] : ["Le tien", "#e9e4d8"];
    who.style.color = c;
    return w;
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
