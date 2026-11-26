// DOSSIER 058 — Hors-jeu. The film, assembled:
//   plan.js    where everything stands            world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   model.js   the system: the connected ball (envelope, bladder, suspension, inertial sensor, its trace), the lab of
//              act 2 (kicker, one tracking camera, the strobe), the booth; the boot and the tracking camera stade.js reuses
//   stade.js   the stadium seen like an X-ray, the ten cameras under the roof, the 22 players and their skeletons,
//              the referee, the offside line and the old margin
//   acte1.js   01 MENACE (0 → tobench)            acte2.js   02 AUTOPSIE, the bench (tobench → torepos)
//   acte3.js   « Sous le toit » → « But refusé » (torepos → toverdict)       fin.js   chute, calls to action, loop
// Each act only writes st / shot / cut / tl calls on times read off the script (cues of episode.json).
//
// THE HEADER IS THE STORY'S INSTANT. Its big readout is the story clock, `clock` (world.js): story seconds from the
// passer's contact — « T−1,234 s » before, « T 0,000 s » on it, « T+0,900 s » after —, with the thousandths, because
// the whole film is about an instant. Signal while the clock runs before the contact, veille ON it (|clock| < 0.002:
// the sensor's resolution, 2 ms), ink after. The acts never write it: they move `clock`, the header follows.
// Its second readout, « Mesures », is what the sensor has counted since T−4 s at 500 a second (`sources`): it runs
// with the clock, stops when the clock stops. Past the loop both read the first frame's values (FIRST).
import { createStage } from "@kit/stage.js";
import { createDirector } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK, RATE } from "./world.js";
import { T } from "./plan.js";
import acte1 from "./acte1.js";
import acte2 from "./acte2.js";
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
  acte3(ctx);
  fin(ctx);

  const toLoop = D.at("toloop");
  const clockEl = $("hud-clock");
  const stamp = (s) => {
    const r = Math.round(s * 1000) / 1000;
    if (Math.abs(r) < 0.0005) return "T 0,000 s";
    return `T${r < 0 ? "−" : "+"}${Math.abs(r).toFixed(3).replace(".", ",")} s`;
  };
  D.readout("hud-clock", (time) => {
    const c = (time >= toLoop ? FIRST : D.W).clock;
    clockEl.style.color = Math.abs(c) < 0.002 ? VEILLE : c < 0 ? SIGNAL : INK;
    return stamp(c);
  });
  D.readout("hud-count-v", (time) => {
    const c = (time >= toLoop ? FIRST : D.W).clock;
    return String(Math.max(0, Math.floor(RATE.sensor * (c - T.start)))).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
