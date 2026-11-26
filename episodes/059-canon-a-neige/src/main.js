// DOSSIER 059 — Canon à neige. The film, assembled:
//   plan.js    where everything stands            world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   model.js   the system, solid: the fan gun on its tower — cowling, fan, nozzle ring, nucleators, valves,
//              compressor, probe, cabinet
//   gerbe.js   the plume of drops, the hero drop (scale model), the drop that stays water, the beads, the two piles
//   piste.js   the piste at night, X-ray: the grass, the floodlight's halo, the sign, the crests, the fog bank
//   acte1.js   01 MENACE     acte2.js   02 AUTOPSIE     acte3.js   03 RÉPONSE     fin.js     chute, calls to action, loop
// Each act only writes st / shot / cut / tl calls on times read off the script (cues of episode.json).
//
// THE HEADER IS THE CANNON'S QUESTION. Its big readout is the THERMOMETER, `thermo` (« +2 °C », « −2 °C »: what the
// voice says). Its second readout, « Humide », is the WET-BULB, `humid`, one decimal (« −2,8 °C », « −2,0 °C »: the
// table of docs/faits § 4) — « — » until the voice names it (repos:humide); veille at or under the start threshold
// (START, −2,5: it snows), signal above (too warm). THE GAUGE (#gauge, `gauge` 0–1) puts both on one scale in the top
// slot, −4 → +3 °C, with the start line: « Le thermomètre descend… la température humide remonte » — the ink needle
// slides down, the wet-bulb's slides up past the line, they meet at −2 (in fog the two are the same). The acts never
// write the header: they move `thermo`, `humid`, `gauge`. Past the loop everything reads FIRST (D.loop slides it back).
import { createStage } from "@kit/stage.js";
import { createDirector } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK, START } from "./world.js";
import acte1 from "./acte1.js";
import acte2 from "./acte2.js";
import acte3 from "./acte3.js";
import fin from "./fin.js";

const $ = (id) => document.getElementById(id);
const INK = "#e9e4d8";
const VEILLE = "#5cffb0";
const SIGNAL = "#ff5b2e";
/** French temperature: « +2 », « −2,8 », « 0 » (a real minus sign, a comma). */
const degrees = (v, decimals = 0) => {
  const r = Number(v.toFixed(decimals));
  const s = Math.abs(r).toFixed(decimals).replace(".", ",");
  return r > 0 ? `+${s}` : r < 0 ? `−${s}` : s;
};
const LO = -4;
const HI = 3;
const at = (v) => `${(100 * (Math.min(HI, Math.max(LO, v)) - LO)) / (HI - LO)}%`;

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
  acte3(ctx);
  fin(ctx);

  const toLoop = D.at("toloop");
  const named = D.at("humide"); // « Il en tire la température humide »: from here the second readout shows it
  const count = $("hud-count");
  D.readout("hud-clock", (time) => `${degrees((time >= toLoop ? FIRST : D.W).thermo)} °C`);
  D.readout("hud-count-v", (time) => {
    const W = time >= toLoop ? FIRST : D.W;
    if (time < named || time >= toLoop) {
      count.style.color = INK;
      return "—";
    }
    count.style.color = W.humid <= START + 1e-6 ? VEILLE : SIGNAL;
    return `${degrees(W.humid, 1)} °C`;
  });

  // the gauge: its ticks once, its needles every frame
  const gauge = $("gauge");
  for (let v = LO; v <= HI; v++) {
    const tick = Object.assign(document.createElement("div"), { className: "gauge__tick", textContent: degrees(v) });
    tick.style.left = at(v);
    gauge.append(tick);
  }
  $("gauge-line").style.left = at(START);
  $("gauge-line-l").style.left = at(START);
  $("gauge-cold").style.width = at(START);
  const gT = $("gauge-t");
  const gH = $("gauge-h");
  const gTv = $("gauge-t-v");
  const gHv = $("gauge-h-v");
  const paintGauge = (time) => {
    const W = time >= toLoop ? FIRST : D.W;
    gauge.style.opacity = String(Math.min(1, Math.max(0, W.gauge)));
    if (W.gauge <= 0.001) return;
    gT.style.left = at(W.thermo);
    gH.style.left = at(W.humid);
    gTv.textContent = degrees(W.thermo);
    gHv.textContent = degrees(W.humid, 1);
    gH.classList.toggle("is-signal", W.humid > START + 1e-6);
  };

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => {
    world.apply(D.W, time);
    paintGauge(time);
  });
  stage.start();
  return D.tl;
}

window.SD = { build };
