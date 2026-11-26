// CR05 — acte1.js · 01 L'HEURE — accroche → seuil (0 → tot1). Starts from POSE0 and FIRST (no cut); hands over at `tot1`: the
// right engine of the maquette on its studio floor, cowl opened, burning, the gauge « 2,5 t/h » fading out (acte2 cuts and resets).
//   accroche  POSE0 (« la soufflante »: the left intake, low, the clouds streaming below): the fan spools down from frame 1 (engL
//             0.35 → 0), the camera eases back; « s'éteint » punch, « moteur gauche ». ONE path under the wing to its opened
//             bottom: the empty tank, red on « carburant » (felt circle, « réservoir : vide »)
//   promesse  cut (the same plane, pulled far back) behind and above it: « plané » the amber glide line traces down to the island's
//             light, « Atlantique » on the sea · cut (closer, from above, front-left) on « Vidé »: the skins open; « fuite » the red
//             trail aft of the right nacelle (circle, « une fuite ? »); « procédure » the crossfeed valve and its line go red
//             instead (circle, « ta procédure ? », punch) — the question stays open
//   principe  cut (the same view from above: the night becomes the studio) on the maquette opened, full, engines cold; « ailes »
//             the fuel goes green (« aile gauche », « aile droite »), « nourrit » both engines light up, their lines run. The path
//             dives to the valve, shut (« crossfeed »); cut wider on « Une aile »: the right wing empties (« s'allège »), the valve
//             turns (« l'ouvres »), the camera pulls up: « boivent » the right pumps stop, the left wing feeds both; « relie »
//             the camera rises, the two wings named again on either side of the line
//   seuil     cut (a dive onto the right engine) on its core, cowl off: « brûle » the chamber lights, the gauge comes in and its
//             bar climbs to « 2,5 » on the word; « Retiens » the camera pushes a little; the gauge leaves just before `tot1`
import * as THREE from "three";
import { FIRST, VIEW, STAGED, SET, POSE0, lit, AT, FUEL, CULPRIT, around, groundOf } from "./world.js";
import { feutre } from "@kit/reconstitution.js";

export default function acte1({ D, world, co }) {
  const { st, cut, path, punch } = D;
  const t = D.times({
    choc: "choc", il: "accroche:Il", carbu: "accroche:carburant", promesse: "promesse", plane: "promesse:plané",
    atl: "promesse:l'Atlantique", vide: "promesse:Vidé", fuite: "promesse:fuite", ou: "promesse:ou", proc: "promesse:procédure",
    toprincipe: "toprincipe", comment: "principe:comment", ton: "principe:Ton", ailes: "principe:ailes", nourrit: "principe:nourrit", entre: "principe:Entre",
    vanne: "principe:vanne", xf: "principe:crossfeed", une: "principe:Une#2", allege: "principe:s'allège", ouvres: "principe:l'ouvres",
    et: "principe:et", boivent: "principe:boivent", le2: "principe:crossfeed#2", relie: "principe:relie",
    toseuil: "toseuil", brule: "seuil:brûle", deux: "seuil:2,5", retiens: "seuil:Retiens", tot1: "tot1",
  });
  D.captionStyle({ hit: 0.25 });
  const A = world.avion.A;
  const RIGHT = { x: 984, y: 600, align: "end" }; // a second label, on the right, lower
  const tag = (title, anchor, from, to, o = {}) => co.add({ title, anchor, x: 96, y: 486, align: "start", ...o }).show(D.tl, from).hide(D.tl, to);

  const c1 = t.promesse - 0.12; // cut: behind and above the whole plane
  const c2 = t.vide - 0.12; // cut: from above, front-left, the centre and the right wing
  const c3 = t.toprincipe; // cut: the maquette on the studio floor, the same angle
  const c4 = t.une - 0.12; // cut: wider on the valve, the right wing in the frame
  const c5 = t.toseuil; // cut: the right engine's core

  /* ── « Ton deuxième moteur s'éteint. 6 h 26. Il n'a rien : ton Airbus est sans carburant. » ── */
  // POSE0: the fan spools down from frame 1; ONE move: ease back, then rise over the leading edge to look down into the opened
  // tank (board b3 « A »: the wing across the frame, the nacelle under it, the tank red and empty, the sea streaming below)
  // the fan's blades advance 22 × (0.12 × time + 2.2 × (1 − engL²)) per turn (avion.js): over 1.6 s in power1.out they hopped half
  // a blade per frame (qa: stray frames 0.03–0.13). engL² falling in a straight line over 4.6 s: 0.13 of a blade per frame (≤ 1/7)
  st(0, 4.6, { engL: 0 }, (x) => 1 - Math.sqrt(1 - x));
  st(0, c1, { ahead: FIRST.ahead - 0.004 }, "none");
  const TANK = around([0, -200, 1500], 4600, -25, 38, { fov: 34, drift: 0 });
  path([
    [0, POSE0],
    [t.choc, { d: POSE0.d * 1.03, az: -66, el: 3 }],
    [t.il, { d: POSE0.d * 1.08, az: -60, el: -2 }],
    [t.il + 1.05, { tx: -200, ty: -260, tz: 1250, d: 3400, az: -44, el: 20 }],
    [t.carbu, TANK],
    [c1, { d: TANK.d * 1.04, az: -21, el: 40 }],
  ]);
  punch(t.choc, 0.06, { hold: 0.14, down: 0.4 });
  tag("moteur gauche", A.fanL, t.choc + 0.2, t.il - 0.1);
  st(t.carbu, 0.3, { fault: 1 }, "power2.out");
  feutre(D, { id: "fe-tank", anchor: A.tankL, w: 300, h: 200, from: t.carbu, to: c1 - 0.15, seed: 2 });
  tag("réservoir : vide", A.tankL, t.carbu, c1 - 0.15, { tone: "danger" });

  /* ── « Il te reste 19 minutes de plané, au-dessus de l'Atlantique. » — behind and above, the glide line to the island ── */
  const PROM = around([-200, -150, 0], 22000, 90, 24, { fov: 34, shift: -120 });
  cut(c1, SET.CIEL, PROM, {
    ...FIRST, ...STAGED.nuit, engL: 0, engR: 0, wingcut: 0, bodycut: 0, culprit: 0, fault: 0, glide: 0, ahead: 1,
  });
  st(c1, c2 - c1, { ahead: 0.985 }, "none");
  path([
    [c1, PROM],
    [t.plane, { d: PROM.d * 0.96, az: 86, el: 25 }],
    [c2, { d: PROM.d * 0.91, az: 81, el: 27 }],
  ]);
  st(t.plane, 0.9, { glide: 1 }, "power1.inOut");
  // the open sea to the right of the island (projects near x 950, y 800 at 8.6 s): the label on the right
  const SEA = new THREE.Vector3(-80000, groundOf(FIRST), -25000);
  tag("Atlantique", SEA, t.atl - 0.3, c2 - 0.15, { x: 984, y: 486, align: "end" });

  /* ── « Vidé par une fuite… ou ta procédure ? » — from above: the trail of the right nacelle, then the crossfeed ── */
  const FUITE = around([-220, -200, -420], 9500, -60, 56, { fov: 34 });
  cut(c2, SET.CIEL, FUITE, {
    ...FIRST, ...STAGED.nuit, ahead: 0.985, engL: 0, engR: 0, wingcut: 0, bodycut: 0, culprit: CULPRIT.pipes, fault: 0, glide: 0, leak: 0,
  });
  st(c2, c3 - c2, { ahead: 0.975 }, "none");
  st(c2, 0.5, { wingcut: 1, bodycut: 1 }, "power2.out");
  path([
    [c2, FUITE],
    [t.ou, { d: FUITE.d * 1.08, az: -64, el: 55 }],
    [c3, { tx: -180, ty: -180, tz: -200, d: FUITE.d * 1.22, az: -70, el: 53 }],
  ]);
  st(t.fuite, 0.5, { leak: 0.85, fault: 1 }, "power2.out");
  feutre(D, { id: "fe-fuite", anchor: A.jet, w: 260, h: 200, from: t.fuite, to: t.proc - 0.1, seed: 3 });
  tag("une fuite ?", A.jet, t.fuite, t.proc - 0.1, { tone: "danger" });
  D.now(t.proc, { culprit: CULPRIT.xfeed });
  st(t.proc, 0.35, { leak: 0 }, "power1.in");
  feutre(D, { id: "fe-xfeed", anchor: A.xfeed, w: 220, h: 170, from: t.proc, to: c3 - 0.15, seed: 4 });
  tag("ta procédure ?", A.xfeed, t.proc + 0.05, c3 - 0.15, { tone: "danger" });
  punch(t.proc, 0.06, { hold: 0.16, down: 0.45 });

  /* ── « D'abord, comment ça marche. Ton carburant est surtout dans tes ailes : chacune nourrit son moteur. » ── */
  // (retouche: 12–17 s sat under 1 of motion; an orbit of 5 °/s on the wide view still measured 0.3–0.6) the same axis, closer:
  // the centre and both engines, the maquette CLOSED, opening on « comment ça marche »; the camera pulls back to the whole
  // plane for « ailes » (× 3.5 in 4.1 s), turns on « nourrit », pushes in on « Entre les deux »; « vanne » is a CUT (the dive of
  // 15 × in 1.4 s was heurté at 17.7)
  const DESSUS = { ...VIEW.dessus };
  const C3 = { ...DESSUS, tx: -150, ty: -170, d: 4800, az: -70, el: 50 };
  const c35 = t.vanne - 0.12; // cut: the valve, close
  cut(c3, SET.CIEL, C3, {
    ...FIRST, ...STAGED.studio, alt: 120, ahead: 1, pitch: 0, engL: 0, engR: 0, fuelL: FUEL.depart[0], fuelR: FUEL.depart[1],
    xfeed: 0, pumpsR: 1, wingcut: 0, bodycut: 0, crack: 0, leak: 0, cabin: 0, culprit: 0, fault: 0, ok: 0,
  });
  st(t.comment - 0.1, 0.8, { wingcut: 1, bodycut: 1 }, "power2.inOut");
  st(t.ailes - 0.1, 0.5, { ok: 1 }, "power2.out");
  // from the front-left, the LEFT wing lies on the screen's right: its label on the right
  tag("aile gauche", A.tankL, t.ailes, t.entre - 0.3, { tone: "system", ...RIGHT });
  tag("aile droite", A.tankR, t.ailes + 0.12, t.entre - 0.3, { tone: "system" });
  st(t.nourrit - 0.05, 0.8, { engL: 1, engR: 1 }, "power2.out");

  /* ── « Entre les deux, une vanne : le crossfeed. » — the path dives to the valve, shut ── */
  const VAN = { ...VIEW.vanne };
  path([
    [c3, C3],
    [t.ton, { tx: -120, ty: -160, d: 9000, az: -72, el: 51 }],
    [t.ailes, { tx: -100, ty: -150, d: 15000, az: -74, el: 53 }],
    [t.nourrit, { d: DESSUS.d, az: -64, el: 55 }],
    [t.entre, { tx: -200, ty: -190, tz: 0, d: DESSUS.d * 0.75, az: -53, el: 57 }],
    [c35, { d: DESSUS.d * 0.55, az: -46, el: 59 }],
  ]);
  cut(c35, null, VAN);
  path([
    [c35, VAN],
    [c4, { d: VAN.d * 0.9, az: -34, el: 62 }],
  ]);
  tag("crossfeed", A.xfeed, t.xf, c4 - 0.15, { tone: "system" });

  /* ── « Une aile s'allège ? Tu l'ouvres, et tes deux moteurs boivent dans l'aile lourde. Le crossfeed relie tes deux ailes. » ── */
  const MID = around([-200, -190, -520], 5200, -52, 60, { fov: 34 });
  cut(c4, null, MID);
  // the fuel's height does not read from above (boards b2 20.4/21.1, b3 C/D): the right wing drains until its green is gone,
  // and « l'aile lourde » is then the one still green
  // (retouche) the wing is empty before « Tu » (its fuel vanishes under 0.02 t), then a CUT a few frames before « Tu l'ouvres »:
  // the valve close, its handle ≈ 40 % of the width, turning on the word; the camera pulls back from it toward the heavy
  // (left) wing while the dashes run through the valve; a CUT before « Le crossfeed relie » to the whole maquette, rising
  const c45 = t.ouvres - 0.23; //  « Tu » 0.11 s before « l'ouvres »
  const c5b = t.le2 - 0.24; //     « Le » 0.12 s before « crossfeed »
  st(t.une - 0.02, 0.6, { fuelR: 0 }, "power1.in");
  tag("aile droite", A.tankR, t.allege, c45 - 0.1, { tone: "system" });
  path([
    [c4, MID],
    [c45, { d: MID.d * 0.92, az: -49, el: 61 }],
  ]);
  const V2 = { ...VIEW.vanne, d: 760, az: -50, el: 56 };
  cut(c45, null, V2);
  st(t.ouvres, 0.6, { xfeed: 1 }, "power2.inOut");
  tag("crossfeed ouvert", A.xfeed, t.ouvres + 0.1, c5b - 0.15, { tone: "system" });
  st(t.boivent, 0.2, { pumpsR: 0 }, "power2.out");
  st(t.boivent, c5 - t.boivent, { fuelL: FUEL.depart[0] - 3 }, "none");
  path([
    [c45, V2],
    [t.ouvres + 0.6, { d: 820, az: -51, el: 55 }],
    [t.boivent, { tz: 150, d: 1600, az: -54, el: 53 }],
    [c5b, { tz: 400, d: 3200, az: -58, el: 51, dof: 0 }],
  ]);
  const OVER = { ...DESSUS, d: DESSUS.d * 0.8, az: -62, el: 57 };
  cut(c5b, null, OVER);
  path([
    [c5b, OVER],
    [t.relie, { d: DESSUS.d * 0.92, az: -69, el: 61 }],
    [c5, { d: DESSUS.d * 1.04, az: -76, el: 65 }],
  ]);
  tag("aile gauche", A.tankL, t.relie, c5 - 0.15, { tone: "system", ...RIGHT });
  tag("aile droite", A.tankR, t.relie + 0.12, c5 - 0.15, { tone: "system" });

  /* ── « Chacun de tes moteurs brûle environ 2,5 tonnes de carburant par heure. Retiens ce chiffre. » ── */
  // (retouche) shift −110 → −240: the nacelle sits under the gauge (it covered the wing's edge on the nacelle's top, 26–29.8)
  const COEUR = { ...VIEW.coeur, d: VIEW.coeur.d * 1.1, shift: -240 };
  cut(c5, SET.CIEL, COEUR, {
    ...FIRST, ...STAGED.studio, ...lit(AT.engR, 520), alt: 120, ahead: 1, pitch: 0, engL: 1, engR: 0.25, fuelL: FUEL.depart[0],
    fuelR: FUEL.depart[1], xfeed: 0, pumpsR: 1, wingcut: 0, bodycut: 0, cowl: 1, crack: 0, leak: 0, cabin: 0, culprit: 0, fault: 0,
    ok: 1, jauge: 0, jmode: 0, moteur: 0, fuite: 0,
  });
  st(t.brule - 0.05, 0.6, { engR: 1 }, "power2.out");
  st(t.brule, 0.3, { jauge: 1 }, "power1.out");
  st(t.deux - 0.05, 0.55, { moteur: 2.5 }, "power2.out");
  st(t.tot1 - 0.3, 0.25, { jauge: 0 }, "power1.in");
  path([
    [c5, COEUR],
    [t.deux, { d: COEUR.d * 0.97, az: -146, el: 9 }],
    [t.retiens, { d: COEUR.d * 0.94, az: -142, el: 10 }],
    [t.tot1, { d: COEUR.d * 0.88, az: -137, el: 11 }],
  ]);
}
