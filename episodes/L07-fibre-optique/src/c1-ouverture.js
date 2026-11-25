// c1 — « Ce que tu regardes passe par du verre » · « On l'ouvre » · « Pourquoi la lumière ne s'échappe pas » ·
// « Le verre qui éteignait la lumière » — from 0 to HAND.c12 (the card « Étape 01 », after the midroll of relance1).
// The plan: docs/L07-actes.md · c1-ouverture.js ; the journal: docs/journal/L07-c1-ouverture.md.
// Merwan (15/11): everything the voice says is in the picture, and every element of the frame carries its NAME — a
// callout (≤ 3 at once, ≥ 1.5 s, gone at the next cut), plain words first, the technical one in `sub`.
import * as THREE from "three";
import { fact } from "@kit/long.js";
import { SET, ITEM, AT, VIEW, FIRST, POSE0, CLOSE, SHARP, seam, onFrame } from "./world.js";
import { PRINCIPE, HIST, PROOF } from "./plan.js";

export default function ({ D, world, co }) {
  const { cut, now, st, shot, path } = D;
  const at = (r) => D.at(r);
  const F = (t) => onFrame(t);

  /* ── anchors for the callouts (points on the parts themselves, added to the sets' groups: they move with them) ── */
  const pin = (parent, x, y, z) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const fi = world.fibre.items, FA = world.fibre.A, TA = world.voyage.terre.A, UA = world.fabrique.A;
  const [cJacket, cYarn, cResin, cGlass] = fi.cable.children; // fibre.js adds the four layers first, in this order
  const aJacket = pin(cJacket, -60, 29, 0); //  the jacket's top, out of the telescope (x offsets: CABLE.explode)
  const aYarn = pin(cYarn, 100, 21, 0); //       the yarns, between the jacket's end and the resin
  const aResin = pin(cResin, 140, 11.8, 0); //   the hard coating, beyond the yarns
  const aGlass = pin(cGlass, 160, 6, 0); //      the bare glass, at the end
  const aFibre = pin(fi.fibre, 60, 6.2, 0); //   FIBRE: the glass, on the straight part (the bend lives at x < 40)
  const aRim = pin(FA.glassEnd, 0, 6, 0); //     FIBRE: the rim of the polished end (the glass around the core)
  const aCore = FA.coreEnd;
  const R = PRINCIPE.core / 2, Rc = PRINCIPE.clad / 2;
  const aPCore = pin(fi.principe, -60, 0, R * 0.9); //  PRINCIPE: the core (its front, toward the camera)
  const aPClad = pin(fi.principe, 60, Rc - 1, 0); //    PRINCIPE: the cladding's top
  const aFront = pin(fi.principe, -10, R, 0); //        PRINCIPE: the frontier between the two glasses
  const aRod = (x) => pin(fi.hist, x, HIST.d / 2, 0); // HIST: a point on top of the 1960s rod
  const [m3, m6, m20] = FA.histMarks;
  const aPage = pin(fi.docs, -12, 1, -18); //       DOCS: on the page in the light
  const aKm = pin(fi.docs, -8, 1, -1.5); //         DOCS (Corning): the written « 1 km »
  const aECore = pin(fi.principe, -215, -R * 0.75, R * 0.6); // PRINCIPE near its left end: the core, lower front
  const aEClad = pin(fi.principe, -140, Rc - 1, 0); //          …the cladding's top
  const aEFront = pin(fi.principe, -175, R, 0); //              …the frontier

  /** A named part: a callout drawn at `from`, gone at `to` (the next cut). x, y: where the label sits (px, 1920 × 1080). */
  const label = (title, sub, anchor, x, y, from, to, tone) => co.add({ title, sub, anchor, x, y, align: "start", tone }).show(D.tl, from).hide(D.tl, to - 0.24);

  /* ═══════════════ 0 → 25 s · L'ACCROCHE — a change of view every 3 to 5 s ═══════════════ */
  // the first frame: FIRST + POSE0 (no cut) — behind your box, the pulses already running, franchement
  now(0, { flow: 1.5 });
  label("Ta box", "", TA.box, 620, 260, 0.5, 2.6);
  label("Le câble de la fibre", "la lumière dedans", TA.socket, 1300, 330, 0.8, 2.6, "system");
  // « verre » (2.60): a cut matched on the movement — we follow the pulses up the cable, onto the fibre on the bench
  const t1 = F(at("titre"));
  D.match(t1, [POSE0, { ...POSE0, d: 46, az: 118 }], [{ ...VIEW.fibreLong, tx: -40, d: 330 }, { ...VIEW.fibreLong, tx: -10, d: 300 }], {
    set: SET.BANC, state: { ...AT.banc(ITEM.FIBRE), pulse: 1, flow: 1, core: 0.5 }, before: 2.3, after: 1.9,
  });
  label("Le fil de verre", "dans sa résine", aFibre, 1180, 260, t1 + 0.2, 4.66);
  // promesse: the long travelling along the pulses, the core sharp
  path([[t1 + 1.9, { ...VIEW.fibreLong, tx: -10, d: 300 }], [7.3, { tx: 50, d: 200, az: -36, el: 9 }], [9.36, { tx: 100, d: 150, az: -42, el: 8 }]], { from: "rest", to: "go" });
  label("La lumière", "elle file dans le verre", aFibre, 1180, 260, 6.0, 9.4, "system");
  // « autrefois » (9.52): the same shape at the same place — the 1960s rod, the light dying in it
  const t2 = F(at("kAutrefois") - 0.14);
  cut(t2, SET.BANC, { ...VIEW.hist, tx: 240, d: 620 }, { ...AT.banc(ITEM.HIST), dim: 0 });
  st(t2 + 0.1, 1.2, { dim: 1 }, "power1.out");
  shot(t2, 2.0, { ...VIEW.hist, tx: 520, d: 600 }, "none");
  label("Le verre d'autrefois", "la lumière y meurt", aRod(260), 1180, 250, t2 + 0.1, at("curiosite") - 0.08, "danger");
  // curiosite: behind your box again — the pulses in the fine cable; « l'éteindre » (14.04) they stop, the cause unseen
  const t3 = F(at("curiosite") - 0.08);
  // the same place as the first frame, wider (no fold, no furniture foot in the frame: the end pays it)
  const roomA = { ...POSE0, d: 110, fov: 36, el: -6 };
  cut(t3, SET.TERRE, roomA, { ...AT.terre, room: 1, pulse: 1, flow: 1, pinch: 0.25, fx: FIRST.fx, fy: FIRST.fy, fz: FIRST.fz, fs: FIRST.fs });
  shot(t3, 1.9, { ...roomA, d: 96 }, "none");
  label("Ta box", "", TA.box, 620, 260, t3 + 0.05, 13.2);
  label("Prise de la fibre", "dans le mur", TA.socket, 1300, 330, t3 + 0.1, 13.2);
  const t4 = F(at("kGeste") - 0.12); // closer, the box at the same place: the pulses in the fine cable, then nothing
  cut(t4, SET.TERRE, { ...POSE0, d: 60 });
  shot(t4, at("defi") - 0.1 - t4, { ...POSE0, d: 50 }, "none");
  st(at("kEteindre"), 0.4, { pulse: 0 }, "power2.in");
  label("Ton câble de fibre", "la lumière s'arrête", TA.socket, 1300, 330, at("kEteindre") + 0.3, at("defi") - 0.1, "danger");

  // defi: the factory — the orange drop under the furnace (the thumbnail's promise, paid before 30 s)
  const t5 = F(at("defi") - 0.1);
  cut(t5, SET.USINE, { ...VIEW.drop, d: 460 }, { ...AT.usine, heat: 1, drop: 0.15, tempOn: 1, temp: 1900 });
  st(t5 + 0.1, 2.6, { drop: 0.55 }, "power1.inOut"); // done before the cut to the proof test (no tween across a cut)
  shot(t5, 2.8, { ...VIEW.drop, d: 380 }, "none");
  label("Le four", "", UA.furnaceMouth, 300, 300, t5 + 0.3, 19.9, "danger");
  label("Goutte de verre fondu", "presque 2 000 °C", UA.drop, 1300, 600, t5 + 0.6, 19.9, "danger");
  // « une épreuve » : the proof test, the wheels that grip; « on va tirer dessus » (22.10) the load comes on
  const t6 = F(19.9);
  cut(t6, SET.USINE, { ...VIEW.proof, tx: PROOF.x - 60, d: 820 }, { ...AT.usine, tempOn: 0, wind: 0.4 });
  shot(t6, 3.05, { ...VIEW.proof, tx: PROOF.x, d: 700 }, "none");
  st(at("miniature") - 0.1, 0.8, { tension: 1 }, "power2.out");
  label("Roues de serrage", "", UA.wheelsA, 1240, 250, t6 + 0.4, 22.95);
  label("La fibre", "on tire dessus", UA.breakPoint, 1240, 330, t6 + 0.8, 22.95, "system");
  // « Tout ce qui est faible… devra casser » : the flaw glints — it does not break (the test pays at 7:07)
  const t7 = F(22.95);
  cut(t7, SET.USINE, { ...VIEW.proofBreak, d: 150 }, { ...AT.usine, wind: 0.4, tension: 1 });
  shot(t7, 3.3, { ...VIEW.proofBreak, d: 112 }, "none");
  st(at("kCasser") - 0.2, 0.4, { flaw: 1 }, "power2.out");
  label("Défaut caché", "il devra casser", UA.breakPoint, 1240, 260, at("kCasser") - 0.1, 26.3, "danger");

  /* ═══════════════ 26.4 · « Alors… on l'ouvre. » — alone in its shot ═══════════════ */
  const t8 = F(26.33);
  cut(t8, SET.BANC, { ...VIEW.cableWide, drift: 0 }, { ...AT.banc(ITEM.CABLE), pool: 0, grid: 0, hot: 1 }); // the warm black: nothing moves
  const t9 = F(at("tobench"));
  cut(t9, SET.BANC, VIEW.cableWide, { ...AT.banc(ITEM.CABLE) });
  st(at("explode"), 0.72, { explode: 1 }, "power3.out"); // the exploded view opens on « l'ouvre »
  shot(at("explode"), 1.7, VIEW.exploded, "power2.out");
  shot(at("explode") + 1.7, 35.9 - at("explode") - 1.7, { ...VIEW.exploded, tx: 110, d: 560, az: -13 }, "none");
  // eclate: each part named on its word
  now(at("kGaine"), { named: 1 });
  now(at("kRenfort"), { named: 2 });
  now(at("kResine"), { named: 3 });
  now(at("kDessous"), { named: 4 });
  st(at("kDessous") - 0.05, 0.6, { pulse: 1 }, "power2.out"); // retouche: the glass named = the light running in it
  label("Gaine", "le plastique", aJacket, 300, 250, at("kGaine"), at("kDessous"));
  label("Fils de renfort", "", aYarn, 760, 250, at("kRenfort"), 35.95);
  label("Résine", "elle protège le verre", aResin, 1180, 250, at("kResine"), 35.95);
  label("Le fil de verre", "", aGlass, 1300, 520, at("kDessous") + 0.1, 35.95, "system");
  // « 125 microns » (36.10): the camera dives along the telescope to the glass's end
  fact(D.tl, { id: "c1-f125", k: "Le verre", v: "125 microns", s: "plus fin qu'un cheveu", side: "left", from: at("kMicrons") - 0.1, to: 38.9 });
  shot(35.9, 3.0, { tx: 350, ty: 34, tz: 0, d: 90, az: 62, el: 10, fov: 28, shift: 0, side: 0, roll: 0, drift: 0.3, ...CLOSE }, "sine.inOut", 600);

  /* ═══════════════ 39 · coeur — the light passes in the centre: the core ═══════════════ */
  const t10 = F(39.05); // in the voice's gap before « Elle passe au centre »: the same glass end, at the same place
  cut(t10, SET.BANC, { ...VIEW.glassEnd, d: 90 }, { ...AT.banc(ITEM.FIBRE), core: 0 });
  shot(t10, 2.6, { ...VIEW.coreEnd, d: 34 }, "sine.inOut", 90); // the disc ≈ 70 % of the height: the labels stand beside it
  shot(t10 + 2.6, 46.72 - t10 - 2.6, { ...VIEW.coreEnd, d: 29, az: 68 }, "none");
  st(at("kCoeur"), 0.6, { core: 1 }, "power2.out");
  st(42.6, 1.0, { core: 0.72 }, "sine.inOut"); // retouche: the light in the core breathes until the pulses
  st(43.6, 1.0, { core: 1 }, "sine.inOut");
  label("Le verre", "autour du cœur", aRim, 1480, 300, t10 + 0.3, 46.72);
  label("Le cœur", "le verre qui guide", aCore, 1480, 620, at("kCoeur") + 0.4, 46.72, "system");
  D.quiet(at("kCoeur"), at("kCoeur") + 2.6);
  fact(D.tl, { id: "c1-f9", k: "Le cœur", v: "9 microns", side: "left", from: 41.0, to: 43.7, tone: "veille" });
  // eclairs: on « éclairs » the pulses come out of the core toward us
  st(at("kEclairs") - 0.1, 0.5, { pulse: 1 }, "power2.out");
  D.punch(at("kEclairs") + 0.1, 0.05);
  // « infrarouge » (46.82): the core at the same place → the fibre along, the pulses running
  const t11 = F(at("kInfrarouge") - 0.1);
  cut(t11, SET.BANC, { ...VIEW.fibreLong, tx: 40, d: 300 }, { ...AT.banc(ITEM.FIBRE), core: 1, pulse: 1, flow: 1 });
  shot(t11, 51.6 - t11, { ...VIEW.fibreLong, tx: -30, d: 340 }, "none");
  label("Éclairs infrarouges", "tes yeux ne les voient pas", aFibre, 1180, 260, t11 + 0.4, 51.6, "system");
  // avant: 200 000 km/s, in a fibre that turns, climbs, comes down
  shot(51.6, 3.3, { ...VIEW.fibreBend, d: 300 }, "sine.inOut");
  shot(54.9, 2.1, { ...VIEW.fibreBend, tx: 0, d: 285 }, "none");
  fact(D.tl, { id: "c1-fv", k: "Vitesse de la lumière dans le verre", v: "200 000 km/s", side: "left", from: 53.2, to: 55.9, tone: "veille" });
  st(54.9, 1.1, { bend: 0.4 }, "sine.inOut");
  st(56.0, 1.0, { bend: 0 }, "sine.inOut");
  label("Le fil de verre", "souple : il tourne", aFibre, 1180, 260, 54.0, 57.0);
  // « n'en sort pas ? » : the glass end close, the core shining
  const t12 = F(57.05);
  cut(t12, SET.BANC, VIEW.glassEnd, { ...AT.banc(ITEM.FIBRE), core: 1, pulse: 1, flow: 1 });
  shot(t12, 2.47, { ...VIEW.glassEnd, d: 60 }, "none");
  label("Le cœur", "la lumière y reste", aCore, 1440, 560, t12 + 0.3, 59.5, "system");

  /* ═══════════════ 59.5 · Pourquoi la lumière ne s'échappe pas — two glasses ═══════════════ */
  const t13 = F(at("principe") - 0.9); // the card (SHARP): the end of the fibre → the core blown up at the same place
  cut(t13, SET.BANC, { ...VIEW.principe, tx: -200, d: 640 }, { ...AT.banc(ITEM.PRINCIPE), ray: 0 });
  shot(t13, 66.12 - t13, { ...VIEW.principe, tx: 0, d: 560 }, "sine.out");
  st(60.5, 5.5, { ray: 0.45 }, "none"); // the light in the core names it
  label("Le cœur", "un premier verre", aPCore, 300, 250, 62.9, 66.12, "system");
  label("La gaine", "un second verre, autour", aPClad, 1180, 250, at("kAutour") + 0.1, 66.12);
  const t14 = F(66.12); // « Et dans le cœur… »: closer, the same tube at the same place
  const near = { ...VIEW.ricochet, tx: 0, d: 260 };
  cut(t14, SET.BANC, near, { ...AT.banc(ITEM.PRINCIPE), ray: 0 });
  shot(t14, 71.8 - t14, { ...near, tx: -60, d: 240 }, "none");
  st(66.3, 5.3, { ray: 0.4 }, "none");
  label("Cœur", "la lumière y va moins vite", aPCore, 300, 250, 66.6, 71.8, "system");
  label("Gaine", "un peu plus vite", aPClad, 1180, 250, 67.3, 71.8);
  fact(D.tl, { id: "c1-f1", k: "Écart de vitesse", v: "< 1 %", side: "left", top: 700, from: 69.0, to: 71.6 });
  // ricochet: the stone on the lake — thrown from high it sinks, thrown flat it skips (ray replayed by cuts)
  const t15 = F(71.8);
  // retouche: wider (room for the names above and below the tube); each replay's cut starts where the camera is
  const entry = { ...VIEW.ricochet, tx: -250, d: 340 }; // the left end: where the ray comes in (the solid rings)
  const t16 = F(74.75), t17 = F(76.55);
  const e1 = { ...entry, tx: -244, d: 334 }, e2 = { ...entry, tx: -238, d: 328 };
  cut(t15, SET.BANC, entry, { ...AT.banc(ITEM.PRINCIPE), ray: 0, steep: 0 });
  shot(t15, t16 - t15, e1, "none");
  label("Cœur", "le verre qui guide", aECore, 160, 880, t15 + 0.05, 78.55, "system");
  label("Gaine", "un second verre, autour", aEClad, 1180, 250, t15 + 0.05, 78.55);
  label("Frontière", "entre les deux verres", aEFront, 560, 250, 72.2, t16);
  cut(t16, SET.BANC, e1, { ...AT.banc(ITEM.PRINCIPE), ray: 0, steep: 1 });
  st(t16 + 0.15, 1.5, { ray: 0.3 }, "power1.inOut");
  shot(t16, t17 - t16, e2, "none");
  label("La lumière, lancée de haut", "elle traverse : perdue", FA.rayHead, 1180, 880, t16 + 0.05, t17, "danger");
  cut(t17, SET.BANC, e2, { ...AT.banc(ITEM.PRINCIPE), ray: 0, steep: 0 });
  st(t17 + 0.15, 1.8, { ray: 0.3 }, "power1.inOut");
  shot(t17, 2.0, { ...e2, tx: -160 }, "none"); // the pan follows the skipping ray
  label("La lumière, lancée à plat", "elle rebondit", FA.rayHead, 1180, 880, t17 + 0.05, 78.55, "system");
  D.quiet(77.6, 79.4);
  // « Ici pareil… la frontière… presque à plat… renvoyée. Entièrement » — close on one bounce (x ≈ 0 at ray 0.5)
  const t18 = F(78.55);
  const bounce = { ...VIEW.ricochet, tx: -40, d: 150, az: -10, el: 4, ...CLOSE };
  cut(t18, SET.BANC, bounce, { ...AT.banc(ITEM.PRINCIPE), ray: 0.3, steep: 0 });
  st(78.7, 4.8, { ray: 0.5 }, "none");
  shot(t18, 85.25 - t18, { ...bounce, tx: -10, d: 130 }, "none");
  label("La lumière", "", FA.rayHead, 1180, 250, 79.9, 85.25, "system");
  label("Frontière", "entre les deux verres", aFront, 1180, 330, at("kFrontiere"), 85.25);
  // miroir: the whole tube, the ray bouncing from side to side to the end
  const t19 = F(85.25);
  cut(t19, SET.BANC, { ...VIEW.principe, tx: -160, d: 480 }, { ...AT.banc(ITEM.PRINCIPE), ray: 0, steep: 0 });
  st(85.35, 5.6, { ray: 1 }, "none");
  shot(t19, 90.9 - t19, { ...VIEW.principe, tx: 170, d: 440, az: -10 }, "none"); // retouche: we travel with the ray
  label("Réflexion totale", "elle rebondit, encore et encore", FA.rayHead, 1180, 250, at("kReflexion") - 0.1, 92.0, "system");
  const graze = { ...VIEW.principe, tx: 140, ty: PRINCIPE.at[1] + R, d: 230, az: -4, el: 1, ...CLOSE };
  shot(90.9, 3.0, graze, "sine.inOut");
  shot(93.9, 95.68 - 93.9, { ...graze, tx: 170 }, "none");
  label("Deux verres", "presque identiques", aFront, 1180, 300, 93.3, 95.68);
  // rasant: the ray grazing the wall — the picture says « à plat »
  const t20 = F(95.68);
  const rase = { ...VIEW.ricochet, tx: -60, ty: PRINCIPE.at[1], d: 170, az: -12, el: 5, ...CLOSE };
  cut(t20, SET.BANC, rase, { ...AT.banc(ITEM.PRINCIPE), ray: 0.3, steep: 0 });
  st(95.9, 5.5, { ray: 0.6 }, "none");
  path([[t20, rase], [101.5, { tx: 60 }], [104.55, { tx: 90, d: 280 }]], { from: "go", to: "go" });
  label("Rayon presque à plat", "il reste prisonnier", FA.rayHead, 1180, 250, at("kPlatRetiens") + 0.1, 101.2, "system");
  D.quiet(96.9, 99.6);
  // transition: the glass tube blown up → the 1960s rod (the same diameter in the picture)
  const t21 = F(104.6);
  const rodNear = { ...VIEW.hist, tx: 60, d: 60, el: 8, ...CLOSE };
  cut(t21, SET.BANC, rodNear, { ...AT.banc(ITEM.HIST), dim: 0 });
  shot(t21, 3.9, { ...VIEW.hist, tx: 380, d: 820 }, "sine.inOut", 60);
  label("Le verre lui-même", "", aRod(80), 1180, 250, 105.2, 108.2);

  /* ═══════════════ 108.4 · Le verre qui éteignait la lumière ═══════════════ */
  now(at("histoire") - 0.9, { lumOn: 1, lumBad: 1, lum: 100 });
  shot(108.5, 4.8, { ...VIEW.hist, tx: 200, d: 520, el: 10 }, "sine.inOut");
  st(at("histoire:guider"), 1.6, { dim: 1 }, "power1.out");
  shot(113.3, 3.6, { ...VIEW.hist, tx: 300, d: 380 }, "sine.inOut");
  label("Lumière envoyée", "", aRod(20), 300, 250, 111.0, 116.9, "system");
  label("Le meilleur verre de 1960", "", aRod(160), 1180, 250, 113.3, 116.9);
  now(at("kMoitie"), { lum: 50 });
  label("3 m : la moitié", "", m3, 1180, 340, at("kMoitie") + 0.1, 121.3, "danger");
  D.quiet(114.9, 117.0);
  path([[116.9, { ...VIEW.hist, tx: 300, d: 380 }], [119.2, { tx: 600, d: 440 }], [121.3, { tx: 900, d: 540 }]], { from: "rest", to: "go" });
  now(at("kSixMetres"), { lum: 25 });
  label("6 m : le quart", "", m6, 1180, 420, at("kSixMetres") + 0.1, 121.3, "danger");
  // nuit: at twenty metres, 1 %
  const t22 = F(121.36);
  const along = { tx: 700, ty: HIST.at[1] + 6, tz: 26, d: 380, az: -72, el: 4, fov: 28, shift: 0, side: 0, roll: 0, drift: 0.3, ...SHARP };
  cut(t22, SET.BANC, along, { ...AT.banc(ITEM.HIST), dim: 1, lumOn: 1, lumBad: 1, lum: 25 }); // retouche: low along the rod, 20 m away in the dark
  shot(t22, 124.22 - t22, { ...along, tx: 1000 }, "none");
  now(at("kVingt"), { lum: 1 });
  label("20 m : il reste 1 %", "", m20, 1180, 250, 122.0, 124.22, "danger");
  // « une vitre de cette épaisseur » : the rod seen end on, a 20 m window, almost black
  const t23 = F(124.22);
  const endOn = { tx: HIST.len, ty: HIST.at[1], tz: 0, d: 120, az: 80, el: 6, fov: 28, shift: 0, side: 0, roll: 0, drift: 0.3, ...SHARP };
  cut(t23, SET.BANC, endOn, { ...AT.banc(ITEM.HIST), dim: 1 });
  shot(t23, 3.4, { ...endOn, d: 95 }, "none");
  shot(127.62, 131.8 - 127.62, { ...endOn, d: 900, az: 60, el: 10 }, "sine.inOut", 95);
  label("Une « vitre » de 20 m", "derrière : presque noir", FA.histEnd, 1180, 250, 124.6, 127.7, "danger");

  // kao: 1966 — the page in the light
  const t24 = F(at("kao") - 0.06);
  cut(t24, SET.BANC, VIEW.docs, { ...AT.banc(ITEM.DOCS), doc: 1, docIn: 0, lumOn: 0, pool: 0 }, { fade: 0.25, kind: "mix" });
  st(t24 + 0.1, 1.0, { docIn: 1 }, "power3.out");
  const tK = F(Math.max(at("kao:charles") - 0.12, t24 + 1.2)); // retouche: close on the title as the voice names him
  const kaoNear = { ...VIEW.docs, tx: -2, tz: -15, d: 66, az: -4 };
  shot(t24, tK - t24, { ...VIEW.docs, d: 112, az: -2 }, "none");
  cut(tK, SET.BANC, kaoNear, { ...AT.banc(ITEM.DOCS), doc: 1, docIn: 1, lumOn: 0, pool: 0 });
  shot(tK, at("kCoupable") - 0.08 - tK, { ...kaoNear, tx: 2, d: 58, az: 3 }, "none");
  label("Article de Charles Kao", "1966 · reconstitution", aPage, 110, 300, tK + 0.1, 136.6);
  // « Le coupable » : the impurities in the rod — iron, copper, water
  const t25 = F(at("kCoupable") - 0.08);
  const dirty = { ...VIEW.hist, tx: 330, d: 150, az: -28, el: 10, ...CLOSE };
  cut(t25, SET.BANC, dirty, { ...AT.banc(ITEM.HIST), dim: 1, impure: 1 });
  shot(t25, 139.6 - t25, { ...dirty, tx: 350, d: 140 }, "none");
  shot(139.6, 2.5, { ...dirty, tx: 470, d: 140 }, "sine.inOut");
  label("Fer", "", aRod(360), 1180, 250, at("kFer"), 143.6, "danger");
  label("Cuivre", "", aRod(420), 1180, 330, at("kCuivre"), 143.6, "danger");
  label("Eau", "", aRod(480), 1180, 410, at("kEau"), 143.6, "danger");
  // kao2: « Enlève-les » — the light goes further; the Nobel; and nobody knows how to make it
  st(142.2, 1.6, { impure: 0 }, "power1.inOut");
  st(143.3, 1.7, { clear: 0.5 }, "power1.inOut");
  shot(142.2, 4.3, { ...VIEW.hist, tx: 600, d: 1000 }, "sine.inOut", 140);
  const tN = F(Math.max(at("kNobel") - 0.15, 146.6)); // retouche: a change of view on « Nobel »
  shot(146.5, tN - 146.5, { ...VIEW.hist, tx: 900, d: 1100, az: -26 }, "none");
  label("Verre purifié", "la lumière va plus loin", aRod(700), 1180, 250, 144.9, tN);
  const lowN = { tx: 480, ty: HIST.at[1] + 8, tz: 30, d: 330, az: -62, el: 4, fov: 28, shift: 0, side: 0, roll: 0, drift: 0.3, ...SHARP };
  cut(tN, SET.BANC, lowN, { ...AT.banc(ITEM.HIST), dim: 1, clear: 0.5 });
  shot(tN, 151.95 - tN, { ...lowN, tx: 640, d: 310 }, "none");
  fact(D.tl, { id: "c1-fn", k: "Charles Kao", v: "Prix Nobel · 2009", side: "left", from: at("kNobel") - 0.1, to: 150.9 });
  st(150.0, 1.5, { clear: 0 }, "power1.inOut");
  // corning: August 1970, the notebook page
  const t26 = F(151.95);
  cut(t26, SET.BANC, VIEW.docs, { ...AT.banc(ITEM.DOCS), doc: 2, docIn: 0, pool: 0 }, { fade: 0.25, kind: "mix" });
  st(t26 + 0.1, 1.0, { docIn: 1 }, "power3.out");
  const tC = F(Math.max(at("corning:équipe") - 0.12, t26 + 2.6)); // retouche: close on the measure (« …de chercheurs mesure… »)
  const corNear = { ...VIEW.docs, tx: -4, tz: 3, d: 72, az: -10 };
  shot(t26, tC - t26, { ...VIEW.docs, d: 112, az: -12 }, "none");
  fact(D.tl, { id: "c1-fc", k: "Corning", v: "août 1970", side: "left", from: 152.4, to: Math.min(155.0, tC - 0.1) });
  label("Le carnet de Corning", "1970 · reconstitution", aPage, 110, 520, t26 + 0.5, tC);
  cut(tC, SET.BANC, corNear, { ...AT.banc(ITEM.DOCS), doc: 2, docIn: 1, pool: 0 });
  shot(tC, 158.66 - tC, { ...corNear, tx: 0, d: 62, az: -4 }, "none");
  label("1 km de fibre", "la lumière mesurée au bout", aKm, 110, 300, tC + 0.1, 158.6, "system");
  // corning2: the same rod, the light going far — 2 % after a kilometre: the bar is cleared
  const t27 = F(158.66);
  cut(t27, SET.BANC, { ...VIEW.hist, tx: 200, d: 700, el: 9 }, { ...AT.banc(ITEM.HIST), dim: 1, clear: 0.6, lumOn: 1, lumBad: 0, lum: 100 });
  shot(t27, 164.66 - t27, { ...VIEW.hist, tx: 700, d: 760 }, "none");
  now(at("kDeuxPour"), { lum: 2 });
  label("Verre de Corning, 1970", "", aRod(500), 1180, 250, 159.2, 164.6, "system");
  D.punch(at("kFranchie"), 0.05);
  // aujourdhui: today's glass — 95 %; the camera follows the light to the end of the rod
  const t28 = F(164.66);
  const low = { tx: 300, ty: HIST.at[1] + 8, tz: 30, d: 300, az: -70, el: 4, fov: 28, shift: 0, side: 0, roll: 0, drift: 0.3, ...CLOSE };
  cut(t28, SET.BANC, low, { ...AT.banc(ITEM.HIST), dim: 1, clear: 0.6, lumOn: 1, lumBad: 0, lum: 2 });
  st(165.3, 1.9, { clear: 1 }, "power1.inOut");
  now(at("kAujourdhui"), { lum: 95 });
  path([[t28, low], [168.5, { tx: 900 }], [172.6, { tx: 1700, d: 340 }]], { from: "go", to: "go" });
  label("Le barreau de verre", "20 mètres", aRod(450), 300, 250, t28 + 0.05, 169.5);
  label("Verre d'aujourd'hui", "presque parfait", aRod(1000), 1180, 250, 165.5, 169.5, "system");
  // relance1: the rod alone — « le sable fondu » — then the glide toward its dark end (the seam)
  const t29 = F(172.75);
  cut(t29, SET.BANC, { ...VIEW.hist, tx: 300, d: 640 }, { ...AT.banc(ITEM.HIST), dim: 0, clear: 0, lumOn: 0 });
  shot(t29, 178.78 - t29, { ...VIEW.hist, tx: 900, d: 900 }, "sine.inOut"); // = HAND.c12.from[0], at at(c12) − before
  label("Verre de sable fondu", "comme depuis toujours", aRod(500), 1180, 250, at("kSable") - 0.1, 178.7);

  seam(D, "c12", "out");
}

