// DOSSIER 063 — Distributeur de billets. The film, assembled:
//   plan.js      where everything stands           world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   station.js   the petrol station aux rayons X: shop, canopy, pumps, road, the counter and its till, your palm, the smoke
//   facade.js    the cash machine in the wall: its façade (solid) that bursts, the flash, the safe (X-ray) and its slots
//   cassette.js  the system: the cassette (bundle, control box, ink reservoir, the ink front) and the loose note (makeNote)
//   acte1.js     01 MENACE (accroche, promesse, scene)        acte2.js   02 AUTOPSIE (ouvre, eclate)   acte2b.js (principe, repos)
//   acte3.js     03 RÉPONSE (zero, reponse)                   fin.js     chute, comment, like, abo, boucle
// Each act only writes st / shot / cut / tl calls on times read off the script (D.times, cues of episode.json).
//
// THE HEADER IS THE RACE THE VOICE SAYS: « avant que la fumée retombe ». No delay is sourced (docs/faits/063-*.md:
// « ne pas le transformer en durée »), so the clock counts NO seconds: it is a gauge of the smoke still in the air,
// « FUMÉE ■■■■■■ » (six cells, 1 − settle, while there is smoke), emptying as it comes down; « VEILLE » when there is no smoke
// (the repos, the bench). Its second readout is the share of the bundle marked, « Marqués 0 → 100 % » (`marked`):
// the whole bundle, [S] Enderi relaying OCP. Past the loop both read the first frame's values.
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
const CELLS = 6;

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
  const W = (time) => (time >= toLoop ? FIRST : D.W);
  const clock = $("hud-clock");
  const count = $("hud-count");
  D.readout("hud-clock", (time) => {
    const w = W(time);
    const left = 1 - w.settle; // the smoke still up: full as soon as there is smoke, empty when it has come down
    if (w.smoke < 0.02) {
      clock.style.color = VEILLE;
      return "VEILLE";
    }
    clock.style.color = SIGNAL;
    const n = Math.max(0, Math.min(CELLS, Math.ceil(left * CELLS - 1e-6)));
    return `FUMÉE ${"■".repeat(n)}${"□".repeat(CELLS - n)}`;
  });
  D.readout("hud-count-v", (time) => {
    const m = W(time).marked;
    count.style.color = m > 0.005 ? VEILLE : INK;
    return `${Math.round(100 * m)} %`;
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
