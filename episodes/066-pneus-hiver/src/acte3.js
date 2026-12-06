// 03 · RÉPONSE — `tozero` 46,79 → `toverdict` 61,29. Plan: docs/066-actes.md › acte3.js (+ docs/066-actes-maj.md).
//   46,79  cut to the first frame's camera; the two cars rewind backwards into it (« On rejoue »), header 0 → 50
//   47,68  they roll again, side by side, the camera swings round your front-left tyre (« Cinquante… Même neige »)
//   50,65  « hiver » : your rims turn veille, « Ta voiture / Pneus hiver » on the tyre; « Tu freines » in profile (az −90)
//   52,24  cut to the bench, the section through the contact patch (az −90: the profile matches): « écrase » presses,
//          « s'ouvrent » opens and leans the sipes, punch on « mordent », « épouse » molds the rubber into the bumps
//   57,2   pull back to the whole tyre (cutaway closes) → 58,28 cut on the SAME framing round YOUR front-left hub on
//          the road (the whole == tyreRoad match, turned to az −130), the pull-back goes on to your car stopping at
//          the edge on « t'arrêtes » (halt): ruler 30 → 0 under you, the pedestrian crossing in front, 30 MÈTRES
//   Hands over: your car stopped at the edge (mine 0), the other beside it, mood 0 — fin.js cuts at `toverdict`.
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, STAGED, BENCHED, POSE0 } from "./world.js";
import { MINE, TYRE, hubAt, carZ } from "./plan.js";

const hub = (pos) => {
  const [x, y, z] = hubAt(MINE.x, pos, "FL");
  return { tx: x, ty: y, tz: z };
};

export default function acte3({ D, world }) {
  const { tl, st, now, shot, cut, path, punch, chip } = D;
  const t = D.times({
    tozero: "tozero",
    rejoue: "zero:rejoue",
    cinquante: "zero:cinquante",
    neige: "zero:neige",
    hiver: "zero:hiver",
    freines: "reponse:freines",
    tocoupe: "tocoupe",
    ecrase: "reponse:écrase",
    ouvrent: "reponse:ouvrent",
    mordent: "reponse:mordent",
    epouse: "reponse:épouse",
    toroad: "toroad",
    trente: "reponse:trente",
    halt: "halt",
    passage: "reponse:passage",
    toverdict: "toverdict",
  });
  setAct(tl, 3, t.tozero);

  /* ── « On rejoue. Cinquante à l'heure. Même neige. Cette fois, tu es en pneus hiver. Tu freines. » ── */
  // both cars identical, both on winter tyres now: they move together
  const roll0 = t.tozero + 0.62; // the rewind lands
  const brake = t.freines - 0.06;
  cut(t.tozero, SET.ROAD, POSE0, {
    ...STAGED, mine: 3, other: 3, kmh: 0, kmhOther: 0, lamps: 0, skid: 0, dipMine: 0, dipOther: 0, gripMine: 0,
    walker: 0, walk: 0, ruler: 0, rulerA: 30, rulerB: 0, fz: carZ(8.5), fs: 700,
  });
  st(t.tozero, 0.62, { mine: 9, other: 9, kmh: 50, kmhOther: 50 }, "power2.out"); // the rewind: backwards into the hook's frame
  st(roll0, brake - roll0, { mine: 6.9, other: 6.9, fz: carZ(7) }, "none"); // rolling at « fifty », slowed
  st(t.hiver - 0.05, 0.2, { gripMine: 1 }, "power1.inOut"); // your tyres go winter: a brief flash of the band, then veille only where they bite, while they brake (dipMine) — the header's readout too
  chip("chip-tienne", null, 96, 452, t.hiver - 0.05, t.tocoupe - 0.75);
  now(brake, { lamps: 1 });
  st(brake, 0.3, { dipMine: 1, dipOther: 1 }, "power2.out");
  st(brake, t.tocoupe - brake + 0.1, { mine: 6.62, other: 6.62, kmh: 44, kmhOther: 44 }, "power1.out");
  // the camera swings round your front-left tyre, low, to its profile (az −90) for the cut to the section
  path([
    [t.tozero, POSE0],
    [t.cinquante, { ...hub(8.88), az: -36, d: 320 }],
    [t.neige, { ...hub(8.3), az: -50, el: 2, d: 290 }],
    [t.hiver - 0.1, { ...hub(7.45), az: -70, el: 4, d: 285, shift: 90 }],
    [t.freines, { ...hub(6.9), az: -86, el: 3, d: 265 }],
    [t.tocoupe, { ...hub(6.64), az: -91, el: 3, d: 255 }],
  ]);

  /* ── « Le pneu écrase la neige. Ses lamelles s'ouvrent : des arêtes qui mordent. La gomme épouse chaque bosse. » ── */
  const away = t.epouse + 0.26; // the pull-back toward the whole tyre leaves (the molding is on)
  cut(t.tocoupe, SET.BENCH, VIEW.section, { ...BENCHED, slab: 1, cutaway: 1, rim: 1, litTread: 1, fy: 0, fs: 16 }); // retouche 07/12: litTread, the blocks outlined veille
  st(t.tocoupe, t.toroad - t.tocoupe, { rolled: 0.09 }, "none"); // rolling slowly, braking — retouche 07/12 (passe 3): even ("none", was power1.out): framed this close, the early rush blurred the blocks at 53–54 s
  st(t.ecrase - 0.05, 0.35, { press: 1 }, "power2.out");
  st(t.ouvrent - 0.05, 0.25, { sipes: 1, lean: 1 }, "power2.out");
  punch(t.mordent, 0.06);
  st(t.epouse - 0.05, 0.4, { hug: 1 }, "sine.inOut");
  const last = path([
    // retouche 07/12: closer (d 40 to 25): the blocks and their sipes read at 270 px
    // retouche 07/12 (DA 064): aim lowered onto the blocks and closer (d 30/26/25 → 22/18/17): blocks, sipes and
    // snow fill the frame, not the tyre's grey inside
    // retouche 07/12 (DA 064, passe 3): the cut blocks fill the subject band (≈ 750–1150), aim on them (ty −0.4),
    // longer lens (fov 29) rather than closer, el 14: the camera stays above ≈ 1.5 cm — below it, the tyre's inside
    // band burns white across the top of the frame (seen at el 4, d 8–14)
    // before « écrase » the uncrushed snow stands ≈ 1 cm higher: aim higher (ty 0.6), then follow the crush down
    [t.tocoupe, { ...VIEW.section, ty: 0.6, tz: -1, az: -96, el: 14, d: 7.9, fov: 29, shift: 50 }],
    [t.ecrase - 0.05, { ty: 0.6, tz: -1.4, az: -94, el: 14, d: 7.85 }], // held until the press starts
    [t.ecrase + 0.3, { ty: -0.4, tz: -1.7, az: -93, el: 14, d: 7.8 }],
    [t.ouvrent, { ty: -0.4, tz: -3, az: -88, el: 14, d: 7.6 }],
    [t.epouse, { tz: -1, az: -82, el: 13, d: 7.3 }],
    [away, { tz: -0.6, az: -81 }],
  ], { to: "rest" });
  // the whole tyre, the framing the road tyre has after the cut (VIEW.whole turned to az −130: 50° in 1 s, not 70°)
  const WHOLE = { ...VIEW.whole, az: -130, shift: -60 }; // lower: the road tyre sits under the giant figure
  shot(away, t.toroad - away, WHOLE, "sine.inOut", last.d);
  st(away + 0.25, t.toroad - away - 0.3, { cutaway: 0, litTread: 0, fy: TYRE.r, fs: 60 }, "sine.inOut");

  /* ── « Trente mètres… et tu t'arrêtes au bord du passage. » ── */
  const arrive = t.halt - t.toroad;
  cut(t.toroad, SET.ROAD, { ...WHOLE, ...hub(2.5) }, {
    ...STAGED, mine: 2.5, other: 2.5, kmh: 44, kmhOther: 44, lamps: 1, skid: 0, dipMine: 1, dipOther: 1, gripMine: 1,
    walker: 1, walk: 0.06, ruler: (30 - 2.5) / 30, rulerA: 30, rulerB: 0, fz: carZ(0), fs: 900,
  });
  st(t.toroad, arrive, { mine: 0, other: 0, ruler: 1, kmh: 0, kmhOther: 0 }, "sine.out");
  st(t.halt, 0.7, { dipMine: 0, dipOther: 0 }, "back.out(3)"); // the nose rebounds as the car settles
  st(t.halt, 0.25, { mood: 0 }, "power1.inOut");
  st(t.toroad, t.toverdict - t.toroad, { walk: 0.36 }, "none"); // in front of your bonnet ≈ 0.28 on « passage »
  // retouche 07/12: hideAt halt + 0.45 (was toverdict − 0.34): out before the pedestrian walks under it
  keyFigure(tl, { at: t.toroad + 0.1, hideAt: t.halt + 0.45, value: 30, count: 0, unit: "mètres", kicker: "Arrêtée en", tone: "veille" });
  path([
    [t.toroad, { ...WHOLE, ...hub(2.5) }],
    [t.toroad + 0.7, { ...hub(1.2), ty: 50, az: -140, el: 9, d: 560, shift: -50 }],
    // retouche 07/12 (DA 064, point 7): the climax low, facing the lamps, closer — then still pushing in to the verdict
    // (shift −150: the pedestrian's head stays under the giant 30 MÈTRES while it is up)
    [t.halt + 0.2, { ...VIEW.stop, el: 5, d: 820, az: -162, shift: -150 }],
    [t.toverdict, { az: -167, el: 4, d: 740 }],
  ]);
}
