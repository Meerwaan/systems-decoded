// DOSSIER 054 — Démolition. The film, assembled:
//   plan.js    where everything stands            world.js   the sets, the state (FIRST), the camera (POSE0, VIEW), apply()
//   tour.js    the tower at true scale, X-ray, its ten mined levels, its fall, the dust, the pile
//   site.js    the perimeter, the barrier, you, the residents, the post and the 200 m cable, the neighbours, the town
//   model.js   the system on the bench: the column, its mine holes, charges, delay detonators, wires, line, exploder
//   acte1.js   01 MENACE (accroche, promesse, scène)             acte2.js   02 AUTOPSIE, the bench (ouvre, éclaté, principe)
//   acte2b.js  02 AUTOPSIE, the tower (800 kg / 19 000 t, repos)  acte3.js   03 RÉPONSE (zéro, la réponse)
//   fin.js     chute, ce qui est dû et le commentaire, like, prochain dossier, boucle
// Each act only writes st / shot / cut / tl calls on times read off the script (cues of episode.json).
//
// THE HEADER IS THE STORY'S CLOCK. Its big readout is the time of day at Loos, as the voice says it: the hook is the
// fall already running (11:30:01 →), « une seconde avant »… the tower stands again and the clock runs at the real
// rate (11:29:20 →); it holds during the autopsy on the bench; the cut to « Onze heures trente » puts it 2,6 s before
// 11:30:00, reached exactly on « Zéro »; it runs through the fall. On the chute (« ça dure des mois ») it becomes a
// calendar that turns back month by month from Juil. 2025 (illustrative: « pendant plusieurs mois », mairie de Loos;
// rehousing since 2020 — `sources` says so). Signal while the tower comes down, veille once it is down.
// Its second readout, « Niveaux tirés », counts the mined levels that have fired: n / 10 (« dix niveaux », Batiweb).
// Past the loop both read the first frame's values (D.loop slides the state back).
import { createStage } from "@kit/stage.js";
import { createDirector, along } from "@kit/direct.js";
import { createCallouts } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK } from "./world.js";
import acte1 from "./acte1.js";
import acte2 from "./acte2.js";
import acte2b from "./acte2b.js";
import acte3 from "./acte3.js";
import fin from "./fin.js";

const $ = (id) => document.getElementById(id);
const INK = "#e9e4d8";
const VEILLE = "#5cffb0";
const SIGNAL = "#ff5b2e";
const MONTHS = ["Janv.", "Févr.", "Mars", "Avr.", "Mai", "Juin", "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc."];
const pad = (n) => String(n).padStart(2, "0");
/** Seconds relative to 11:30:00 → « 11:29:57 ». */
const hms = (s) => {
  const t = Math.floor(11 * 3600 + 30 * 60 + s + 1e-6);
  return `${pad(Math.floor(t / 3600))}:${pad(Math.floor(t / 60) % 60)}:${pad(t % 60)}`;
};
const falling = (W) => (W.fire > 0.001 && W.fall < 0.98) || (W.fall > 0.001 && W.fall < 0.98);

function build() {
  const stage = createStage($("stage"), { scale: SIZE, far: 160000, keySize: 2.5, ...LOOK }); // LOOK (world.js): the lens, the air, the surface
  window.SD.stage = stage; // lets `look` and the cover exporter pose the camera
  const world = buildWorld(stage);
  const D = createDirector({ stage, first: FIRST, pose0: POSE0 });
  window.SD.S = D.S; // for the trial frames
  const co = createCallouts(stage, $("callouts"), $("leaders"));

  const ctx = { D, world, co };
  acte1(ctx);
  acte2(ctx);
  acte2b(ctx);
  acte3(ctx);
  fin(ctx);

  const t = D.times({
    tostand: "tostand", tobench: "tobench", tozero: "tozero", zero: "count0", toverdict: "toverdict",
    mois: "mois", murs: "chute$", tocta: "tocta", toloop: "toloop",
  });
  const run0 = t.tostand + 0.3;
  const held = -40 + (t.tobench - run0);
  const CLOCK = [
    [0, 1], [t.tostand - 0.02, 1 + t.tostand], // the hook: the fall already running
    [run0, -40], [t.tobench, held], [t.tozero - 0.01, held], // « une seconde avant… » then the scene, at the real rate; held on the bench
    [t.tozero, t.tozero - t.zero], [t.zero, 0], [t.toverdict, t.toverdict - t.zero], // « Onze heures trente… Zéro. » and the fall
  ];
  const endClock = t.toverdict - t.zero;
  const clock = $("hud-clock");
  const count = $("hud-count");
  D.readout("hud-clock", (time) => {
    const W = time >= t.toloop ? FIRST : D.W;
    if (time >= t.toloop) {
      clock.style.color = SIGNAL;
      return hms(CLOCK[0][1]);
    }
    if (time >= t.toverdict && time < t.tocta) {
      // the calendar: Juil. 2025, then one month back every quarter of a second from « mois » to the end of the chute
      const back = time < t.mois ? 0 : Math.floor((Math.min(time, t.murs) - t.mois) / 0.25) + 1;
      const m = 6 - back;
      clock.style.color = INK;
      return `${MONTHS[((m % 12) + 12) % 12]} ${2025 + Math.floor(m / 12)}`;
    }
    clock.style.color = falling(W) ? SIGNAL : W.fall >= 0.98 ? VEILLE : INK;
    return hms(time >= t.toverdict ? endClock : along(CLOCK, time));
  });
  D.readout("hud-count-v", (time) => {
    const W = time >= t.toloop ? FIRST : D.W;
    const n = Math.round(10 * Math.min(1, Math.max(0, W.fire)));
    count.style.color = n === 0 ? INK : W.fall >= 0.98 ? VEILLE : SIGNAL;
    return `${n}/10`;
  });

  D.commit({ hook: ["accroche", "promesse"] });
  const wrap = D.at("rewind"); stage.onUpdate((time) => world.apply(D.W, time >= wrap ? time - D.END : time));
  stage.start();
  return D.tl;
}

window.SD = { build };
