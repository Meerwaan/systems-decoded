// DOSSIER L08 — La lentille de contact (format long, 16:9). The film, assembled:
//   plan.js      the numbers every set reads (no import: the sets are built at the same time against it)
//   world.js     the sets, the state (FIRST), the camera (POSE0, VIEW, HAND, ride), the steps of the line (STEPS), apply()
//   chapters.js  the chapter files in order — each one only writes st / shot / cut / tl calls on times read
//                off the script (D.at), and starts with its half of a seam: they do not depend on each other
// The page carries no captions: chapter cards, keywords and the header; the words go in the .srt (npm run srt).
//
// THE HEADER: the step of the line (« Étape 03 / 05 · La lumière »; the test chapter keeps step 4 and reads « Le contrôle »:
// S.ctrl), and ONE readout that is either the OXYGEN (oxyOn: in % of the open air — 100 the open eye, ≈ 33 % the closed
// eye, « < 1 % » under the vacuum bell, « ÷ 300 » at the mould; veille, or signal when oxyBad) or a TEMPERATURE (tempOn:
// the autoclave, « 121 °C »). Its label follows what it reads. Sourced values only (docs/L08-actes.md, the common top).
import "@kit/landscape.js"; // first: the 16:9 frame, before anything reads BRAND.W / BRAND.H
import { createStage } from "@kit/stage.js";
import { createDirector } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { lineHud, fmtTemp } from "@kit/long.js";
import { buildWorld, FIRST, POSE0, SIZE, FAR, STEPS, CARD, KEYWORDS_SKIP, LOOK, ride } from "./world.js";
import CHAPTERS from "./chapters.js";

const $ = (id) => document.getElementById(id);

// (CSS colours: the header is HTML — signal #ff5b2e, veille #5cffb0, ink #e9e4d8)
/** The oxygen as the header writes it: 100 → "100 %", 33 → "≈ 33 %", 0.9 → "< 1 %", 0.33 → "÷ 300". Encoded −1 − % (a temperature is ≥ 0). */
const fmtOxy = (p) => (p >= 99.5 ? "100 %" : p >= 1 ? `≈ ${Math.round(p)} %` : p >= 0.5 ? "< 1 %" : "÷ 300");

function build() {
  // LOOK (world.js): the air and the surface for the whole film; the lens is a pose number (CLOSE / SHARP), never the film's
  const stage = createStage($("stage"), { scale: SIZE, far: FAR, keySize: 2.5, air: LOOK.air, finish: LOOK.finish });
  window.SD.stage = stage; // lets `look` and the cover exporter pose the camera
  const world = buildWorld(stage);
  // `ride` (world.js): with S.ride 1 on the line, every shot is written around the hero at along = rideAt and follows it
  const D = createDirector({ stage, first: FIRST, pose0: POSE0, ride });
  window.SD.S = D.S; // for the trial frames
  const co = createCallouts(stage, $("callouts"), $("leaders"));

  const ctx = { D, world, co };
  for (const chapter of CHAPTERS) chapter(ctx);

  const W = D.W;
  lineHud(stage, {
    steps: STEPS,
    step: () => Math.round(W.etape),
    temp: () => (W.oxyOn > 0.5 ? -1 - W.oxy : W.tempOn > 0.5 ? W.temp : null),
    off: "Hors chaîne",
    fmt: (v) => (v < 0 ? fmtOxy(-1 - v) : fmtTemp(v)),
    tone: (v) => (v < 0 ? (W.oxyBad > 0.5 ? "#ff5b2e" : "#5cffb0") : "#e9e4d8"),
  });
  // the readout's label follows what it reads; the test chapter names its step « Le contrôle » (step 4 kept)
  const label = document.querySelector(".hud__temp-l");
  const readBox = document.querySelector(".hud__temp"); // hidden when it reads nothing (no « Température — » on the bench)
  let lastOn = null;
  const stepName = $("hud-step-t");
  let lastLabel = null;
  let lastName = null;
  stage.onProject(() => {
    const t = W.oxyOn > 0.5 ? "Oxygène (air libre = 100 %)" : "Température";
    if (t !== lastLabel) label.textContent = lastLabel = t;
    const on = W.oxyOn > 0.5 || W.tempOn > 0.5;
    if (on !== lastOn) readBox.style.visibility = (lastOn = on) ? "visible" : "hidden";
    const k = Math.round(W.etape);
    const name = W.ctrl > 0.5 ? "Le contrôle" : k > 0 ? STEPS[k - 1] : "";
    if (name !== lastName) stepName.textContent = lastName = name;
  });

  // a chapter that shows something better than a keyword says so: D.quiet(from, to)
  D.commit({ long: { chapters: CARD, keywords: { skip: KEYWORDS_SKIP } } });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
