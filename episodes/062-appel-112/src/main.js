// DOSSIER 062 — Appel au 112. The film, assembled:
//   plan.js       where everything stands           world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   fosse.js      the ditch at night: 025's road, the car of glass on its roof, you in your belt, your hand, the mist
//   telephone.js  the system: the phone, its screen, its two receivers, the processor, the message; the bench's props
//   campagne.js   the countryside (a maquette): the relay antenna and its zone, the farms' Wi-Fi, the satellites, the
//                 message's flight; and the call centre's room and its map
//   acte1.js      01 MENACE (accroche, promesse, scene)     acte2.js   02 AUTOPSIE (ouvre, eclate, principe, repos)
//   acte3.js      03 RÉPONSE (zero, reponse)                fin.js     chute, comment, like, abo, boucle
// Each act only writes st / shot / cut / tl calls on times read off the script (D.times, cues of episode.json).
//
// THE HEADER IS THE AML WINDOW, as the voice says it: « vingt secondes au plus » (EENA). Its clock is `search`, the
// seconds left: « 0:20 » armed on « Vingt » (held), it starts running on « cherche » (scene), is held through the
// autopsy, runs again from « L'appel passe » and STOPS when the message leaves (« part »): the value it stops on is
// illustrative (`sources` says so) — the acts tween `search`, nothing here invents time. Its second readout is where
// your position is: « Inconnue » (signal) · « Recherche » (ink) · « Envoyée » (veille) — `pos` 0, 1, 2.
// Past the loop both read the first frame's values.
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
const VEILLE = "#5cffb0";
const SIGNAL = "#ff5b2e";

function build() {
  // far: the top view of the maquette stands ≈ 5 km up over a land 4,5 km wide
  const stage = createStage($("stage"), { scale: SIZE, far: 1500000, keySize: 2.5, ...LOOK }); // LOOK (world.js): the lens, the air, the surface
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
  const W = (time) => (time >= toLoop ? FIRST : D.W);
  const clock = $("hud-clock");
  const count = $("hud-count-v");
  D.readout("hud-clock", (time) => {
    const w = W(time);
    const s = Math.max(0, Math.ceil(w.search - 1e-6));
    clock.style.color = w.pos > 1.5 ? VEILLE : INK;
    return `0:${String(s).padStart(2, "0")}`;
  });
  D.readout("hud-count-v", (time) => {
    const p = Math.round(W(time).pos);
    count.style.color = p >= 2 ? VEILLE : p === 1 ? INK : SIGNAL;
    return p >= 2 ? "Envoyée" : p === 1 ? "Recherche" : "Inconnue";
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
