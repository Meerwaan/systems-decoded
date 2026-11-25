// c6 — « Chez toi : les derniers mètres » · « Le geste qui éteint ta fibre » · the calls · the loop — from HAND.c56
// (708,78) to the end (805,6). The plan, phrase by phrase: docs/L07-actes.md § c6 (+ docs/L07-actes-maj.md). Journal:
// docs/journal/L07-c6.md. Every instant is read off the script (D.at); a cut lands ON a frame (F), a few frames before
// its words. A cut inside a place gives what changes; a cut from place to place gives a COMPLETE state. The camera rides
// D.path between cuts. Merwan (15/11): every element in the frame is NAMED (callouts, three at most, ≥ 1.5 s, gone
// before the next cut). Punches: `kVert` (« Chez toi ») and `kTraverse` (« Le geste qui éteint ta fibre »).
// The last 15 s (790 →) leave the right half to YouTube's end screen: the subject on the left (side > 0), the labels too.
import * as THREE from "three";
import { SET, ITEM, AT, VIEW, POSE0, FIRST, SHARP, CLOSE, seam, onFrame, cardAt } from "./world.js";
import { LAND, PLUG, TOWER } from "./plan.js";
import { fact } from "@kit/long.js";
import { retitle } from "@kit/blocks.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const RM = LAND.room;
const [BX, , BZ] = LAND.building;
const LC = [BX + 230, LAND.floor + 150, BZ + 236]; // the box on your landing (voyage.js · coffret)
const PY = PLUG.at[1];
const LAND_DUCT = -90; // plan.js TERRE · duct (the street's ducts, y)

export default function ({ D, world, co }) {
  const { at, st, now, cut, path, punch, tl } = D;
  const F = (ref, dt = 0) => onFrame(at(ref) + dt);
  const FA = world.fibre.A; //   coreEnd, rayHead, bendLeak, ferrule, ont
  const TA = world.voyage.terre.A; // building, box, socket, pinch
  // a callout from `from` to `to` (it leaves 0.24 s before `to`: gone by the next cut)
  const lab = (title, sub, x, y, anchor, from, to, tone) => co.add({ title, sub, x, y, align: "start", anchor, tone }).show(tl, from).hide(tl, to - 0.24);

  // anchors the sets do not give: the box on the landing, the fine cable going up, the two reflections of the plug
  const aCoffret = V(LC[0], LC[1], LC[2]);
  const aFine = V(LC[0] - 10, LAND.floor + 250, LC[2] - 6);
  const aGhost = V(0, PY + 2.2, 62); //  the reflection a straight end would send straight back (ink ghost)
  const aSide = V(0, PY - 12, 62); //   the one the 8° end sends off to the side
  const aWall = V(-20, PY + 45, -10); //  the wall socket (PTO), on the wall plane
  const aLeds = V(PLUG.ont[0] - 12, PLUG.at[1] - 8, PLUG.ont[2] + 61); // the middle of the ONT's four lights (fibre.js: ontG + led)

  /* the poses (boards of .cache/planches/L07/c6-chez-toi) */
  const LAND1 = { ...VIEW.landing, tx: LC[0] - 30, ty: LC[1] + 10, tz: LC[2] - 20, d: 240, az: -36, el: 8, ...CLOSE }; // the box on the landing ≈ 15 % of the width
  const SOCK = { ...VIEW.room, tx: RM[0] + LAND.socket[0], ty: RM[1] + LAND.socket[1] - 8, tz: RM[2] + 20, d: 85, az: -34, el: 14, ...CLOSE }; // your socket, the cord out of it
  const HW = { ...VIEW.homes, d: 3600, az: -18, el: 22, ...SHARP }; //    the quarter, every window lit
  const PLUGW = { ...VIEW.plug, ...SHARP }; // the wall, the socket, the green connector coming
  const GREEN = { ...VIEW.plug, tx: 0, ty: PY + 10, tz: 170, d: 430, az: -46, el: 14, ...CLOSE }; // the green connector home
  const BEV = { ...VIEW.bevel, ...CLOSE }; //                                the two ferrules cut away, the 8° face
  const BEV2 = { ...VIEW.bevel, tz: 45, d: 120, az: -84, el: 10, ...CLOSE }; // the face and both reflections
  const ONTW = { ...VIEW.plug, tx: 120, ty: PY, tz: 90, d: 420, az: -28, el: 16, ...SHARP }; // the cable from the socket to the box
  const ONTC = { ...VIEW.plug, tx: PLUG.ont[0], ty: PY + 2, tz: PLUG.ont[2], d: 300, az: -22, el: 8, ...CLOSE }; // the box, its lights
  const CORE1 = { ...VIEW.coreEnd, d: 42, az: 66, el: 8, ...CLOSE }; //       the end of a fibre, its core lit
  const FLONG = { ...VIEW.glassEnd, d: 80, ...SHARP }; //                      the fibre end, its coatings cut back, the core lit
  const SEAF = { ...VIEW.repeater, d: 800, az: -40, el: 12, ...SHARP };//                      on the ocean floor, the cable to the vanishing point
  const RUE = { ...VIEW.street, tx: 4400, ty: -90, d: 1100, az: -24, el: 14, ...SHARP }; // under the street: the ducts, close enough to read (retouche 15/11)
  const BOXR = { ...POSE0, d: 92, fov: 40, el: -6, side: 0 }; //            behind your box (the first frame, wider)
  const PRIN = { ...VIEW.principe, ...SHARP }; //                             the core and the cladding, magnified
  const RICO = { ...VIEW.ricochet, ...CLOSE }; //                             the ray ricocheting, flat
  const BW = { ...VIEW.bendWide, ...SHARP }; //                               the bend, the whole tube (≥ 60 % of the width)
  const BENDC = { ...VIEW.bendWide, tx: 220, ty: 80, d: 520, az: -8, ...CLOSE }; // the bend, the ray crossing
  const FBEND = { ...VIEW.fibreBend, ...SHARP }; //                           a classic fibre bent tight, leaking
  const ROOM = { ...VIEW.room, ...CLOSE }; //                                 your room: socket, cord, foot, box
  const ROOMF = { ...VIEW.room, d: 160, az: -56, el: 24, ...CLOSE }; //       the cord and the furniture's foot
  const COMM = { ...VIEW.room, d: 210, az: -48, el: 22, ...CLOSE }; //        the cord, the box: « courbe douce… ou plié ? »
  const LIKE = { ...VIEW.room, tx: RM[0] + 10, ty: RM[1] + 30, tz: RM[2] + 80, d: 380, az: -44, el: 18, side: 560, ...SHARP }; // the furniture, the box behind it
  const ABO = { tx: TOWER.x, ty: 1100, tz: 0, d: 3400, az: -120, el: -12, fov: 34, side: 420, roll: 0, shift: 0, drift: 0.3, ...SHARP }; // the factory in the dark
  const LOOP0 = { ...POSE0, d: 66, az: 128 }; //                             back on the first frame: the push into it

  /* ═════════ « Chez toi : les derniers mètres » — the card (708,78) ═════════ */
  // the seam: over the street's homes, the camera keeps sinking toward your building (c5 lays "out")
  const r0 = seam(D, "c56", "in", { set: SET.TERRE, state: { ...AT.terre, etape: 12, homes: 1, pulse: 1, room: 0, landing: 0 } });
  const t0 = onFrame(at("chez") - 0.9) + 1.6; // HAND.c56.opt.after: where the seam's move hands over

  /* « Sur ton palier, ou sur le poteau d'en face, un petit coffret dessert une poignée de logements. De là, un dernier câble, très fin, court jusqu'à ta prise. » */
  // your building's glass fades during the dive (retouche 15/11: from the seam, so your window — voyage.js uYouK — is dark before the box shows)
  st(onFrame(at("chez") - 0.9) + 0.3, 1.6, { landing: 1 }, "power2.inOut");
  const tLand = F("kCoffret", -0.5);
  path([[t0, r0], [tLand, { ...r0, tx: LC[0] - 100, ty: 360, tz: LC[2] - 100, d: 1800, el: 14 }]]);
  // cut inside the street (mouvement: the dive into your building goes on, onto the box on the landing)
  cut(tLand, null, LAND1, { room: 0, landing: 1, homes: 0 }); // homes 0: the windows of the building go dark (they glared behind the box)
  lab("Coffret du palier", "quelques logements", 1240, 250, aCoffret, F("kCoffret", -0.1), F("kDernier", -0.2));
  lab("Câble fin", "jusqu'à ta prise", 1240, 250, aFine, F("kDernier", -0.05), F("chez:prise", -0.3));
  const tSock = F("chez:prise", -0.3);
  // we follow the fine cable up, toward your flat (it climbs out of the box)
  path([[tLand, LAND1], [at("kDernier"), { ...LAND1, d: 225, az: -20 }], [at("chez:court"), { ty: LC[1] + 90, d: 290, el: 4, az: -12 }], [tSock, { tx: LC[0] - 140, ty: LAND.floor + 260, d: 340, az: -24, el: 2 }]]);

  // the cable reaches your socket (objet: the fine cable → the same cable going into the wall)
  cut(tSock, null, SOCK, { room: 1, landing: 0, pinch: 0 });
  lab("Prise de la fibre", "dans le mur", 1240, 260, TA.socket, tSock + 0.1, F("france:plus", -0.2));
  const tFr = F("france:plus", -0.25);
  path([[tSock, SOCK], [tFr - 0.6, { ...SOCK, d: 95 }]]);

  /* « En France, plus de 28 millions d'abonnements finissent comme ça. » */
  // a dip, out of the flat (mouvement: the pull-back goes on — from your socket to the whole quarter)
  const rFr = D.match(tFr, [{ ...SOCK, d: 95 }, { ...SOCK, d: 118 }], [HW, { ...HW, d: 4300, az: -14 }], {
    set: SET.TERRE, state: { ...AT.terre, etape: 12, homes: 1, pulse: 1, room: 0, landing: 0 }, before: 0.6, after: 2.4, fade: 0.2, kind: "dip",
  });
  fact(tl, { id: "c6-28m", k: "En France", v: "+ de 28 millions", s: "d'abonnements à la fibre", tone: "veille", side: "left", from: at("france:plus") - 0.05, to: F("vert", -0.15) });
  const tPlug = F("vert", -0.12);
  path([[tFr + 2.4, rFr], [tPlug, { ...rFr, d: 4500, az: -12 }]]);

  /* « Regarde le connecteur qui s'y branche. Il est vert. Ce n'est pas de la décoration : le vert dit que le bout du verre est poli en biais. Huit degrés. » */
  // place → place (a dip: from the quarter to your wall on the bench)
  cut(tPlug, SET.BANC, PLUGW, { ...AT.banc(ITEM.PLUG), etape: 12, pulse: 1, plug: 0 }, { fade: 0.2, kind: "dip" });
  st(at("vert:branche") - 0.5, 1.1, { plug: 1 }, "power2.inOut"); //       the connector slides home… on « vert »
  punch(at("kVert"), 0.05);
  lab("Prise de la fibre", "dans ton mur", 260, 250, aWall, tPlug + 0.25, F("vert:ce", -0.1));
  lab("Connecteur", "au bout du câble", 1240, 250, FA.ferrule, F("vert:connecteur", -0.05), F("vert:ce", -0.1));
  const tGreen = F("vert:ce", -0.1);
  path([[tPlug, PLUGW], [tGreen, { ...PLUGW, d: 580, az: -34 }]]);
  // the same connector, closer (objet: same place in the picture)
  cut(tGreen, null, GREEN, {});
  lab("Connecteur vert", "le vert : bout poli en biais", 1240, 250, FA.ferrule, tGreen + 0.15, F("vert:biais", -0.35));
  const tBev = F("vert:biais", -0.35);
  path([[tGreen, GREEN], [tBev, { ...GREEN, d: 390, az: -56 }]]);
  // cut on the axis (forme: the connector → its ferrule cut away, the same place): the 8° end
  cut(tBev, null, BEV, { bevel: 0 });
  st(tBev + 0.05, 0.9, { bevel: 1 }, "power2.inOut");
  lab("Bout du verre", "poli en biais", 1240, 260, FA.ferrule, tBev + 0.5, F("biais", -0.1));
  fact(tl, { id: "c6-8", k: "Le bout du verre", v: "8°", s: "poli en biais", side: "left", from: at("kHuit") - 0.05, to: F("biais:lumière", 0) });
  const tB2 = F("biais", -0.1);
  path([[tBev, BEV], [tB2, { ...BEV, d: 100 }]]);

  /* « Un bout bien droit renverrait un peu de lumière en arrière, comme une vitre. En biais, ce reflet part de côté… et se perd. » */
  cut(tB2, null, BEV2, {}); // a little wider and higher on the same face (objet: same place)
  lab("Bout droit", "le reflet revient en arrière", 1240, 250, aGhost, F("kArriere", -0.1), F("biais:biais", -0.1));
  lab("Bout en biais", "le reflet part de côté", 1240, 760, aSide, F("biais:biais", -0.1), F("boitier", -0.1), "system");
  const tOnt = F("boitier", -0.1);
  path([[tB2, BEV2], [at("kArriere"), { ...BEV2, d: 112, az: -76 }], [tOnt, { ...BEV2, d: 96, az: -62 }]]);

  /* « Puis le boîtier optique, parfois caché dans ta box. C'est lui qui lit les éclairs, et les change en signal électrique. La lumière s'arrête là. » */
  // the pull-back goes on out of the ferrule: the cable, and the box at its end
  cut(tOnt, null, ONTW, { bevel: 0 });
  // one callout over both shots (the same box, an objet cut): no gap without its name at the cut (retouche 15/11)
  lab("Boîtier fibre", "(ONT) souvent dans ta box", 1240, 235, FA.ont, F("kBoitierMot", -0.05), F("regard", -0.1));
  const tOntC = F("boitier:lit", -0.2);
  path([[tOnt, ONTW], [tOntC, { ...ONTW, tx: 160, d: 380 }]]);
  cut(tOntC, null, ONTC, {}); // the same box, closer (objet)
  st(at("boitier:lit") + 0.1, 0.8, { ont: 1 }, "power2.out"); //          it reads the flashes
  // its lights: right, under the box's name, the leader down to the row of lights (fibre.js · ontLeds; the bottom left is the keywords')
  lab("Ses voyants", "il lit les éclairs", 1240, 335, aLeds, F("boitier:lit", 0.3), F("regard", -0.1), "system");
  st(at("kLaLumiere") - 0.3, 0.5, { pulse: 0 }, "power2.in"); //           the light stops there
  const tRegard = F("regard", -0.1);
  path([[tOntC, ONTC], [tRegard, { ...ONTC, d: 270, az: -4 }]]);

  /* « Un seul conseil : ne regarde jamais dans le bout d'une fibre. Sa lumière est invisible. Tes yeux ne te préviendront pas. » */
  cut(tRegard, null, CORE1, { item: ITEM.FIBRE, pulse: 1, core: 1, flow: 1, ont: 0, plug: 0 });
  lab("Bout d'une fibre", "lumière invisible : infrarouge", 1180, 260, FA.coreEnd, F("kRegarde", 0.2), F("chute", -0.1), "system");
  D.quiet(at("regard:tes"), at("chute") + 0.2); // « pas » would sit under the chute title: the callout says it
  const tChute = F("chute", -0.1);
  path([[tRegard, CORE1], [at("regard:sa"), { ...CORE1, d: 34, az: 74 }], [tChute, { ...CORE1, d: 27, az: 82 }]]);

  /* « Alors non, Internet n'est pas dans les nuages. Il est dans du verre. Au fond de la mer. Sous ta rue. Et derrière ta box… là où il te reste une chose à savoir. » */
  retitle(tl, { showAt: at("chute"), strikeAt: at("kNuages") + 0.2, swapAt: at("kVerreChute"), hideAt: cardAt(D, "du") - 0.3 });
  D.verdict(at("kVerreChute"));
  // a pull-back out of the end: the same end, wider — its glass, its coatings (forme: the lit core at the same place)
  cut(tChute, null, FLONG, {});
  const tMer = F("kMerChute", -0.15);
  lab("Du verre", "le bout d'une fibre", 1240, 250, FA.coreEnd, tChute + 0.3, tMer, "system");
  path([[tChute, FLONG], [tMer, { ...FLONG, d: 104, az: 56 }]]);
  // three shots on the words (mouvement: the same slow push to the left in each)
  cut(tMer, SET.MER, SEAF, { ...AT.mer, etape: 12 }, { fade: 0.15 });
  const tRue = F("kRue", -0.15);
  path([[tMer, SEAF], [tRue, { ...SEAF, tx: SEAF.tx - 160, d: 760 }]]);
  cut(tRue, SET.TERRE, RUE, { ...AT.terre, etape: 12, ducts: 1, homes: 1, pulse: 1 }, { fade: 0.15 });
  const tBox = F("kBox", -0.15);
  lab("Sous ta rue", null, 1240, 250, V(RUE.tx + 100, LAND_DUCT, 0), tRue + 0.05, tBox); // 1.3 s shot: three words, no sub
  path([[tRue, RUE], [tBox, { ...RUE, tx: RUE.tx + 200, d: 1000 }]]);
  cut(tBox, null, BOXR, { ducts: 0, homes: 0, room: 1, pinch: 0.25, flow: 1.5, fx: FIRST.fx, fy: FIRST.fy, fz: FIRST.fz, fs: FIRST.fs });
  const tCard = onFrame(cardAt(D, "du"));
  path([[tBox, BOXR], [tCard, { ...BOXR, d: 80 }]]);

  /* ═════════ « Le geste qui éteint ta fibre » — the card (758,37) ═════════ */
  /* « Et le geste qui l'éteint, chez toi ? Souviens-toi des deux mots : à plat. La lumière reste prisonnière tant qu'elle frôle la paroi. » */
  // under the card (forme: the fine cable behind the box → the same line, magnified: the core and its cladding)
  cut(tCard, SET.BANC, PRIN, { ...AT.banc(ITEM.PRINCIPE), etape: 12, ray: 0, steep: 0, bend: 0, leak: 0, mood: 0 }, { fade: 0.25 });
  st(tCard + 0.4, at("du:paroi") + 0.6 - tCard - 0.4, { ray: 1 }, "none"); // the ray travels the whole tube, ricocheting flat
  const tRico = F("du:plat", -0.45);
  path([[tCard, PRIN], [tRico, { ...PRIN, d: 480, az: -14 }]]);
  // closer on the same tube (objet: the ray at the same place in the picture)
  cut(tRico, null, RICO, {});
  lab("Cœur", "le verre qui guide", 1240, 250, V(-120, 45, 0), F("du:plat", 0.2), F("kPlie", -0.1), "system");
  lab("Paroi", "le bord du cœur", 1240, 820, V(-160, 45 - 13, 0), F("du:frôle", -0.1), F("kPlie", -0.1));
  const tBend = F("kPlie", -0.1);
  path([[tRico, RICO], [tBend, { ...RICO, tx: -40, d: 260 }]]);

  /* « Plie le câble trop serré… et dans le virage, elle arrive trop de face. Elle ne ricoche plus. Elle traverse. Le verre n'a rien. La lumière, elle, est sortie. » */
  // the whole tube again (objet: the same tube), and it bends
  cut(tBend, null, BW, { ray: 0 });
  st(tBend + 0.1, 1.6, { bend: 1 }, "power2.inOut");
  st(at("du2:virage") - 0.6, at("kTraverse") + 0.9 - (at("du2:virage") - 0.6), { ray: 1 }, "none"); // the ray runs into the bend
  lab("Virage serré", null, 300, 250, V(150, 120, 0), F("du2:virage", 0), F("du2:verre", -0.15), "danger");
  const tCross = F("kFaceDu", -0.3);
  path([[tBend, BW], [tCross, { ...BW, d: 760, az: 8 }]]);
  // closer on the bend (objet: the bend at the same place)
  cut(tCross, null, BENDC, {});
  now(at("kTraverse") - 0.05, { mood: 1 }); //                                it crosses the wall: the threat
  st(at("kTraverse") - 0.15, 0.55, { leak: 1 }, "power2.out");
  punch(at("kTraverse"), 0.05);
  const tOut = F("du2:verre", -0.15);
  path([[tCross, BENDC], [tOut, { ...BENDC, d: 470, az: 6 }]]);
  // pull back on the same bend: the glass intact, the light gone out of it
  cut(tOut, null, { ...BW, d: 720 }, {});
  lab("Le verre", "intact", 300, 250, V(60, 60, 0), F("du2:verre", 0.1), F("du3", -0.1));
  lab("Lumière sortie", "perdue", 1240, 250, FA.bendLeak, F("du2:lumière", -0.1), F("du3", -0.1), "danger");
  const tFb = F("du3", -0.1);
  path([[tOut, { ...BW, d: 720 }], [tFb, { ...BW, d: 680, az: 10 }]]);

  /* « Une fibre classique se met à fuir quand on l'enroule plus serré qu'autour d'une balle de tennis. Celles des logements sont faites pour supporter des courbes plus serrées. Pas un pli. Pas un pied de meuble posé dessus. » */
  cut(tFb, null, FBEND, { item: ITEM.FIBRE, pulse: 1, core: 1, flow: 1, bend: 0, leak: 0, ray: 0 });
  st(at("du3:enroule") - 0.4, 1.2, { bend: 1 }, "power2.inOut");
  st(at("du3:enroule") + 0.4, 0.8, { leak: 1 }, "power2.out");
  lab("Fibre classique", "elle fuit dans un virage serré", 1240, 250, FA.bendLeak, F("du3:fibre", 0), F("du3:celles", -0.15), "danger");
  const tRoom = F("du3:celles", -0.15);
  path([[tFb, FBEND], [at("kTennis"), { ...FBEND, d: 350, az: -8 }], [tRoom, { ...FBEND, d: 320, az: 4 }]]);
  // place → place (a dip: from the bench to your room, the cord in a gentle curve)
  cut(tRoom, SET.TERRE, ROOM, { ...AT.terre, etape: 12, room: 1, pinch: 0, pulse: 1, mood: 0, fx: FIRST.fx, fy: FIRST.fy, fz: FIRST.fz, fs: FIRST.fs }, { fade: 0.2, kind: "dip" });
  lab("Ton câble", "fait pour les courbes", 1240, 250, TA.pinch, tRoom + 0.25, F("du3:pas", -0.1), "system");
  const tFoot = F("du3:pas", -0.1);
  path([[tRoom, ROOM], [tFoot, { ...ROOM, d: 200 }]]);
  cut(tFoot, null, ROOMF, {}); // closer on the cord and the foot (objet)
  st(at("du3:pli") - 0.1, 1.3, { pinch: 1 }, "power2.inOut"); //            folded, then under the foot
  now(at("kMeuble") - 0.05, { mood: 1 });
  lab("Pied du meuble", "posé sur le câble", 1240, 250, TA.pinch, F("kMeuble", -0.1), F("comment", -0.1), "danger");
  const tComm = F("comment", -0.1);
  path([[tFoot, ROOMF], [tComm, { ...ROOMF, d: 145, az: -40 }]]);

  /* « Alors va voir derrière ta box, et dis-moi en commentaire : ton câble, il est en courbe douce… ou plié ? » */
  // pull back on the same room, the subject going left (790 →: the right half is YouTube's)
  cut(tComm, null, COMM, {});
  st(at("kCourbe") - 0.15, 0.6, { pinch: 0 }, "power2.inOut");
  now(at("kCourbe") - 0.1, { mood: 0 });
  st(at("kPlieQ") - 0.1, 0.5, { pinch: 1 }, "power2.inOut");
  now(at("kPlieQ") - 0.05, { mood: 1 });
  st(at("kPlieQ") + 0.55, 0.5, { pinch: 0.5 }, "sine.inOut"); //            back half-way: the film does not answer
  lab("Courbe douce ?", null, 220, 250, TA.pinch, F("kCourbe", -0.05), F("like", -0.1), "system");
  lab("Plié ?", null, 220, 820, TA.pinch, F("kPlieQ", -0.05), F("like", -0.1), "danger");
  const tLike = F("like", -0.1);
  path([[tComm, COMM], [at("kCourbe") - 0.8, { ...COMM, side: 260, d: 220, az: -38 }], [tLike, { ...COMM, side: 480, d: 240, az: -28 }]]);

  /* « Et envoie cette vidéo à celui qui a coincé sa box derrière un meuble. Si tu as appris quelque chose, un petit like. » */
  cut(tLike, null, LIKE, { mood: 0 });
  lab("Le meuble", null, 160, 250, V(RM[0] + LAND.furniture[0], RM[1] + LAND.furniture[1] + 20, RM[2] + LAND.furniture[2]), F("like:meuble", -0.1), F("like:si", -0.1));
  lab("Ta box, coincée", null, 160, 820, TA.box, F("like:coincé", -0.1), F("like:si", -0.1));
  fact(tl, { id: "c6-like", k: "Tu as appris quelque chose ?", v: "Partage · Like", tone: "veille", side: "left", top: 250, from: at("like:si") - 0.05, to: F("abo", -0.1) });
  D.quiet(at("like:si") - 0.1, at("abo"));
  const tAbo = F("abo", -0.1);
  path([[tLike, LIKE], [tAbo, { ...LIKE, d: 350, az: -22 }]]);

  /* « On se retrouve très vite, dans une autre usine, devant un autre objet que tu utilises tous les jours. » */
  // place → place: a factory in the dark, nothing recognisable (the date announces no subject)
  cut(tAbo, SET.USINE, ABO, { ...AT.usine, etape: 12 }, { fade: 0.25, kind: "dip" });
  lab("Une autre usine", "bientôt", 160, 250, V(TOWER.x, 900, 0), F("kUsine", -0.1), F("abo:objet", 0.9));
  path([[tAbo, ABO], [onFrame(at("toloop")), { ...ABO, tx: ABO.tx + 260, d: 2300 }]]);

  /* « Sans jamais te demander d'où vient… ce que tu regardes… » — the loop: back on the first frame */
  const tLoop = onFrame(at("toloop"));
  cut(tLoop, SET.TERRE, LOOP0, { ...FIRST });
  D.loop({ at: tLoop, ease: "sine.out" }); // the push glides into POSE0 by the last frame; the account name goes dim again
}
