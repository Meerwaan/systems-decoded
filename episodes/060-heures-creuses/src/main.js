// DOSSIER 060 — Heures creuses. The film, assembled:
//   plan.js    where everything stands            world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   model.js   the system: the contactor (coil, armature, two contacts, handle), 016's 2 A breaker, the Linky (dry contact, dial)
//   couloir.js the place: the couloir, the placard, 016's wall and board, the bathroom, the water heater, the 20 A line
//   reseau.js  the grid: France and its homes (L02's map), the curve, the rows of boards, the next file's siren
//   acte1.js   01 MENACE (0 → tobench)            acte2.js   02 AUTOPSIE « on l'ouvre », the exploded view (→ toprincipe)
//   acte2b.js  the principle, the rest (→ tozero) acte3.js   03 RÉPONSE, winter 2022 (→ toverdict)   fin.js  chute, CTAs, loop
// Each act only writes st / shot / cut / tl calls on times read off the script (cues of episode.json).
//
// THE HEADER IS THE STORY'S CLOCK. Its big readout is the time the voice says, from `hour` (12 = 12:00:00): noon
// sharp at the hook (the contactor closes because the heures creuses begin), held through the promise, running from
// « Midi pile » in the scene; on the bench it holds; in the rest it may run through a whole day (the dial turns with
// it); in winter 2022 11:59:50 → 12:00:00 → 12:30. Its second readout says which hours the meter is in: « Heures
// creuses » (veille) or « pleines » (ink), from `hc` (sourced: winter plages 11 h–17 h possible, Enedis 10/11/2026;
// 2022: the heating linked to the heures creuses, 12 h–14 h, Enedis 16/11/2022). During winter 2022 (`archive` 1)
// the header's title reads « Hiver 2022 ». Past the loop all three read the first frame's values.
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
const pad = (n) => String(Math.floor(n)).padStart(2, "0");
/** 12.5 → « 12:30:00 » (wraps past 24 h). */
const clockOf = (hour) => {
  const s = Math.round((((hour % 24) + 24) % 24) * 3600) % 86400;
  return `${pad(s / 3600)}:${pad((s % 3600) / 60)}:${pad(s % 60)}`;
};

function build() {
  const stage = createStage($("stage"), { scale: SIZE, far: 90000, keySize: 2.5, ...LOOK }); // LOOK (world.js): the lens, the air, the surface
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
  D.readout("hud-clock", (time) => clockOf(W(time).hour));
  const count = $("hud-count");
  D.readout("hud-count-v", (time) => {
    const creuses = W(time).hc >= 0.5;
    count.style.color = creuses ? VEILLE : INK;
    return creuses ? "creuses" : "pleines";
  });
  D.readout("hud-title", (time) => (W(time).archive >= 0.5 ? "Hiver 2022" : "Heures creuses"));

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
