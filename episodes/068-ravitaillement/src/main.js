// DOSSIER 068 — Ravitaillement en vol. The film, assembled:
//   plan.js     where everything stands (no import, true scale)   world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   ciel.js     the sky: low sun, halo, cloud sea far below; and the next file's vignette (battery, booster)
//   phenix.js   the A330 MRTT Phénix, solid and painted          rafale.js  the Rafale, solid and painted, its fixed probe
//   model.js    the system, solid: the wing pod (turbine, pump, reel, brake), the 27 m hose, the drogue and its coupling
//   acte1.js    01 MENACE (accroche, promesse, scene)            acte2.js   02 AUTOPSIE (ouvre, eclate, principe, repos)
//   acte3.js    03 RÉPONSE (zero, reponse)                       fin.js     chute, comment, like, abo, boucle
// Each act only writes st / shot / cut / tl calls on times read off the script (D.times, cues of episode.json).
//
// THE HEADER IS THE STORY'S CLOCK, AS THE VOICE SAYS IT: « Contact » is T 0, « Cinq minutes : environ trois tonnes » is
// T+5 min 00. `clock` is the story's seconds from the contact (the acts move it: before, the approach counts DOWN —
// illustrative, `sources` says so; after, the transfer counts UP, fast: five minutes in a sentence). Under a minute it
// reads « T−8,4 s », from a minute « T+4 min 10 ».
// The SECOND READOUT changes with the contact. Before: « Rapproche · 2 nœuds » — the closing speed RELATIVE to the
// basket (`knots`), never the Rafale's speed (contre-vérification): veille in the good band (≈ 2 kt, brevets [S]),
// signal too soft (< 1) or too hard (> 3.5). After: « Reçu · 3,0 t » — the fuel taken (`fuel`, tonnes; ≈ 3 t in ≈ 5 min,
// colonel JC, Petit Journal Jakarta [S]), veille.
// The clock's colour: signal while the closing is out of the band, veille in the band and once plugged, ink otherwise.
// Past the loop both read the first frame's values.
import { createStage } from "@kit/stage.js";
import { createDirector } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK, CLOSING } from "./world.js";
import acte1 from "./acte1.js";
import acte2 from "./acte2.js";
import acte3 from "./acte3.js";
import fin from "./fin.js";

const $ = (id) => document.getElementById(id);
const INK = "#e9e4d8";
const VEILLE = "#5cffb0";
const SIGNAL = "#ff5b2e";

function build() {
  const stage = createStage($("stage"), { scale: SIZE, far: 90000, keySize: 2.5, ...LOOK }); // LOOK (world.js): the lens, the air, the surface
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
  const inBand = (k) => k >= CLOSING.soft && k <= CLOSING.hard;
  const clock = $("hud-clock");
  const count = $("hud-count");
  const label = $("hud-count-l");
  let shown = "";
  D.readout("hud-clock", (time) => {
    const w = W(time);
    const s = w.clock;
    clock.style.color = s >= 0 || inBand(w.knots) ? VEILLE : w.knots > 0.05 ? SIGNAL : INK;
    if (Math.abs(s) < 60) return `T${s < 0 ? "−" : "+"}${Math.abs(s).toFixed(1).replace(".", ",")} s`;
    const m = Math.floor(Math.abs(s) / 60);
    const r = Math.floor(Math.abs(s) % 60);
    return `T${s < 0 ? "−" : "+"}${m} min ${String(r).padStart(2, "0")}`;
  });
  D.readout("hud-count-v", (time) => {
    const w = W(time);
    const plugged = w.fuel > 0.005;
    const text = plugged ? "Reçu" : "Rapproche";
    if (text !== shown) { label.textContent = text; shown = text; }
    if (plugged) {
      count.style.color = VEILLE;
      return `${w.fuel.toFixed(1).replace(".", ",")} t`;
    }
    count.style.color = inBand(w.knots) ? VEILLE : w.knots > 0.05 ? SIGNAL : INK;
    const k = w.knots < 0.95 ? w.knots.toFixed(1).replace(".", ",") : String(Math.round(w.knots));
    return `${k} nœud${w.knots >= 1.5 ? "s" : ""}`;
  });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
