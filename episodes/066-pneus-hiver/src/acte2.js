// 02 · AUTOPSIE — `tobench` → `tozero` (« Alors… on l'ouvre. » → « Et là, tu freines. »).
// Plan phrase par phrase : docs/066-actes.md › acte2.js ; journal : docs/journal/066-acte2.md.
//
// The cut from the road lands on the bench tyre framed like the other car's tyre (VIEW.whole == VIEW.tyreRoad). It
// holds still on its halo for « Alors… »; on « on » it comes apart along its axle and the camera pulls back to the
// whole row. Then ONE camera move (D.path) carries the eye down the parts the voice names, never stopping: the band
// on the snow (the snow spreads on « touche la neige », the band lights on « bande ») → the flat strip of its blocks,
// which part (pavés, rainures) → the hero block alone, its sipes lit (lamelles) → the cube of compound pulled out
// of its heart (gomme) → glides round to the profile of the principle's two blocks on the bumpy snow. They press and
// mold on « épouser »; the thermometer drops on « froid », the summer block hardens on « durcit » (the camera dives
// on the daylight under it), backs off under the giant « 7 degrés », and the summer block slides away on « souple ».
// Cut in profile (az −90 both sides) to the whole wheel rolling on its snow: rim, disc and caliper; the camera
// closes on its bottom, where the sipes open as each block enters the patch; on « freines » the caliper bites.
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, BENCHED } from "./world.js";

// the whole tyre, pushed a hair during « Alors… » (still the same picture as the cut)
const NEAR_WHOLE = { d: 312, az: -152 };
// on the way down from the row to the band on the snow
const DOWN = { tx: 4, ty: 26, tz: -3, d: 330, az: -161, el: 16 };
// the principle's first picture (VIEW.pair, from a little further round): the two blocks, the thermometer
const PAIR_IN = { ...VIEW.pair, az: -102, d: 80 };
// the summer block's daylight, close (journal contact.js: the insert on « durcit »)
const INSERT = { tx: 0, ty: 2, tz: 50, d: 36, az: -90, el: 6, shift: 0, dof: 8 };
// the pair backed off: the two blocks in the bottom of the subject band, the top slot left to the giant figure
const UNDER_FIG = { tx: 0, ty: 3, tz: 46, d: 84, az: -84, el: 8, shift: -30, dof: 8 };

// the light: what it stands around, and how wide
const L_ROW = { fx: 10, fy: 34, fz: 0, fs: 70 };
const L_BAND = { fx: 0, fy: 6, fz: 0, fs: 30 };
const L_STRIP = { fx: 0, fy: 1, fz: 0, fs: 14 };
const L_BLOCK = { fx: 0, fy: 4, fz: 0, fs: 10 };
const L_CORE = { fx: -3.5, fy: 9, fz: 0, fs: 7 };
const L_PAIR = { fx: 0, fy: 3, fz: 46, fs: 22 };
const L_WHEEL = { fx: 0, fy: 30, fz: 0, fs: 44 };

// THE XL LABELS of the parts (docs/recette-actes.md › « Ce qui s'affiche »): `co.add` draws a 42 px name, so each part
// gets a live chip (the same markup as index.html's, Barlow 62 px under data-labels="xl"), alone in the top slot,
// and a bare callout (its dot and leader, no text) from under the chip to the part
const LABEL = { x: 96, y: 470 }; // the chip's place in the top slot
function xlChip(id, small, name, tone) {
  const ref = document.getElementById("chip-dur");
  const el = document.createElement("div");
  el.id = id;
  el.className = "chip chip--live";
  el.style.opacity = "0";
  el.style.color = `var(--${tone})`;
  el.append(Object.assign(document.createElement("span"), { textContent: small }), Object.assign(document.createElement("b"), { textContent: name }));
  ref.parentNode.insertBefore(el, ref);
  return id;
}

// the wheel's pace on the bench, metres of tread per second of film (slow enough for a block to be seen open and close)
const PACE = 0.32;

export default function acte2({ D, world, co }) {
  const { tl, st, cut, path, punch, chip } = D;
  const AT = world.tyre.A;
  const AC = world.contact.A;
  const t = D.times({
    tobench: "tobench", explode: "explode",
    touche: "eclate:touche", bande: "eclate:bande", roulement: "eclate:roulement", paves: "eclate:pavés", rainures: "eclate:rainures",
    fendus: "eclate:fendus", lamelles: "eclate:lamelles", coeur: "eclate:cœur", gomme: "eclate:gomme",
    topair: "principe-0.12", epouser: "principe:épouser", froid: "principe:froid", durcit: "principe:durcit",
    sept: "principe:7", reste: "principe:reste", souple: "principe:souple",
    torepos: "repos-0.12", tour: "repos:tour", lamellesR: "repos:lamelles", referment: "repos:referment", freines: "repos:freines",
    tozero: "tozero",
  });
  setAct(tl, 2, t.tobench);
  // a part named: its XL chip alone in the top slot, a leader from under it to the part
  const name = (id, small, title, tone, anchor, from, to, x = LABEL.x) => {
    chip(xlChip(id, small, title, tone), null, x, LABEL.y, from, to);
    const lead = co.add({ title: "", x: x + 70, y: LABEL.y + 150, align: "start", tone: tone === "veille" ? "system" : null, anchor, elbow: 0 });
    lead.show(tl, from - 0.06);
    lead.hide(tl, to);
  };

  /* ───────────── « Alors… » — the tyre whole on its halo, the same picture as the road's last ───────────── */
  cut(t.tobench, SET.BENCH, VIEW.whole, BENCHED);

  /* ───────────── « …on l'ouvre. » — it parts along its axle; then one move down the parts the voice names ───────────── */
  st(t.explode, 0.6, { explode: 1 }, "power3.out");
  st(t.explode, 0.9, L_ROW, "sine.inOut");
  path(
    [
      [t.tobench, VIEW.whole],
      [t.explode - 0.06, NEAR_WHOLE],
      [t.explode + 1.0, VIEW.exploded], // the row: inner sidewall, carcass, the band on the snow, outer sidewall
      [t.touche + 0.25, DOWN],
      [t.roulement + 0.05, { ...VIEW.contact, ty: 30, d: 330, shift: 100 }], // the band's bottom on the snow, lit
      [t.paves + 0.5, VIEW.strip], // the strip of blocks, parting
      [t.rainures + 0.35, { az: -123, d: 64 }],
      [t.lamelles, VIEW.block], // the hero block alone, its sipes
      [t.coeur + 0.6, VIEW.core], // the cube of compound out of its heart
      [t.topair, { az: -118, d: 23 }],
    ],
    { from: "go", to: "go" },
  );
  cut(t.topair, SET.BENCH, PAIR_IN, { ...BENCHED, tyre: 0, slab: 1, pair: 1, ...L_PAIR });
  // (the principle is CUT to, not glided to: swinging 35° from the cube to the pair smeared the blocks into a green
  // blur for half a second — planche p3, 31.65 s)
  path(
    [
      [t.topair, PAIR_IN], // the principle, in profile
      [t.epouser + 0.1, { az: -94, d: 64 }],
      [t.durcit + 0.45, INSERT], // the summer block's daylight
      [t.sept - 0.1, UNDER_FIG],
      [t.reste - 0.3, { az: -81, d: 80 }],
      [t.torepos, { ...VIEW.pair, az: -90, d: 74 }], // profile: the cut matches on az −90
    ],
    { from: "go", to: "go" },
  );

  // « Un pneu hiver touche la neige par sa bande de roulement : » — the snow spreads under it, the band lights
  st(t.touche - 0.1, 0.6, { slab: 1 }, "power2.out");
  st(t.touche, 1.4, L_BAND, "sine.inOut");
  st(t.bande - 0.05, 0.3, { litTread: 1 }, "sine.out");
  name("chip-bande", "de roulement", "Bande", "veille", AT.patch, t.bande - 0.25, t.paves - 0.5);

  // « des pavés, entre des rainures. » — the flat strip takes the band's place (the same place), its blocks part
  st(t.paves - 0.42, 0.3, { strip: 1 }, "sine.out");
  st(t.paves - 0.32, 0.3, { tyre: 0 }, "sine.in");
  st(t.paves - 0.3, 0.8, L_STRIP, "sine.inOut");
  st(t.paves, 0.6, { spread: 1 }, "power2.out");
  name("chip-paves", "la sculpture", "Pavés", "veille", AC.blocks, t.paves - 0.15, t.rainures - 0.3);
  // retouche 07/12: it was fading out at 28 s (grey on the blocks): held full until just before « Lamelles »
  name("chip-rainures", "entre eux", "Rainures", "ink", AC.groove, t.rainures - 0.12, t.lamelles - 0.45);

  // « Les pavés sont fendus de fines lamelles. » — the hero block alone, grown; its sipes light on the word
  st(t.fendus - 0.2, 0.6, { solo: 1 }, "sine.inOut");
  st(t.fendus - 0.2, 0.8, L_BLOCK, "sine.inOut");
  st(t.lamelles - 0.05, 0.3, { litSipes: 1 }, "sine.out");
  name("chip-lamelles", "les fentes", "Lamelles", "veille", AC.sipe, t.lamelles - 0.25, t.coeur - 0.25);

  // « Et au cœur… son mélange de gomme. » — the cube pulled out of its heart; the word hits
  st(t.coeur - 0.05, 0.7, { core: 1 }, "power2.out");
  st(t.coeur - 0.05, 0.8, L_CORE, "sine.inOut");
  name("chip-gomme", "le cœur", "Gomme", "ink", AC.core, t.gomme - 0.25, t.topair - 0.3);
  punch(t.gomme, 0.06, { hold: 0.15, down: 0.4 });

  /* ───────────── PRINCIPE — « Pourquoi il mord ? » : cut to the two blocks on the bumpy snow, in profile ───────────── */
  // « Pour freiner, une gomme doit épouser le sol. » — both press down and mold into the bumps
  st(t.epouser - 0.05, 0.5, { squeeze: 1 }, "power2.out");
  // « Le froid durcit celle d'un pneu été : » — the thermometer drops under its mark; the summer block goes rigid
  st(t.froid - 0.05, 0.8, { temp: 0 }, "sine.inOut");
  st(t.durcit - 0.05, 0.4, { cold: 1 }, "power2.out");
  chip("chip-dur", null, 96, 470, t.durcit + 0.15, t.sept - 0.32);
  // « sous sept degrés, disent les fabricants. » — the giant figure, alone in the top slot
  keyFigure(tl, { at: t.sept - 0.15, hideAt: t.reste - 0.5, value: 7, count: 0, unit: "degrés", kicker: "Repère des fabricants", tone: "ink" });
  // « Celle-ci reste souple. » — the winter block holds, the hard summer one slides away
  st(t.reste - 0.45, 1.3, { slip: 1 }, "sine.inOut");
  chip("chip-souple", null, 96, 470, t.souple - 0.15, t.torepos - 0.15);
  punch(t.souple, 0.06, { hold: 0.12, down: 0.38 });

  /* ───────────── REPOS — « Personne ne le commande. » : the wheel rolls on its snow, nobody at the wheel ───────────── */
  cut(t.torepos, SET.BENCH, VIEW.rolling, { ...BENCHED, rim: 1, slab: 1, rolled: 0, ...L_WHEEL });
  const run = t.freines - t.torepos;
  st(t.torepos, run, { rolled: PACE * run }, "none");
  st(t.freines, t.tozero - t.freines, { rolled: PACE * run + PACE * 0.18 }, "power2.out"); // it brakes
  path(
    [
      [t.torepos, VIEW.rolling],
      [t.lamellesR, { ty: 14, d: 200, az: -97, shift: 70 }],
      // retouche 07/12: round to the front of the patch, low — the blocks entering it, their sipes opening veille —
      // then closer as they close; back to the profile hand-off on « freines »
      [t.lamellesR + 1.1, { tx: -4, ty: 5, tz: -4, d: 62, az: -118, el: 8, shift: 100 }],
      [t.referment + 0.2, { tx: -4, ty: 4, tz: 2, d: 50, az: -100, el: 5, shift: 100 }],
      [t.tozero, { tx: 0, ty: 10, tz: 0, d: 140, az: -108, el: 5, shift: 60 }],
    ],
    { from: "go", to: "go" },
  );
  st(t.lamellesR, 2.0, { fy: 6, fs: 26 }, "sine.inOut");
  // « À chaque tour, ses lamelles s'ouvrent au contact de la neige… puis se referment. »
  st(t.lamellesR - 0.05, 0.4, { sipes: 1 }, "sine.out");
  // « Et là, tu freines. » — the caliper bites the disc, the wheel slows
  st(t.freines - 0.05, 0.15, { clamp: 1 }, "power2.out");
  punch(t.freines, 0.06, { hold: 0.08, down: 0.3 });
}
