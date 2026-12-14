// DOSSIER 075 — L'étincelle de la prise. The film, assembled:
//   plan.js     where everything stands             world.js   the set, the state (FIRST), the camera (POSE0, VIEW), apply()
//   salon.js    the living room, its evening sun, the floor lamp, the sofa, THE VACUUM (its motor and coil in X-ray)
//   prise.js    the system: THE SOCKET (double frame), THE PLUG and its cord, the contacts, terminals, box; the point, the bridge, THE ARC
//   acte1.js   01 MENACE (accroche, promesse, scene)            acte2.js   02 AUTOPSIE (ouvre, eclate: the exploded socket, the section)
//   acte2b.js  02 AUTOPSIE (principe: the arc in section; repos: the vacuum's coil)   acte3.js   03 RÉPONSE (zero, reponse: the climax)
//   fin.js     chute, the three calls to action, the loop
// Each act only writes st / shot / cut / tl calls on times read off the script (D.times, cues of episode.json):
// they do not depend on each other, only on world.js.
import { createStage } from "@kit/stage.js";
import { createDirector } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK, PULL, currentAt } from "./world.js";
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

  // THE HEADER, as the story goes (world.js, « THE HEADER »). No duration, no voltage, no temperature (none is said).
  //   the clock: the contact in words — « Branché », « Un point » (signal) while the contact narrows, « Arc » (signal) while it
  //   burns, « Coupé » once the pins have left, « Éteint » when the vacuum is switched off and still plugged.
  //   « Courant »: its value in % of the peak, 50 Hz, off `flick` (plan.js currentAt) — 0 % when nothing flows.
  // Past the loop: the first frame's.
  // (retouche 13/12) the first frame's header from the spark of the loop (« douche » − 0.07), not from `toloop`: « Arc » lit 0.6 s early
  const tIgn = D.at("rewind") - 0.07;
  const W = (time) => (time >= tIgn ? FIRST : D.W);
  const flowing = (w) => w.arc > 0.05 || (w.pull < PULL.part && w.run > 0.05);
  const clock = $("hud-clock");
  const count = $("hud-count");
  D.readout("hud-clock", (time) => {
    const w = W(time);
    let word = "Branché", hot = false;
    if (w.arc > 0.3) { word = "Arc"; hot = true; }
    else if (w.run > 0.05 && w.pull >= PULL.shrink[0] && w.pull < PULL.alveole && (w.pull < PULL.part || w.melt > 0.05 || w.burst > 0.05)) { word = "Un point"; hot = true; }
    else if (w.pull >= PULL.part) word = "Coupé";
    else if (w.run < 0.05) word = "Éteint";
    clock.style.color = hot ? SIGNAL : INK;
    return word;
  });
  D.readout("hud-count-v", (time) => {
    const w = W(time);
    count.style.color = w.arc > 0.3 ? SIGNAL : INK;
    // the arc in real time (the hook, the loop's last frames): the current is full, never « Arc 0 % » on a zero of `flick`
    const full = w.arc > 0.3 && (w.flick > 1000 || time < 2.6 || time >= tIgn);
    return flowing(w) ? `${full ? 100 : Math.round(100 * Math.abs(currentAt(w.flick)))} %` : "0 %";
  });

  // THE CURRENT'S CURVE (#wave, the top slot, `wave` 0–1): the sine scrolls with `flick`, the dot stays at the centre and rides
  // it; the dot is signal while the arc burns, ink otherwise. 1 ms = 19 px: a half period (10 ms) = 190 px. One thing at a time in
  // the top slot: the acts keep `wave` at 0 while a giant figure, a chip or a panel is there.
  const wave = $("wave"), wavePath = $("wave-path"), waveDot = $("wave-dot");
  D.readout("wave-k", (time) => {
    const w = W(time);
    wave.style.opacity = String(w.wave);
    if (w.wave > 0.001) {
      const ms = ((w.flick % 20) + 20) % 20;
      wavePath.setAttribute("transform", `translate(${(-ms * 19).toFixed(1)} 0)`);
      waveDot.setAttribute("cy", (110 - 80 * currentAt(w.flick)).toFixed(1));
      waveDot.setAttribute("fill", w.arc > 0.05 ? SIGNAL : INK);
    }
    return "Courant";
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
