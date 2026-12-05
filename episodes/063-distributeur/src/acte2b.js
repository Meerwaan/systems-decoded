// 02 · AUTOPSIE (suite) — principe, repos (toprincipe → tozero).
// The plan, phrase by phrase: docs/063-actes.md § acte2b.js (+ docs/063-actes-maj.md). Enters with a cut at
// `toprincipe` (the station, calm); leaves at `tozero` back on the hook's frame, the façade just splitting
// (`burst` 0.08), `marked` 0 (acte3 cuts to VIEW.wide).
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED, POSE0 } from "./world.js";

export default function acte2b({ D }) {
  const { tl, st, shot, cut, chip, punch } = D;
  const t = D.times({
    toprincipe: "toprincipe", butin: "principe:butin", emporte: "principe:emporté", chez: "principe:Chez",
    encre: "principe:l'encre", k20: "k20", indelebile: "principe:Indélébile", papier: "principe:papier",
    repos: "repos", arrive: "repos:arrive", declenche: "repos:déclenche", accident: "repos:accident",
    jour: "repos:jour", explose: "repos:explose", tozero: "tozero",
  });
  const top = (id, from, to) => chip(id, null, 96, 470, from, to); // the top slot, one thing at a time

  // « Pourquoi ? Le butin devient inutilisable, avant même d'être emporté. » — the station calm, the safe and its four
  // cassettes; the ink takes every bundle (the whole loot), the label's value goes out with it. `marked` stays 0.
  // Not VIEW.slot: aimed at the hero in its slot (d 95 as at d 200, fov 14.5) a milky glass band fills the top of the
  // frame, behind the header.
  const toNote = t.chez - 0.12;
  cut(t.toprincipe, SET.STATION, VIEW.vault, { ...STAGED, marked: 0 });
  // retouche 01/12: pulled back and lower (the top cassette went under the header); sine.out to get there early
  shot(t.toprincipe, toNote - t.toprincipe, { ...VIEW.vault, d: 255, az: -47, el: 13, shift: -25 }, "sine.out");
  top("chip-butin", t.butin - 0.05, t.emporte - 0.15);
  st(t.butin + 0.42, t.emporte - 0.16 - (t.butin + 0.42), { ink: 1, litBills: 0.6 }, "none");

  // « Chez un fabricant, l'encre couvre au moins vingt pour cent de chaque billet. » — the bench, the note standing,
  // the stain spreading from its corner; the giant figure alone in the top slot, the note under it.
  const NOTE = { ...VIEW.note, d: 62, az: -34, shift: -150, side: -90 };
  cut(toNote, SET.BENCH, NOTE, { ...BENCHED, note: 1, explode: 0 });
  shot(toNote, t.indelebile - 0.25 - toNote, { ...NOTE, d: 56, az: -40, el: 10 }, "sine.inOut");
  st(t.encre, 1.9, { stain: 1 }, "sine.inOut");
  keyFigure(tl, { at: t.k20 - 0.15, hideAt: t.indelebile - 0.3, value: 20, count: 0.5, unit: "pour cent de chaque billet", kicker: "Au moins", tone: "veille" });
  punch(t.k20, 0.06);

  // « Indélébile : elle ne part pas sans abîmer le papier. » — into the stained corner, the section opens: the fibres,
  // the ink between them.
  shot(t.indelebile - 0.25, 1.5, VIEW.section, "sine.inOut", 56);
  shot(t.indelebile + 1.25, t.repos - 0.12 - (t.indelebile + 1.25), { ...VIEW.section, d: 22, az: -64, el: 17 }, "sine.inOut");
  st(t.indelebile, 1.2, { section: 1 }, "sine.inOut");
  top("chip-indelebile", t.indelebile - 0.02, t.papier - 0.12);

  // « Le reste du temps, il veille, sans personne. » — the station at night, nobody: the four cassettes in the safe,
  // their control boxes breathing veille.
  const toRest = t.repos - 0.12;
  const toDrip = t.arrive - 0.24;
  // (from az −34 a pillar of the shop crosses the frame and a milky band sits under the header: stay on −42 → −52)
  cut(toRest, SET.STATION, { ...VIEW.vault, d: 255, az: -46, el: 13, shift: -20 }, { ...STAGED, marked: 0 }); // retouche 01/12: framed lower, the stack under the header (shift −70 showed the safe's top glass)
  shot(toRest, toDrip - toRest, { ...VIEW.vault, d: 245, az: -50, el: 13, shift: -20 }, "sine.inOut");

  // « Il arrive même qu'il se déclenche par accident. » — the bench, the cassette whole: the box crackles, one drop
  // beads on the first note, seen through the window (the pose seen by the cassette's builder), the camera closing in.
  // retouche 01/12: pulled back above the lid (at d 80 → 60 the lid's glass was a milky slab across the top)
  const DRIP = { fov: 30, side: 0, roll: 0, drift: 0.3, dof: 8, tx: 0, ty: 7, tz: -8, d: 115, az: -58, el: 20, shift: 40 };
  cut(toDrip, SET.BENCH, DRIP, { ...BENCHED });
  shot(toDrip, t.jour - 0.28 - toDrip, { ...DRIP, tz: -10, d: 100, az: -61, el: 19, shift: 40 }, "sine.inOut");
  st(t.declenche - 0.05, 0.25, { glitch: 1 }, "power2.out");
  st(t.accident + 0.1, 0.35, { glitch: 0 }, "sine.inOut");
  st(t.accident - 0.08, 0.5, { drip: 1 }, "power2.out");
  top("chip-accident", t.accident - 0.12, t.jour - 0.5);

  // « Et un jour… ton distributeur explose. » — cut onto the hook's frame, the façade whole; on « explose » it splits.
  const toHook = t.jour - 0.28;
  cut(toHook, SET.STATION, POSE0, { ...STAGED, marked: 0 });
  shot(toHook, t.tozero - toHook, { ...POSE0, d: 300, az: -31 }, "sine.inOut");
  st(t.explose - 0.04, 0.45, { burst: 0.08, flash: 0.6 }, "power2.in");
  punch(t.explose, 0.06);
}
