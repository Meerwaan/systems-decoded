// HORS-SÉRIE 08 — Lentille de contact : the promo of the L08, vertical. The film, assembled:
//   world.js   the L08's world, as it is (no new set), the state (FIRST), the portrait poses
//   acte1.js   01 MENACE    accroche → scene (your eye breathing, the lens, the wall, the cornea that swells, the paper)
//   acte2.js   02 L'USINE   ouvre → relance (the lens opens; the two shells, the drop, the bubble, the vacuum, the UV)
//   acte3.js   (02)         test (« Une caméra » → « Rejetée », played whole, the lens blown off)
//   fin.js     03 RENDEZ-VOUS comment → boucle (the duel on your fingertip, #film over the miniature, the loop)
// Each act only writes st / now / shot / cut / path / tl calls on times read off the script, and starts with a cut to a
// complete state (AT.* + what differs): they do not depend on each other, only on world.js.
//
// THE HEADER OF THIS HORS-SÉRIE: the place or the step of the line (S.step), and the OXYGEN where the long sources it
// (oxyOn: 100 % the bare eye, « < 1 % » under the vacuum bell) — then, on `youtube`, where the answer is (`yt`).
import { createStage } from "@kit/stage.js";
import { createDirector } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, FAR, LOOK, ride, STEP, L08_LENGTH } from "./world.js";
import acte1 from "./acte1.js";
import acte2 from "./acte2.js";
import acte3 from "./acte3.js";
import fin from "./fin.js";

const $ = (id) => document.getElementById(id);
const PLACE = {
  // ≤ 13 characters of 52 px mono: the header's title (« Lentille de contact ») takes the rest of the line
  [STEP.EYE]: "Ton œil",
  [STEP.LENS]: "Ta lentille",
  [STEP.MOULDS]: "Étape 01/05",
  [STEP.DROP]: "Étape 02/05",
  [STEP.LIGHT]: "Étape 03/05",
  [STEP.CONTROL]: "Contrôle",
};
/** The oxygen as the header writes it (the L08's values): 100 → "100 %", 0.9 → "< 1 %". */
const fmtOxy = (p) => (p >= 99.5 ? "100 %" : p >= 1 ? `≈ ${Math.round(p)} %` : "< 1 %");

function build() {
  // LOOK (the L08's): the air and the surface for the whole film; the lens is a pose number (CLOSE / SHARP)
  const stage = createStage($("stage"), { scale: SIZE, far: FAR, keySize: 2.5, air: LOOK.air, finish: LOOK.finish });
  window.SD.stage = stage; // lets `look` and the cover exporter pose the camera
  const world = buildWorld(stage);
  // `ride` (the L08's): with S.ride 1 on the line, a shot is written around the hero at along = rideAt and follows it
  const D = createDirector({ stage, first: FIRST, pose0: POSE0, ride });
  window.SD.S = D.S; // for the trial frames
  const co = createCallouts(stage, $("callouts"), $("leaders"));

  const ctx = { D, world, co };
  acte1(ctx);
  acte2(ctx);
  acte3(ctx);
  fin(ctx);

  // the place: your eye, the lens, the step of the line — then, on `youtube`, the long's length
  const length = `${Math.floor(L08_LENGTH / 60)} MIN ${String(L08_LENGTH % 60).padStart(2, "0")}`;
  D.readout("hud-clock", () => (D.W.yt > 0.5 ? `Film ${length}` : PLACE[Math.round(D.W.step)] ?? PLACE[STEP.EYE]));
  // the oxygen (veille) — then where the answer is (veille)
  const count = $("hud-count");
  D.readout("hud-count-l", () => (D.W.yt > 0.5 ? "Réponse" : "Oxygène"));
  D.readout("hud-count-v", () => {
    count.style.color = "#5cffb0";
    if (D.W.yt > 0.5) {
      count.style.opacity = "1";
      return "Sur YouTube";
    }
    count.style.opacity = D.W.oxyOn > 0.5 ? "1" : "0";
    return fmtOxy(D.W.oxy);
  });

  D.commit({ hook: ["accroche", "promesse", "curiosite"] });
  // THE LOOP: the oxygen pairs move with the time (each on its own period: no warp can bring them back). From the cut at
  // `toloop` the world's time restarts at −(END − toloop) and reaches 0 on the last frame: they are where frame 1 has them
  const back = D.at("toloop");
  stage.onUpdate((time) => world.apply(D.W, time >= back ? time - D.END : time));
  stage.start();
  return D.tl;
}

window.SD = { build };
