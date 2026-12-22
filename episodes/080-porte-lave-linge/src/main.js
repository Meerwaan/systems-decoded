// DOSSIER 080 — La porte du lave-linge. The film, assembled:
//   plan.js       where everything stands           world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   buanderie.js  the laundry room and THE MACHINE (painted cabinet, porthole, drum, door, plug)
//   verrou.js     the system: THE LOCK (hook, slide, pawl, blade, resistance, contact, case), apart, in section, in the machine
//   enfant.js     your child, whole, on the handle         route.js   the road and the turret radar (beat abo)
//   acte1.js   01 MENACE (accroche, promesse, scene)       acte2.js   02 AUTOPSIE (ouvre, eclate: the lock apart)
//   acte2b.js  02 AUTOPSIE (principe, repos, seuil)        acte3.js   03 RÉPONSE (zero, reponse: the climax)
//   fin.js     chute, the comment, the like, the next file, the loop
// Each act only writes st / shot / cut / path / tl calls on times read off the script: they depend on world.js alone.
import { createStage } from "@kit/stage.js";
import { createDirector, along } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK, RPM } from "./world.js";
import acte1 from "./acte1.js";
import acte2 from "./acte2.js";
import acte2b from "./acte2b.js";
import acte3 from "./acte3.js";
import fin from "./fin.js";

const $ = (id) => document.getElementById(id);
const INK = "#e9e4d8";
const SIGNAL = "#ff5b2e";

function build() {
  const stage = createStage($("stage"), { scale: SIZE, far: 30000, keySize: 2.5, ...LOOK }); // LOOK (world.js): the lens, the air, the surface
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

  // THE HEADER, as the voice tells it. The clock counts to the moment the current is cut (« Zéro »): it runs through the
  // hook and the scene, holds through the autopsy, runs again from the threshold, then the two minutes of act 3 go by
  // speeded up (0:00 → 2:00 on « Clac »; the instant the drum stops is not sourced: `sources`). Signal on zero.
  // « Tambour »: 1,000 rpm × `spin`: it falls with the drum the picture shows. Past the loop: the first frame's.
  const toLoop = D.at("toloop");
  const CLOCK = [[0, -16], [D.at("tobench"), -2], [D.at("seuil"), -2], [D.at("zero"), 0], [D.at("reponse"), 0], [D.at("trigger"), 120]];
  const clock = $("hud-clock");
  D.readout("hud-clock", (time) => {
    const c = time >= toLoop ? CLOCK[0][1] : along(CLOCK, time);
    clock.style.color = c > -2 && c < 1 ? SIGNAL : INK;
    const s = c < 0 ? Math.ceil(-c - 1e-3) : Math.floor(c + 1e-3);
    return `T${c < -1e-3 ? "−" : "+"}${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  });
  D.readout("hud-count-v", (time) => `${String(Math.round((RPM * (time >= toLoop ? FIRST.spin : D.W.spin)) / 10) * 10).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} tr/min`);

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
