// DOSSIER 073 — Le siphon. The film, assembled:
//   plan.js     where everything stands             world.js   the set, the state (FIRST), the camera (POSE0, VIEW), apply()
//   salle.js    the bathroom, its morning sun, the floor and the back wall that turn to X-ray, the door, the suitcase, the shower
//   siphon.js   the system: THE WC and its S-bend, the shower drain and THE U, the pipes, the stack, the seals, the sewer air
//   acte1.js   01 MENACE (accroche, promesse, scene)        acte2.js   02 AUTOPSIE (ouvre, eclate: the exploded drain, in the room)
//   acte2b.js  02 AUTOPSIE (principe: the U in section; repos)  acte3.js   03 RÉPONSE (zero, reponse: the climax)
//   fin.js     chute, the three calls to action, the loop
// Each act only writes st / shot / cut / tl calls on times read off the script (D.times, cues of episode.json):
// they do not depend on each other, only on world.js.
import { createStage } from "@kit/stage.js";
import { createDirector } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK, SHOWER } from "./world.js";
import acte1 from "./acte1.js";
import acte2 from "./acte2.js";
import acte2b from "./acte2b.js";
import acte3 from "./acte3.js";
import fin from "./fin.js";

const $ = (id) => document.getElementById(id);
const INK = "#e9e4d8";
const SIGNAL = "#ff5b2e";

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

  // THE HEADER, as the voice tells it (world.js, « THE HEADER »). No duration, no number of days (none is sourced).
  //   the clock: the shower's trap in words — « Plein » while the seal holds, « Sec » in signal once the water is below the dip
  //   (`level` < SHOWER.open: the scene back from holidays, the climax « Plus de bouchon » → « se reforme »).
  //   « Garde »: the seal in % — 100 at the crest, 0 at the dip — read off the same `level`. Past the loop: the first frame's.
  const toLoop = D.at("toloop");
  const seal = (level) => Math.max(0, Math.min(1, (level - SHOWER.open) / (1 - SHOWER.open)));
  const clock = $("hud-clock");
  const count = $("hud-count");
  D.readout("hud-clock", (time) => {
    const level = time >= toLoop ? FIRST.level : D.W.level;
    const dry = level < SHOWER.open;
    clock.style.color = dry ? SIGNAL : INK;
    return dry ? "Sec" : "Plein";
  });
  D.readout("hud-count-v", (time) => {
    const s = seal(time >= toLoop ? FIRST.level : D.W.level);
    count.style.color = s < 0.35 ? SIGNAL : INK;
    return `${Math.round(100 * s)} %`;
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
