// DOSSIER 065 — Portique antivol. The film, assembled:
//   plan.js       where everything stands           world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   magasin.js    the store at night aux rayons X: tills, queue, guard, doors and night; YOU, the bag (solid), the box, the pad
//   portique.js   the system: the two bornes (antenna loops, voyants, the salvo and the echo), the tag, the tuning fork
//   acte1.js      01 MENACE (accroche, promesse, scene)       acte2.js   02 AUTOPSIE (ouvre, eclate)
//   acte2b.js     (principe, repos)                           acte3.js   03 RÉPONSE (zero, reponse)
//   fin.js        chute, comment, like, abo, boucle
// Each act only writes st / shot / cut / tl calls on times read off the script (D.times, cues of episode.json).
//
// THE HEADER. The clock is the story's time, as the voice tells it: the passage and the alarm. It runs in real time
// through the hook and the scene (T+0 is « sonne », `choc`), stops on the bench (time stands still while we open the
// tag), jumps back to the passage at « Tu passes » (`tozero`) and runs in slow motion to the second « sonne »
// (`trigger`), then holds. Illustrative (a reconstitution), `sources` says so. The second readout is the lamelle's
// note, sourced (US7626502: ≈ 58 kHz): « 58 000/s » while it vibrates (`vib`), « muette » when still, « sourde » once
// the till has detuned it (`bias` < 0.5). Past the loop both read the first frame's values.
import { createStage } from "@kit/stage.js";
import { createDirector, along } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK, FACTS } from "./world.js";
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
  const stage = createStage($("stage"), { scale: SIZE, far: 8000, keySize: 2.5, ...LOOK }); // LOOK (world.js): the lens, the air, the surface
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

  // the story clock, key by key: real time from frame 0 to the bench, held, back to the passage at « Tu passes »,
  // slow motion to the alarm, held. Seconds of the story (T+0 = the gate rings).
  const choc = D.at("choc");
  const tobench = D.at("tobench");
  const tozero = D.at("tozero");
  const trigger = D.at("trigger");
  const toLoop = D.at("toloop");
  const CLOCK = [[0, -choc], [tobench, tobench - choc], [tozero, tobench - choc], [tozero + 0.01, -2], [trigger, 0]];
  const stamp = (s) => `T${s < 0 ? "−" : "+"}${Math.abs(s).toFixed(1).replace(".", ",")} s`;
  const clock = $("hud-clock");
  D.readout("hud-clock", (time) => {
    const w = time >= toLoop ? FIRST : D.W;
    clock.style.color = w.alarm > 0.5 ? SIGNAL : INK;
    return stamp(time >= toLoop ? CLOCK[0][1] : along(CLOCK, time));
  });
  const count = $("hud-count-v");
  const note = FACTS.hz.toLocaleString("fr-FR").replace(/\s/g, " ");
  D.readout("hud-count-v", (time) => {
    const w = time >= toLoop ? FIRST : D.W;
    if (w.bias < 0.5) {
      count.style.color = INK;
      return "sourde";
    }
    if (w.vib >= 0.1) {
      count.style.color = VEILLE;
      return `${note}/s`;
    }
    count.style.color = INK;
    return "muette";
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
