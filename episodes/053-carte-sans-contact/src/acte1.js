// 01 · MENACE — from the first frame to « Alors… » (0 → tobench). ONE move, two cuts: the hook is a single path of
// the camera round your card and the stranger's terminal; a cut to the whole tram (toscene) and the scene is a second
// path, from the crowd down to your hip, into the bag, then up to the line map; a cut to your pocket (topocket) and the
// camera pushes on the card until the tram goes out round it on « Alors… ». Act 2 cuts to the bench from there.
//
// THE HOOK (gap 3, the bag crushed on you: the state of the first frame).
//   « Ta carte paie. »            POSE0, through your glass body: the card at three quarters, the terminal right behind
//                                 it. From frame 1 the rings run out of the terminal and the light runs round the coil,
//                                 the chip wakes, and on « paie » the terminal's screen ticks (veille); the camera pushes
//   « Sans sortir de ta poche. »  a pull-back: the glass pocket round the card. « Ta carte »
//   « Elle n'a pas de pile. »     the camera turns round the card while its plastic turns to glass: a wire and a chip,
//                                 nothing else — and with the terminal's field gone, all of it dark. « Pile · Aucune »
//   « Le terminal d'un inconnu l'allume… »   up to the terminal in the bag, the gloved hand on it; the field grows out
//                                 of its face, the rings touch the card on « l'allume » and its coil lights again
//   « …et elle lui répond. »      the chip awake; the terminal's field dips in three jolts AT THE TERMINAL (nothing
//                                 leaves the card), the bits born one by one on its screen
//   « Combien il peut te prendre ? »  through you and the card onto the screen: the masked digits race
// THE SCENE (a cut: the whole tram, the bag away).
//   « Tram bondé. »               the module at hip height, packed; you are named
//   « Un sac se plaque contre toi. »  on « plaque » the bag comes on your hip (40 → 10 cm: the header reads it), the
//                                 stranger leans on you; the camera comes down to your hip
//   « Dedans, son terminal, montant tapé. »  into the glass bag: the gloved finger types four keys, the four masked
//                                 places fill — the fourth on « tapé »
//   « Il descend au prochain arrêt. »  the camera lifts its eyes to the line map over the door: the next stop breathes
//   « Ta carte… ne te demandera rien. »  a cut to your pocket: the card dark, the rings dying 6 cm short of it
//   (breath) « Alors… »            the camera pushes on the card; the tram stops; the tram goes out round it
//
// The header reads `gap` (main.js): 3 cm in signal through the hook, « — » once the bag is away, 10 cm in ink from
// « plaque » on. `mood` stays 1 (signal) for the whole act.
import { setAct } from "@kit/overlay.js";
import { SET, STAGED, VIEW, POSE0, PAIR, POCKET } from "./world.js";

const [PX, PY, PZ] = POCKET.at;
const SPEED = 3; // metres the tram runs per second of film (the street streaming past)

/* ── the hook: ONE path, a key per idea (each key turns the camera 6–15°, none stops it) ── */
const PUSH = { d: 28.5, az: -166, el: -9 }; // « …paie. »
const POCKETED = { d: 44, az: -174, el: -2, fov: 42 }; // « …de ta poche. » (pulled back by ratio ≈ 1.35)
const ROUND = { tx: PX, ty: PY, tz: PZ, d: 50, az: -195, el: 8, fov: 32, shift: 140, dof: 8 }; // « …pas de pile. »
const UP = { tx: PX + 1, ty: PY + 2, tz: PZ + PAIR.zero, d: 40, az: -210, el: 30, fov: 34, shift: 130, dof: 0 }; // « Le terminal… l'allume »
const UP2 = { d: 35, az: -196, el: 21 }; // « …et elle lui répond. » (retouche 21/11: already on its way to SCREEN — −216/34 made a 43° swing in 1 s at 7.5)
const SCREEN = { tx: PX, ty: PY + PAIR.rise, tz: PZ + PAIR.zero, d: 33, az: -180, el: 10, fov: 30, shift: 120, dof: 8 }; // « Combien… »
const SCREEN2 = { d: 30, az: -175, el: 9 }; // (still moving into the cut)

/* ── the scene: a second path, from the crowd to the line map ── */
const WIDE = VIEW.wide; // « Tram bondé. »
const WIDE2 = { d: 262, az: -130, el: 5 };
// « Un sac se plaque contre toi. » (retouche 21/11: a cut-in on the axis of WIDE2, your card at the left edge, the bag at
// the right edge at 40 cm; it comes on your hip and the camera closes with it — bag + terminal ≈ 60 % of the width)
const HIP = { tx: -226, ty: 88, tz: 50, d: 88, az: -128, el: 8, fov: 40, shift: 130, dof: 0 };
const HIP2 = { tz: 43, d: 76, az: -130 }; // the bag on your hip
const HIP3 = { tz: 42, d: 71, az: -132 }; // (still closing into the cut)
const BAG = { tx: PX + 1, ty: PY + 3, tz: PZ + 10, d: 46, az: -200, el: 34, fov: 34, shift: 120 }; // « Dedans, son terminal… »
const BAG2 = { d: 42, az: -206, el: 38 }; // « …montant tapé. »
const MAP = { ...VIEW.lineMap, az: VIEW.lineMap.az - 360 }; // « Il descend au prochain arrêt. » (174° written −186°: no turn the long way)
const MAP2 = { d: 112, az: -183, el: -18 };

/* ── the pocket: a cut, and a push until the tram goes out ── */
const POCKET0 = { ...VIEW.pocket, d: 60, az: -152, el: 10 }; // (VIEW.pocket at d 30 put the card on 88 % of the width)
const POCKET1 = { d: 50, az: -157, el: 11 };
const POCKET2 = { d: 42, az: -162, el: 12 }; // the card ≈ 65 %: the shape act 2 cuts to on the bench

export default function acte1({ D, world }) {
  const { tl, st, cut, path, punch, follow, show, hide } = D;
  const t = D.times({
    carte0: "accroche:carte", choc: "choc", poche: "accroche:poche", accEnd: "accroche$",
    elle: "promesse", pile: "pile", le: "promesse:le", terminal: "promesse:terminal", inconnu: "inconnu",
    allume: "promesse:l'allume", et: "promesse:et", repond: "repond", repEnd: "promesse:répond$",
    combien: "promesse:combien", prendre: "prendre",
    toscene: "toscene", bonde: "bonde", bondeEnd: "scene:bondé$", plaque: "plaque", toiEnd: "scene:toi$",
    un: "scene:un", dedans: "dedans", tape: "tape", tapeEnd: "scene:tapé$", il: "scene:il", prochain: "scene:prochain",
    arretEnd: "scene:arrêt$", carte: "carte", rien: "rien", sceneEnd: "scene$", alors: "ouvre", tobench: "tobench",
  });
  const topocket = t.carte - 0.36; // three frames before « Ta »
  const stop = t.sceneEnd + 0.2; // the tram holds from here (« Alors… » and the bench)
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });
  const A = { card: world.card.A, term: world.term.A, tram: world.tram.A };
  /** A label shown more than once with the same anchor (one follow per label: the last one placed wins). */
  const label = (id, anchor, dx, dy, spans) => {
    follow(id, anchor, dx, dy);
    for (const [from, to] of spans) {
      show(`#${id}`, from, 0.2);
      hide(`#${id}`, to, 0.12);
    }
  };

  // the tram runs, in a straight line, until it holds
  st(0, stop, { run: SPEED * stop }, "none");

  /* ═════════════ THE HOOK ═════════════ */
  path([
    [0, POSE0],
    [t.choc + 0.17, PUSH],
    [t.accEnd - 0.1, POCKETED],
    [t.pile + 0.25, ROUND],
    [t.allume + 0.1, UP],
    [t.repEnd + 0.1, UP2],
    [t.prendre + 0.1, SCREEN],
    [t.toscene, SCREEN2],
  ]);

  /* « Ta carte paie. » — the light runs round the coil from frame 1, the chip wakes, the screen ticks on « paie » */
  st(0, 1.05, { coil: 1 }, "sine.out");
  st(0.3, 0.45, { chip: 1 }, "sine.out");
  st(t.choc - 0.06, 0.2, { screen: 2 }, "power2.out");
  punch(t.choc, 0.06);

  /* « Sans sortir de ta poche. » */
  label("chip-carte", A.card.centre, -330, 200, [[1.3, t.elle - 0.2], [t.carte, t.alors - 0.12]]);

  /* « Elle n'a pas de pile. » — the plastic turns to glass: a wire, a chip; the field gone, all of it dark */
  st(t.elle - 0.1, 0.55, { cardSee: 0.9 }, "sine.inOut");
  st(t.elle + 0.05, 0.5, { field: 0, coil: 0, chip: 0.08 }, "sine.inOut");
  st(t.elle + 0.15, 0.5, { screen: 1 }, "sine.inOut");
  punch(t.pile, 0.06);
  st(t.pile - 0.3, 0.4, { litCoil: 1, litChip: 1 }, "sine.out"); // the wire and the chip, named (nothing else inside)
  st(t.le + 0.1, 0.5, { litCoil: 0, litChip: 0 }, "sine.inOut");
  D.chip("chip-pile", A.card.centre, 70, -170, t.pile, t.le + 0.1);

  /* « Le terminal d'un inconnu l'allume… » — the field grows out of its face and touches the card on « l'allume » */
  label("chip-tpe", null, 96, 470, [[t.le + 0.1, t.allume - 0.14], [t.dedans + 0.1, t.tapeEnd + 0.1]]);
  st(t.inconnu, t.allume + 0.12 - t.inconnu, { field: 1 }, "sine.out");
  st(t.allume, 1.05, { coil: 1 }, "sine.inOut");
  D.chip("chip-champ", null, 96, 470, t.allume, t.combien - 0.15);

  /* « …et elle lui répond. » — the chip awake, three jolts in the terminal's field (≤ 0.6 of `dip` per second) */
  st(t.et - 0.1, 0.4, { chip: 1 }, "sine.out");
  st(t.repond - 0.08, 0.56, { dip: 0.3 }, "none");
  punch(t.repond, 0.06);

  /* « Combien il peut te prendre ? » — the masked digits race until the cut (≤ 1 of `digits` per second) */
  st(t.combien - 0.1, t.toscene - 0.02 - (t.combien - 0.1), { digits: 2.2 }, "none");
  D.chip("chip-montant", null, 96, 470, t.combien, t.toscene - 0.2);

  /* ═════════════ THE SCENE ═════════════ */
  cut(t.toscene, SET.TRAM, WIDE, {
    ...STAGED, gap: PAIR.away, press: 0, typing: 0, screen: 1, digits: 1, coil: 0, chip: 0.08, cardSee: 0.3, you: 1, nextStop: 0,
  });
  // (retouche 21/11) one shot per sentence: the 48° swing from the hip into the bag (12.2 s) and the 60° rise through
  // your head to the line map (14.6 s) were over a quarter turn a second — each is now a cut, three frames before its
  // sentence; inside each shot the camera only closes in slowly (the terminal sharp on « montant tapé »)
  const tohip = t.un - 0.1; // three frames before « Un sac »
  const tobag = t.dedans - 0.1; // three frames before « Dedans »
  const tomap = t.il - 0.1; // three frames before « Il descend »
  path([
    [t.toscene, WIDE],
    [tohip, WIDE2],
  ]);
  cut(tohip, null, HIP);
  path([
    [tohip, HIP],
    [t.plaque + 0.5, HIP2],
    [tobag, HIP3],
  ]);
  cut(tobag, null, BAG);
  path([
    [tobag, BAG],
    [tomap, BAG2],
  ]);
  cut(tomap, null, MAP, { you: 0 }); // (the line map's camera stands by your head: your glass out on the cut, not in the bag shot)
  path([
    [tomap, MAP],
    [topocket, MAP2],
  ]);

  /* « Tram bondé. » */
  D.chip("chip-toi", A.tram.hip, -120, -330, t.bonde - 0.08, tohip - 0.12); // (gone before the cut: in HIP it falls off the left edge)

  /* « Un sac se plaque contre toi. » — 40 → 10 cm on « plaque », the stranger leans on you */
  st(t.plaque, 0.5, { gap: PAIR.rest, press: 0.5 }, "power2.out");
  D.chip("chip-sac", A.tram.bag, -440, -520, t.plaque, tobag - 0.12); // (above the bag: at −180 it sat on the terminal in the closer shot; gone before the cut into the bag)

  /* « Dedans, son terminal, montant tapé. » — four presses: 0.09 · 0.34 · 0.59 · 0.84 of `typing` (the last on « tapé ») */
  const typeFrom = t.tape - 0.84 * 1.4 - 0.05;
  st(typeFrom, 1.4, { typing: 1 }, "none");

  /* « Il descend au prochain arrêt. » — the next stop breathes */
  st(t.prochain - 0.05, 0.45, { nextStop: 1 }, "sine.out");
  D.chip("chip-arret", A.tram.nextStop, -480, 70, t.prochain, topocket - 0.14);

  /* ═════════════ « Ta carte… ne te demandera rien. » ═════════════ */
  cut(topocket, SET.TRAM, POCKET0, {
    ...STAGED, gap: PAIR.rest, press: 0.5, typing: 1, coil: 0, chip: 0.08, cardSee: 0.3, you: 0.5, nextStop: 0,
  });
  path([
    [topocket, POCKET0],
    [t.rien, POCKET1],
    [t.tobench, POCKET2],
  ]);
  punch(t.rien, 0.06);

  /* (breath) « Alors… » — the tram goes out round the card: the card alone */
  st(t.alors, 0.5, { shell: 0.2, crowd: 0, stranger: 0.15, bag: 0.15, you: 0.1, field: 0, term: 0.15 }, "sine.inOut");
}
