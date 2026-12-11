// DOSSIER B01 — Booster de batterie. The film, assembled:
//   plan.js     where everything stands (no import, true scale)   world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   voiture.js  the car and the place: frost morning, low sun, bonnet open, the engine bay (X-ray), the dash, the boot
//   model.js    the system: the lead battery (X-ray, dead) and the pocket booster (solid, generic), lead, clamp box, clamps, flows
//   071-bouilloire/src/cuisine.js, bouilloire.js — the next file's kitchen and kettle, imported as they are (`abo` only)
//   acte1.js    01 MENACE (accroche, promesse, scene)            acte2.js   02 AUTOPSIE (ouvre, eclate, principe)
//   acte2b.js   02 AUTOPSIE, end (repos: the clamps, the gate)   acte3.js   03 RÉPONSE (zero, reponse)
//   fin.js      chute, comment, like, abo, boucle
// Each act only writes st / shot / cut / tl calls on times read off the script (D.times, cues of episode.json).
//
// THE HEADER IS THE STORY'S CLOCK, AS THE VOICE SAYS IT: « Zéro. Tu tournes la clé. » is T 0 — the key's second turn, the
// booster on. `clock` is the story's seconds to it (the acts move it: the scene counts down in real time, « on l'ouvre »
// stops it, the repos takes it to the last seconds, act 3 counts up). Illustrative: `sources` says so. Under a minute it
// reads « T−8,4 s », from a minute « T−1 min 15 ».
// THE SECOND READOUT is your battery's voltage (`volts`): « Ta batterie · ≈ 12,4 V ». Three sourced values only (plan.js
// VOLTS): 12,4 at rest (ink), 4,2 the dive and 8 the cranking (signal under 10). ≤ 0 prints « — » (act 3, the booster on:
// no source gives that voltage). Past the loop both read the first frame's values.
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
    const s = W(time).clock;
    clock.style.color = s >= 0 ? VEILLE : INK;
    if (Math.abs(s) < 60) return `T${s < 0 ? "−" : "+"}${Math.abs(s).toFixed(1).replace(".", ",")} s`;
    const m = Math.floor(Math.abs(s) / 60);
    const r = Math.floor(Math.abs(s) % 60);
    return `T${s < 0 ? "−" : "+"}${m} min ${String(r).padStart(2, "0")}`;
  });
  D.readout("hud-count-v", (time) => {
    const v = W(time).volts;
    if (v <= 0.05) { count.style.color = INK; return "—"; }
    count.style.color = v < 10 ? SIGNAL : INK;
    return `≈ ${v.toFixed(1).replace(".", ",")} V`;
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
