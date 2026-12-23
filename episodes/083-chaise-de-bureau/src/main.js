// DOSSIER 083 — La chaise de bureau. The film, assembled:
//   plan.js      where everything stands, the first two seconds, the seams of the short cut      world.js   the state (FIRST), the camera (POSE0, VIEW), apply()
//   chaise.js    THE HERO: the gaming chair          verin.js   the gas column, closed and cut open
//   personne.js  the sitter                          chambre.js the room, the street, THE LIGHTS          outils.js   small tools (the 082's)
//   acte1.js   01 MENACE (accroche, promesse, scene)      acte2.js   02 AUTOPSIE (ouvre, eclate: the chair opens)
//   acte2b.js  02 AUTOPSIE (principe, repos, seuil)       acte3.js   03 RÉPONSE (zero, reponse: the climax)
//   fin.js     chute, the comment, the like, the next file, the loop
// Each act only writes st / shot / cut / path / tl calls on times read off the script: they depend on world.js alone.
import { createStage } from "@kit/stage.js";
import { createDirector, along } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK, RACCORD } from "./world.js";
import acte1 from "./acte1.js";
import acte2 from "./acte2.js";
import acte2b from "./acte2b.js";
import acte3 from "./acte3.js";
import fin from "./fin.js";

const $ = (id) => document.getElementById(id);

function build() {
  const stage = createStage($("stage"), { scale: SIZE, far: 3000, keySize: 2.5, ...LOOK }); // LOOK (world.js): the lens, the air, the surface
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

  // THE HEADER. One clock that only goes forward, in the film and across the seams of the short cut: a countdown to the « Zéro » the voice says, whole
  // seconds, held where the two sides of a seam must read the same (7.80 = 12.37), then up to the drop, and still. Past the loop: the first frame's.
  const T = D.times({ tozero: "tozero", zero: "zero", s: "trigger", toloop: "toloop" });
  const [A0, A1] = RACCORD.A.t, C0 = RACCORD.C.t[0];
  const CLOCK = [[0, -9], [A0 - 0.3, -5], [A1 + 0.3, -5], [C0 - 0.8, -1], [C0 - 0.5, 0], [T.zero, 0], [RACCORD.C.t[1] + 0.6, 0], [T.s + 0.4, 5], [T.toloop, 5]];
  D.readout("hud-clock", (time) => { const s = Math.round(time >= T.toloop ? CLOCK[0][1] : along(CLOCK, time)); return s < 0 ? `T−${-s} s` : `T+${s} s`; });
  // the second line of the header: the lever. Nobody touches it: that is the whole mystery
  const lever = $("hud-count-v");
  D.readout("hud-count-v", () => { const on = D.W.manette > 0.5; lever.style.color = on ? "#5cffb0" : "#e9e4d8"; return on ? "Tirée" : "Lâchée"; });

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
