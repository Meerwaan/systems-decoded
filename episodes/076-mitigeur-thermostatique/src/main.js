// DOSSIER 076 — Le mitigeur thermostatique. The film, assembled:
//   plan.js      where everything stands (the 073 bathroom's frame)   world.js   the state (FIRST), the camera (POSE0, VIEW), apply()
//   douche.js    the place: the 073 bathroom imported (salle, dressing, WC), the glass screen, the plumbing in the wall and the
//                cistern's inside (X-ray), the jet, the steam, the child's forearm
//   mitigeur.js  the system: the chrome bar thermostatic mixer, its column and head, THE CARTRIDGE and its wax cup
//   acte1.js   01 MENACE (accroche, promesse, scene)              acte2.js   02 AUTOPSIE (ouvre, eclate: the exploded cartridge)
//   acte2b.js  02 AUTOPSIE (principe: the wax in section; repos)  acte3.js   03 RÉPONSE (zero, reponse: the climax)
//   fin.js     chute, the comment (duel), like, the next file, the loop
// Each act only writes st / shot / cut / tl calls on times read off the script (D.times, cues of episode.json):
// they do not depend on each other, only on world.js.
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
const SIGNAL = "#ff5b2e";
const VEILLE = "#5cffb0";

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

  // THE HEADER, as the voice tells it (world.js, « THE HEADER »). No temperature, no duration (none is sourced for the flush).
  //   the clock: the cold water in words — « Froide » (ink) while it flows, « Faible » (signal) when the cistern drinks it,
  //   « Coupée » (signal) at zero — read off `cold`.
  //   « Part chaude »: the hot share of what reaches the head, in % — hot·(1 − spool) against cold·(1 + spool) — 50 % at rest,
  //   up when the cold thins, 100 % at « Zéro », 0 % (veille) once the spool has shut the hot. A reading of the picture.
  //   Past the loop: the first frame's.
  const toLoop = D.at("toloop");
  const W = (time) => (time >= toLoop ? FIRST : D.W);
  const clock = $("hud-clock");
  const count = $("hud-count");
  D.readout("hud-clock", (time) => {
    const c = W(time).cold;
    clock.style.color = c >= 0.85 ? INK : SIGNAL;
    return c >= 0.85 ? "Froide" : c > 0.12 ? "Faible" : "Coupée";
  });
  D.readout("hud-count-v", (time) => {
    const S = W(time);
    const h = Math.max(0, S.hot) * (1 - S.spool) / 2, c = Math.max(0, S.cold) * (1 + S.spool) / 2;
    const share = h + c < 0.02 ? 0 : h / (h + c);
    count.style.color = share > 0.6 ? SIGNAL : share < 0.05 ? VEILLE : INK;
    return `${Math.round(100 * share)} %`;
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
