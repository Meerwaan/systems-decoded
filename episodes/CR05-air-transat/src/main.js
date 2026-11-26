// CR05 — Air Transat 236 (Compte à rebours · 05). The film, assembled:
//   plan.js       the maquettes, where everything stands (no import): the A330 and its fuel system, the right nacelle opened, the
//                 deck and its two screens, the documents, the world around (a model at the subject's scale), the fuel's tonnes
//   world.js      the state (FIRST), the camera (POSE0, VIEW, AT, lookFrom, placeOf), STAGED / BENCHED, apply(), the gauge #jauge
//   avion.js · piste.js (+ habillage.js) · cockpit.js   the maquettes (one agent each)
//   acte1.js   accroche → seuil     (0 → tot1 29,82)          06:26 the second engine; 19 min; how the crossfeed works; 2,5 t/h
//   acte2.js   t1 → t3              (tot1 → tot4 59,90)       00:52 Toronto, the engine change, the bulletin; 04:38 the crack; 05:33 ADV
//   acte2b.js  t4 → t6              (tot4 → toverdict 88,70)  05:36 the crossfeed opened; 05:45 the Azores; 06:13, 06:23, 06:26, the RAT
//   acte2c.js  defaut → t7          (toverdict → toissue 107,84)  02 LE DÉFAUT: the procedure from memory; 06:38 the loop, 06:45 the runway
//   acte3.js   issue → depuis       (toissue → tocta 129,91)  stopped, 306 and not one dead; 03 DEPUIS: the recount, 3,5 t, isolate
//   fin.js     comment → boucle     (tocta → end)             the two camps, ≈ 4 t; the question; abo (Mont-Blanc); the loop
// Each act only writes st / shot / path / cut / chip / tl calls on times read off the script (D.times, cues of episode.json): they do
// not depend on each other, only on world.js.
import { createStage } from "@kit/stage.js";
import { createDirector } from "@kit/direct.js";
import { crHud } from "@kit/reconstitution.js";
import { createCallouts, setAct } from "@kit/overlay.js";
import { buildWorld, FIRST, POSE0, SIZE, LOOK } from "./world.js";
import acte1 from "./acte1.js";
import acte2 from "./acte2.js";
import acte2b from "./acte2b.js";
import acte2c from "./acte2c.js";
import acte3 from "./acte3.js";
import fin from "./fin.js";

const $ = (id) => document.getElementById(id);

function build() {
  const stage = createStage($("stage"), { scale: SIZE, far: 200000, keySize: 2.5, ...LOOK });
  window.SD.stage = stage; // lets `look` and the cover exporter pose the camera
  const world = buildWorld(stage);
  const D = createDirector({ stage, first: FIRST, pose0: POSE0 });
  window.SD.S = D.S; // for the trial frames
  const co = createCallouts(stage, $("callouts"), $("leaders"));

  const ctx = { D, world, co };
  acte1(ctx);
  acte2(ctx);
  acte2b(ctx);
  acte2c(ctx);
  acte3(ctx);
  fin(ctx);

  // THE HEADER (kit/lib/reconstitution.js crHud): the real time in UTC (the report's hours — the page writes « UTC » beside the clock:
  // at Toronto the takeoff is 20:52 the evening before, never said), hours and minutes — the voice says no seconds. Each stage OPENS on
  // its hour: the clock jumps 0.24 s before the beat, IN THE BREATH before the hour is said (every stage has 0.39 to 0.74 s of it; the
  // clack of the grid `sfx` sits there). 06:26 on the first frame (« Six heures vingt-six »), held through principe and seuil; then
  // 00:52 → 04:38 → 05:33 → 05:36 → 05:45 → 06:13 → 06:23 (`mayday`, in the breath before « Mayday ») → 06:26 (`puis6`, in the breath
  // after « Puis ») → 06:38 → 06:45 (`quarante`, in the breath before « six heures quarante-cinq »); it stays on 06:45 through the issue
  // (the plane stops); « 2002 » at `todepuis` (the recount alert, Airbus SB A330-28-3080, 21/05/2002 — sources). Under it, the time
  // left until the runway (06:45): T−19 min on the first frame (« dix-neuf minutes de plané »), then with each hour, T−0 at 06:45; it
  // fades at `toissue` (the count is over) and comes back at `toloop`.
  const k = (beat) => D.at(beat) - 0.24;
  const CLOCK = [
    [0, "06:26"], [k("t1"), "00:52"], [k("t2"), "04:38"], [k("t3"), "05:33"], [k("t4"), "05:36"], [k("t5"), "05:45"], [k("t6"), "06:13"],
    [D.at("mayday"), "06:23"], [D.at("puis6"), "06:26"], [k("t7"), "06:38"], [D.at("quarante"), "06:45"], [D.at("todepuis"), "2002"],
  ];
  const LEFT = [
    [0, 1140], [k("t1"), 21180], [k("t2"), 7620], [k("t3"), 4320], [k("t4"), 4140], [k("t5"), 3600], [k("t6"), 1920],
    [D.at("mayday"), 1320], [D.at("puis6"), 1140], [k("t7"), 420], [D.at("quarante"), 0],
  ];
  crHud(D, { clock: CLOCK, remain: { keys: LEFT, step: true } });
  D.tl.to("#hud-remain", { opacity: 0, duration: 0.25, ease: "power2.in" }, D.at("toissue"));
  D.tl.set("#hud-remain", { opacity: 1 }, D.at("toloop"));
  // « UTC » beside the clock while it tells the night's hours; off on « 2002 », back with the loop
  D.tl.to("#hud-utc", { opacity: 0, duration: 0.2 }, D.at("todepuis") - 0.1);
  D.tl.set("#hud-utc", { opacity: 1 }, D.at("toloop"));
  // the acts of the header: 01 L'HEURE from the first frame, 02 LE DÉFAUT on `defaut`, 03 DEPUIS on `depuis` (D.loop puts 01 back)
  setAct(D.tl, 1, 0);
  setAct(D.tl, 2, D.at("toverdict"));
  setAct(D.tl, 3, D.at("todepuis"));

  D.commit({ hook: ["accroche", "promesse"] });
  stage.onUpdate((time) => world.apply(D.W, time));
  stage.start();
  return D.tl;
}

window.SD = { build };
