// DOSSIER 077 — Le chargeur qui siffle. The film, assembled:
//   plan.js     where everything stands             world.js   the set, the state (FIRST), the camera (POSE0, VIEW), apply()
//   chambre.js  the bedroom at night, the bedside lamp, the bed and THE SLEEPER, the phone, THE HAND; 075's socket, imported
//   chargeur.js the system: THE CHARGER and its cable; inside, the bridge, THE TRANSISTOR, THE TRANSFORMER, THE CONTROLLER; the rings
//   acte1.js   01 MENACE (accroche, promesse, scene)              acte2.js   02 AUTOPSIE (ouvre, eclate: the exploded charger)
//   acte2b.js  02 AUTOPSIE (principe: the ear; repos: the X-ray)   acte3.js   03 RÉPONSE (zero, reponse: the climax)
//   fin.js     chute, the three calls to action, the loop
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
const SVG = "http://www.w3.org/2000/svg";
const INK = "#e9e4d8";
const VEILLE = "#5cffb0";

/** THE EAR (#ear, the top slot): the band of what an ear hears, sharp at 20 000; beyond it, the switching as a tight wave
 *  (silent); inside it, the packets and their pauses (heard). Built once, here, from fixed numbers (no randomness). */
function buildEar() {
  const fast = $("ear-fast"), pack = $("ear-pack");
  // the switching: a tight zigzag beyond the band's edge (x 520 → 760), period 10 px
  let d = "M520 85";
  for (let x = 520; x < 760; x += 10) d += `L${x + 5} 55L${x + 10} 115`;
  const path = document.createElementNS(SVG, "path");
  path.setAttribute("d", d);
  fast.append(path);
  // the packets: four bars, a pause, four bars… (one period 120 px), on a strip twice the band's width so it can scroll
  for (let p = 0; p < 9; p++) {
    const x0 = p * 120;
    for (let b = 0; b < 4; b++) {
      const r = document.createElementNS(SVG, "rect");
      r.setAttribute("class", "ear-bar");
      r.setAttribute("x", String(x0 + b * 14));
      r.setAttribute("y", "52");
      r.setAttribute("width", "8");
      r.setAttribute("height", "66");
      r.setAttribute("rx", "3");
      pack.append(r);
    }
    const g = document.createElementNS(SVG, "rect");
    g.setAttribute("class", "ear-gap");
    g.setAttribute("x", String(x0 + 62));
    g.setAttribute("y", "52");
    g.setAttribute("width", "48");
    g.setAttribute("height", "66");
    g.setAttribute("rx", "6");
    pack.append(g);
  }
}

function build() {
  const stage = createStage($("stage"), { scale: SIZE, far: 6000, keySize: 2.5, ...LOOK }); // LOOK (world.js): the lens, the air, the surface
  window.SD.stage = stage; // lets `look` and the cover exporter pose the camera
  const world = buildWorld(stage);
  const D = createDirector({ stage, first: FIRST, pose0: POSE0 });
  window.SD.S = D.S; // for the trial frames
  const co = createCallouts(stage, $("callouts"), $("leaders"));
  buildEar();

  // every chip starts hidden: each act shows its own with D.chip (index.html lists them, act by act)
  for (const el of document.querySelectorAll(".chip--live")) D.tl.set(el, { opacity: 0 }, 0);

  const ctx = { D, world, co };
  acte1(ctx);
  acte2(ctx);
  acte2b(ctx);
  acte3(ctx);
  fin(ctx);

  // THE HEADER, as the story goes (world.js, « THE HEADER »).
  //   the clock: the countdown to the full battery, in real seconds, from « T−37 s » on the first frame to « Pleine » on « Zéro »
  //   (veille); « Seul » once the cable has left the phone or the charger (the charger alone in the socket).
  //   « Batterie »: `charge`, in whole %.
  // Past the loop's rewind: the first frame's.
  const tZero = D.at("zero"), tRew = D.at("rewind");
  const W = (time) => (time >= tRew ? FIRST : D.W);
  const clock = $("hud-clock");
  D.readout("hud-clock", (time) => {
    const w = W(time);
    const t = time >= tRew ? 0 : time;
    if (t < tZero) {
      clock.style.color = INK;
      return `T−${Math.ceil(tZero - t)} s`;
    }
    clock.style.color = VEILLE;
    return w.unplug > 0.5 || w.cable < 0.5 ? "Seul" : "Pleine";
  });
  const count = $("hud-count");
  D.readout("hud-count-v", (time) => {
    const w = W(time);
    const c = Math.max(0, Math.min(100, Math.floor(w.charge + 1e-6)));
    count.style.color = c >= 100 ? VEILLE : INK;
    return `${c} %`;
  });

  // THE EAR (#ear, `ear` 0–1, `cad` 0–1, `gaps` 0–1): the band lights as the sound enters it; the packets scroll with `ring`
  // (one packet period = 120 px); the pauses light veille with `gaps`. One thing at a time in the top slot: the acts keep
  // `ear` at 0 while a giant figure, a chip or a panel is there.
  const ear = $("ear"), band = $("ear-band"), fast = $("ear-fast"), pack = $("ear-pack");
  D.readout("ear-k", (time) => {
    const w = W(time);
    ear.style.opacity = String(w.ear);
    if (w.ear > 0.001) {
      const cad = Math.max(0, Math.min(1, w.cad)), gaps = Math.max(0, Math.min(1, w.gaps));
      band.style.fillOpacity = String(0.1 + 0.25 * cad);
      fast.style.opacity = String(1 - cad);
      pack.style.opacity = String(cad);
      const f = w.ring - Math.floor(w.ring);
      pack.setAttribute("transform", `translate(${(-120 - f * 120).toFixed(1)} 0)`);
      pack.style.setProperty("--bar", String(1 - 0.7 * gaps));
      pack.style.setProperty("--gap", String(gaps));
    }
    return "Ton oreille";
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
