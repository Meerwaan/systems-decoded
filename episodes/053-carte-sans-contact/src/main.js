// DOSSIER 053 — Carte sans contact. The film, assembled:
//   plan.js      where everything stands             world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   tram.js      the tram aux rayons X, the crowd, you, the stranger and his bag, the quay and the passer-by
//   carte.js     the system: your card (its sheets, the coil, the gold module, the chip)
//   terminal.js  the stranger's terminal, its coil, its field, the ruler (and the passer-by's reader)
//   acte1.js     01 MENACE     acte2.js   02 AUTOPSIE     acte3.js   03 RÉPONSE     fin.js     chute, calls to action, loop
// Each act only writes st / shot / cut / tl calls on times read off the script (cues of episode.json).
//
// THE HEADER IS THE CARD'S QUESTION: « is the terminal close enough for it to answer? ». Its big readout is the gap,
// in cm, from your card to the terminal's face — the numbers the voice says (« le terminal est à dix », « trois
// centimètres »); ink while it is beyond the reach, signal within it. Its second readout, « Portée », is the reach the
// card answers at: ≈ 4 cm (Service-Public F2910, « environ quatre centimètres » in the voice), veille. Bag away (gap ≥
// 30, before it is pressed and once the stranger is off): « — ». Past the loop both read the first frame's values.
import { createStage } from "@kit/stage.js";
import { createDirector } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK } from "./world.js";
import acte1 from "./acte1.js";
import acte2 from "./acte2.js";
import acte3 from "./acte3.js";
import fin from "./fin.js";

const $ = (id) => document.getElementById(id);
const INK = "#e9e4d8";
const SIGNAL = "#ff5b2e";

function build() {
  const stage = createStage($("stage"), { scale: SIZE, far: 8000, keySize: 2.5, ...LOOK }); // LOOK (world.js): the lens, the air, the surface
  window.SD.stage = stage; // lets `look` and the cover exporter pose the camera
  const world = buildWorld(stage);
  const D = createDirector({ stage, first: FIRST, pose0: POSE0 });
  window.SD.S = D.S; // for the trial frames
  const co = createCallouts(stage, $("callouts"), $("leaders"));

  const ctx = { D, world, co };
  acte1(ctx);
  acte2(ctx);
  acte3(ctx);
  fin(ctx);

  const toLoop = D.at("toloop");
  const clock = $("hud-clock");
  D.readout("hud-clock", (time) => {
    const W = time >= toLoop ? FIRST : D.W;
    const away = W.gap >= 30 || W.leave > 0.5;
    clock.style.color = !away && W.gap <= W.reach + 0.05 ? SIGNAL : INK;
    return away ? "— cm" : `${W.gap < 2.95 ? W.gap.toFixed(1).replace(".", ",") : Math.round(W.gap)} cm`;
  });
  D.readout("hud-count-v", () => "≈ 4 cm");

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
