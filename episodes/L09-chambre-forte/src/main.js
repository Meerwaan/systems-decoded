// DOSSIER L09 — La chambre forte (format long, 16:9). The film, assembled:
//   plan.js      the numbers every file reads (no import) · matieres.js the matters · lumiere.js the light of each place · gens.js the people
//   porte boite salle usine nice fortaleza histoire londres anvers traces   the ten sets, one agent each (docs/L09-decors.md)
//   world.js     the places, the state (FIRST), the camera (POSE0, VIEW), apply() · panneaux.js the scoreboard, the header, the labels
//   chapters.js  ten files, one agent each (docs/L09-actes.md): only st / now / shot / cut / tl calls on times read off the script (D.at)
import "@kit/landscape.js"; // first: the 16:9 frame, before anything reads BRAND.W / BRAND.H
import { createStage } from "@kit/stage.js";
import { createDirector } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, FAR, CARD, KEYWORDS_SKIP, LOOK } from "./world.js";
import { scoreboard, enTete } from "./panneaux.js";
import CHAPTERS from "./chapters.js";

const $ = (id) => document.getElementById(id);
function build() {
  const stage = createStage($("stage"), { scale: SIZE, far: FAR, keySize: 2.5, air: LOOK.air, finish: LOOK.finish }); // keySize: a 2048 shadow map; lumiere.js then softens each sun itself
  window.SD.stage = stage; // lets `look` and the cover exporter pose the camera
  const world = buildWorld(stage), D = createDirector({ stage, first: FIRST, pose0: POSE0 });
  window.SD.S = D.S; // for the trial frames
  const ctx = { D, world, co: createCallouts(stage, $("callouts"), $("leaders")) };
  scoreboard(D); enTete(D);
  for (const chapter of CHAPTERS) chapter(ctx);
  D.verdict(D.at("chute:trop")); // the account's name lights up on the truth: « faite pour être trop longue »
  D.commit({ long: { chapters: CARD, keywords: { skip: KEYWORDS_SKIP } } });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}
window.SD = { build };
