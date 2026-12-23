// DOSSIER L09 — La chambre forte: the world. The contract between the sets and the ten chapters:
//   · SET / HABIT   the places (plan.js): one is visible at a time, a cut changes it
//   · FIRST         the state on the first frame: the CLOSED list of numbers a chapter may move (each one is explained once, here)
//   · POSE0         the camera of the first frame (and of the last: the film loops) · VIEW the poses that frame, one name per picture
//   · etat(o)       a complete state for a cut: everything quiet, plus what you say
//   · apply         stands the door where the place wants it, updates the visible set, lights the place (each set exports its own light: lumiere.js)
import { DEG, SET, HABIT, PORTE, BOITE, SALLE, NICE, FORT, LONDRES, ANVERS } from "./plan.js";
import { createLumiere } from "./lumiere.js";
import * as GENS from "./gens.js";
import { buildPorte } from "./porte.js";
import { buildBoite } from "./boite.js";
import { buildSalle } from "./salle.js";
import { buildUsine } from "./usine.js";
import { buildNice } from "./nice.js";
import { buildFortaleza } from "./fortaleza.js";
import { buildHistoire } from "./histoire.js";
import { buildLondres } from "./londres.js";
import { buildAnvers } from "./anvers.js";
import { buildTraces } from "./traces.js";

export { DEG, SET, HABIT, PORTE, BOITE, SALLE, NICE, FORT, LONDRES, ANVERS };
export const SIZE = 60, FAR = 30000;

/** The lens on the close-ups only (`...CLOSE`), never above 6; everything else says `...SHARP`. ONE line switches it off. */
export const LOOK = { dof: 5, air: 0, finish: 0, ...(typeof window !== "undefined" ? window.__SD_KIT : null) };
export const CLOSE = { dof: LOOK.dof }, SHARP = { dof: 0 };
const BASE = { shift: 0, side: 0, roll: 0, drift: 0.3, dof: 0, fov: 32 };
/** A complete pose from two points (cm): what it looks at, where it stands. */
export function aim([tx, ty, tz], [cx, cy, cz], extra = {}) { const x = cx - tx, y = cy - ty, z = cz - tz, d = Math.hypot(x, y, z); return { ...BASE, tx, ty, tz, d, az: Math.atan2(x, z) / DEG, el: Math.asin(y / d) / DEG, ...extra }; }
/** A point of the door (its own frame, plan.js · PORTE) where it stands in the box. */
export const P = (x = 0, y = 0, z = 0) => [BOITE.porteAt[0] + x, BOITE.porteAt[1] + y, BOITE.porteAt[2] + z];

/* ═════════ THE STATE. Every number 0 → 1 unless it says otherwise. Whole numbers (set habit bGens sGens nGens nObjets fGens lGens hCode tTable pOrgane) are only ever set by `now` or a cut. ═════════ */
export const FIRST = {
  set: SET.SALLE, habit: HABIT.GELSEN,
  // the film — grave: the colours leave (from gel4, 0.6 at most, and 0 again at `boucle`) · noir: the picture goes dark (the half second before the glass)
  grave: 0, noir: 0,
  // THE LAYERS (porte.js, boite.js) — couche: 0 nothing · 1 the door in its frame · 2 + the lock · 3 + the clock · 4 + walls, floor, roof · 5 + the sensors and the wire · 6 + the glass. n → n + 1 : that layer arrives and settles
  // coupe: the box whole → its −x side cut away (the section, its layers) · sombre: the hangar steps down for the test
  couche: 0, coupe: 0, sombre: 0,
  // THE DOOR (porte.js) — pOuvre shut → open (105°) · pPenes the ten bolts drawn back → thrown · pVolant, pCadran turns of the wheel, of the dial (any value) · pEclate apart along its thickness ·
  // pOrgane the part the voice names comes forward, the others step back (0 none · 1 bolts · 2 lock · 3 clock · 4 glass · 5 core · 6 fixed bar) · pRayx the enamel turns to glass: we see in ·
  pOuvre: 0, pPenes: 1, pVolant: 0, pCadran: 0, pEclate: 0, pOrgane: 0, pRayx: 0,
  // pDisques the three notches scattered → in line · pBarre the fence up → fallen in · pFaux one notch is off · pHeure the hour on the movements (0–24) · pVerrou the clock's bolt holds → lets go
  pDisques: 0, pBarre: 0, pFaux: 0, pHeure: 18, pVerrou: 1,
  // pVitre whole → burst, the pieces on the floor of the works · pRessort the spring bolts armed → shot
  pVitre: 0, pRessort: 0,
  // the test — pCoupe the leaf cut on the line of the attack: its layers, and how deep we are · pAttaque sparks at the point · pChauffe cold → red · pPerce the steel opens · pBeton the core is eaten · pFumee · pOutil 0 none, 0 → 1 the head wears out (1 → 0: a new one)
  pCoupe: 0, pAttaque: 0, pChauffe: 0, pPerce: 0, pBeton: 0, pFumee: 0, pOutil: 0,
  // THE BOX (boite.js) — bEclate its six sides apart · bFers the front panel shows bars and grains · onde a blow runs through the wall · capte the small box hears · infra the heat watcher sees · aimant the contact speaks ·
  // fil the wire draws itself out of the building · bTrou the hole beside the door · bGens (0 · 1 « you », from behind, before the box · 2 the one who comes · 3 the banker at the dial) · elephant 0 absent → 1 beside the door
  bEclate: 0, bCote: 0, bFaible: 0, pGonds: 0, bFers: 0, onde: 0, capte: 0, infra: 0, aimant: 0, fil: 0, bTrou: 0, bGens: 0, elephant: 0,
  // THE VAULT ROOM (salle.js) — vague the wave of doors · force the share of the boxes that open · ton your little door · tonDedans your things in it · sTrou the wall whole → pierced · sDebris · sPoussiere the dust in the light ·
  // sLampes the ceiling · sBeam the light through the hole · sGens (0 · 1 at your box · 2 the band · 3 the staff) · sPoste a cabinet that holds (Londres) · sMot the sentence on the wall (Nice) · sEau the water (cm)
  vague: 0.2, force: 0.9, ton: 0.5, tonDedans: 1, sTrou: 1, sDebris: 1, sPoussiere: 0.5, sLampes: 1, sBeam: 1, sGens: 1, sPoste: 0, sMot: 0, sEau: 0,
  // THE FACTORY (usine.js)
  uTole: 0, uPli: 0, uSoude: 0, uCoeur: 0, uFers: 0, uGrains: 0, uVerse: 0, uVibre: 0, uDemoule: 0, uEpais: 0, uVoiture: 0, uCamion: 0,
  // NICE (nice.js) — and the judge's office
  nJour: 1, nVie: 0, nTunnel: 0, nPerce: 0, nGens: 0, nSoude: 0, nPluie: 0, nEau: 0, nFuite: 0, nObjets: 0,
  // FORTALEZA (fortaleza.js)
  fJour: 1, fGazon: 0, fTunnel: 0, fVent: 0, fPerce: 0, fBillets: 0, fSacs: 0, fEcran: 0, fChaux: 0, fGens: 0, // fGens: 0 · 1 they dig · 2 they carry · 3 two officers at the gate, from behind
  // BEFORE (histoire.js)
  hEntree: 0, hLies: 0, hCode: 0, hOuvre: 0, hTitres: 0, hPeur: 0, hHeure: 0, hPose: 0, hCle: 0, hBloque: 0, hAmericain: 0, hFenetre: 0, hLourd: 0, hLevier: 0, hEscalier: 0, hGoutte: 0, hBouchon: 0,
  // LONDON (londres.js) — lMinutes: minutes after midnight · lGens: 0 · 1 below · 2 gone home · 3 back
  lBus: 0, lDoyen: 0, lAlarme: 0, lMinutes: 0, lVigile: 0, lCave: 0, lGens: 0, lPoubelles: 0, lVoiture: 0, lFilme: 0, lEcoute: 0,
  // ANTWERP (anvers.js) — aListe 0 → 5
  aListe: 0, aBureau: 0, aHomme: 0, aSac: 0, aProprio: 0, aSandwich: 0, aAdn: 0,
  // WHAT IS LEFT (traces.js)
  tRoule: 0, tOuvre: 0, tGardes: 0, tSecours: 0, tPompiers: 0, tTable: 0, tChoc: 0, tPlafond: 0, tEfface: 0, tPhoto: 0, tMonte: 0,
};
const QUIET = { ...Object.fromEntries(Object.keys(FIRST).map((k) => [k, 0])), pPenes: 1, pHeure: 18, pVerrou: 1, nJour: 1, fJour: 1, force: 0.9, tonDedans: 1, sLampes: 1, sBeam: 0 };
delete QUIET.set;
/** The state a cut sets: all quiet, plus `o`. D.cut(at, SET.HANGAR, VIEW.carte, etat({ couche: 3, coupe: 1 })). */
export const etat = (o = {}) => ({ ...QUIET, ...o });

/* ═════════ THE POSES. Set on the STUBS: a set's agent gives back better ones (« À changer ailleurs »); names never change. ═════════ */
const T = SALLE.ton, [HX, HY, HZ] = SALLE.trou;
export const POSE0 = aim([T.x + 82, T.y + 12, T.z + 6], [T.x - 44, T.y - 3, T.z - 5], { fov: 46, ...SHARP });
export const VIEW = {
  poste: aim([300, 116, -330], [-40, 150, 190], { fov: 44 }),
  nicePhrase: aim([190, 118, -480], [-150, 150, 230], { fov: 44 }),
  trouPorte: aim([20, 108, -640], [150, 124, -120], { fov: 50 }),
  trouPersonne: aim([-215, 108, -440], [-122, 114, -806], { fov: 50 }),
  trouPhoto: aim([HX + 1.84, HY - 1.05, HZ], [HX - 3.18, HY + 5.21, HZ + 105], { fov: 48.28, drift: 0 }),
  coupePres: aim([-190, 236, 120], [-470, 300, 380], { fov: 30 }),
  infraOeil: aim([40, 110, 60], [180, 246, -136], { fov: 52 }),
  traverseDos: aim([-193, 176, 262], [-172, 180, 186], { fov: 40 }),
  traverseFin: aim([-168, 158, 50], [-160, 152, 170], { fov: 40 }),
  traverse: aim([-168, 158, 212], [-160, 152, 332], { fov: 40 }),
  miniatureB: aim([-20, 128, 200], [-176, 112, 700], { fov: 34 }),
  porteDosSeul: aim(P(-2, 108, -50), P(-150, 146, -400), { fov: 34 }),
  // ── the vault room
  ton: POSE0, //                                                                                     from the bottom of YOUR box, its little door opens, someone against the light
  salle: aim([20, 96, -640], [-60, 150, 560], { fov: 40 }), //                                       the whole room, the end wall: the door intact, the hole beside it
  rangee: aim([-420, 122, -420], [-300, 134, 70], { fov: 38, ...CLOSE }), //                          along your wall, the row of little doors to the hole's light
  tonDehors: aim([T.x, T.y - 2, T.z], [T.x + 105, T.y + 14, T.z + 92], { fov: 30, ...CLOSE }), //     your little door, from the room
  trouDedans: aim([HX, HY - 6, HZ], [HX + 150, HY + 20, HZ + 330], { fov: 36 }), //                   the hole, from the room, the door's edge on its right
  trouArchives: aim([HX + 4, HY, HZ], [HX + 23, HY + 24, HZ - 290], { fov: 38 }), //                 the hole, from the archives: the lit room through it
  // ── the hangar: the box, the door
  carte: aim([-6, 138, 40], [-640, 470, 860], { fov: 27 }), //                                        THE CARD: always this one, always `coupe` 1, `sombre` 0
  tour: aim([0, 130, 0], [560, 330, 980], { fov: 30 }), //                                            where the turn round the box starts (murs7)
  boiteEclate: aim([0, 160, 40], [-820, 560, 1120], { fov: 30 }),
  porteTrois: aim(P(-4, 106, -10), P(-300, 122, 500), { fov: 29 }), //                                the hero: shut, three quarters, its colour, its frame
  porteOuverte: aim(P(20, 104, 20), P(-420, 150, 400), { fov: 32 }), //                               open: the steps in its edge, its thickness
  porteBord: aim(P(-52, 116, 98), P(-250, 160, 150), { fov: 34, ...CLOSE }), //                       the edge, the bolts
  porteEclate: aim(P(0, 106, 8), P(-590, 200, 300), { fov: 26 }), //                                 the exploded door, its axis from left (the works) to right (the wheel)
  porteDos: aim(P(-4, 112, -50), P(-120, 150, -330), { fov: 32, ...CLOSE }), //                        its back, from inside the box: the works
  serrure: aim(P(-18, 126, -38), P(-84, 166, 22), { fov: 30, ...CLOSE }), //                           the wheels behind the dial (pRayx 1)
  cadran: aim(P(-12, 118, 4), P(-62, 130, 88), { fov: 30, ...CLOSE }),
  horloge: aim(P(14, 150, -40), P(-40, 166, 74), { fov: 30, ...CLOSE }), //                            the clock behind the steel (pRayx 1)
  vitre: aim(P(-6, 112, -30), P(-190, 150, 200), { fov: 32, ...CLOSE }), //                            the glass and what it holds (pRayx 1, or pEclate)
  mur: aim([-128, 140, 198], [-260, 168, 640], { fov: 30 }), //                                        the wall just beside the door
  murDedans: aim([-193, 176, 164], [-164, 190, 100], { fov: 30, ...CLOSE }), //                         the small box on the inner face
  coin: aim([190, 236, -140], [60, 150, 60], { fov: 36, ...CLOSE }), //                                the heat watcher in its corner
  aimant: aim([-20, 206, 150], [-44, 216, 104], { fov: 32, ...CLOSE }),
  fil: aim([-820, 320, -280], [-60, 560, 760], { fov: 34 }),
  test: aim(P(-6, 92, -14), P(-225, 128, 205), { fov: 31 }), //                                        the attack, three quarters, the layers of the cut leaf (pCoupe 1)
  testPres: aim(P(-8, 85, -16), P(-104, 104, 48), { fov: 34, ...CLOSE }),
  elephant: aim(P(-150, 120, 60), P(-520, 170, 900), { fov: 32 }),
  miniature: aim([4, 140, 200], [-150, 150, 640], { fov: 33 }), //                                   the thumbnail: the door on the right two thirds, the hole on its left (bTrou 1, couche 6)
  // ── the factory
  atelier: aim([0, 90, 0], [-330, 230, 430], { fov: 34 }), arc: aim([0, 130, 60], [-120, 170, 230], { fov: 32, ...CLOSE }),
  moule: aim([0, 90, 0], [-330, 290, 400], { fov: 34 }), moulePres: aim([40, 100, 40], [-90, 170, 210], { fov: 32, ...CLOSE }), camionUsine: aim([-60, 200, -520], [-520, 220, 420], { fov: 34 }),
  // ── the cases
  niceCoupe: aim([-160, -120, -100], [-420, 260, 2700], { fov: 36 }), niceRue: aim([60, 220, -430], [-360, 150, 420], { fov: 40 }), niceTunnel: aim([-420, -425, -60], [-900, -400, 560], { fov: 34 }), niceMur: aim([40, -420, -60], [-260, -380, 620], { fov: 34 }), niceSalle: aim([440, -400, -200], [180, -330, 620], { fov: 36 }),
  juge: aim([20, 150, -260], [-190, 170, 300], { fov: 36 }), jugeTable: aim([0, 88, 0], [-60, 130, 110], { fov: 32, ...CLOSE }),
  fortCoupe: aim([0, -40, -100], [-300, 460, 3700], { fov: 36 }), fortMaison: aim([-1400, 130, -160], [-1750, 170, 620], { fov: 38 }), fortTunnel: aim([-500, -440, -60], [-1050, -428, 90], { fov: 40 }), fortSalle: aim([1240, -170, -200], [900, -110, 640], { fov: 36 }), fortEcran: aim([1390, 190, -120], [1290, 210, 190], { fov: 32, ...CLOSE }),
  // ── before
  north: aim([-60, 110, -120], [260, 150, 420], { fov: 38 }), northPorte: aim([240, 110, -240], [40, 140, 80], { fov: 34 }), barr: aim([190, 120, -190], [-80, 140, 200], { fov: 36 }), barrHorloge: aim([164, 150, -184], [130, 156, -96], { fov: 32, ...CLOSE }),
  chubb: aim([0, 110, 4], [-52, 130, 92], { fov: 32, ...CLOSE }), coffres: aim([-60, 90, -230], [40, 150, 300], { fov: 38 }), coffrePres: aim([14, 110, -170], [-70, 136, 0], { fov: 34, ...CLOSE }), bouchon: aim([290, 110, -140], [180, 130, 60], { fov: 34, ...CLOSE }),
  // ── London, Antwerp
  londresRue: aim([-40, 170, -420], [-420, 120, 620], { fov: 42 }), londresCoupe: aim([60, -20, -200], [-240, 260, 1900], { fov: 36 }), londresCave: aim([80, -205, -200], [-240, -170, 330], { fov: 38 }), londresHaut: aim([0, 330, -420], [-180, 520, 700], { fov: 34 }),
  anversCoupe: aim([0, 60, -200], [-420, 420, 2900], { fov: 36 }), anversBureau: aim([-240, 440, -260], [-420, 480, 420], { fov: 32 }), anversSalle: aim([180, -540, -300], [-60, -480, 620], { fov: 36 }),
  terrain: aim([0, 40, 0], [-150, 66, 330], { fov: 34 }), sac: aim([0, 26, 10], [-60, 46, 130], { fov: 32, ...CLOSE }), sandwich: aim([-44, 7, 38], [-62, 20, 78], { fov: 30, ...CLOSE }),
  // ── what is left
  camion: aim([-100, 210, 0], [-620, 170, 1080], { fov: 36 }), camionPres: aim([-420, 200, 110], [-520, 230, 430], { fov: 32, ...CLOSE }), parking: aim([0, 120, -860], [-240, 150, 260], { fov: 40 }),
  table: aim([0, 1, 0], [-16, 52, 62], { fov: 32, ...CLOSE }), tableLarge: aim([0, 4, 0], [-24, 74, 118], { fov: 34 }),
};

/* ═════════ what the page shows (index.html, main.js) ═════════ */
export const CARD = { kicker: () => "Coffre n°", sub: () => "", skip: ["ouvre"] }; // no card on « Alors… on l'ouvre »: it stands alone in its shot
/** Beats whose marked words stay off the picture (the scoreboard, a figure or a label says it better). */
export const KEYWORDS_SKIP = ["ouvre", "north5", "barr2", "nice7", "fort7", "anv7", "lond8", "test9", "tableau", "test5", "comment"];
/** The scoreboard: it flips on the word. [ref, thieves, bank] — it lights on `score` (defi), goes out for good on `scoreOut` (gel4). */
export const SCORE = [["north5:voleurs", 1, 0], ["barr2:partout", 1, 1], ["nice7:deux", 2, 1], ["fort7:trois", 3, 1], ["anv7:quatre", 4, 1], ["lond8:cinq", 5, 1], ["test9:cinq", 5, 2]];
/** The header, on the right: where we are, and the hour or the date the voice says. [ref, small line, big line]. */
export const LIEU = [
  ["accroche", "Allemagne · 27 déc. 2025", "10:45"], ["promesse:quatre", "Allemagne · 27 déc. 2025", "14:44"], ["defi", "On construit", "Notre chambre forte"], ["ouvre", "En coupe", "La boîte"], ["principe", "Ce qu'elle vend", "Du temps"],
  ["etape1", "Étape 1 / 3", "La porte"], ["serrure", "Étape 1 / 3", "La serrure"], ["north", "Northampton, États-Unis", "Janvier 1876"], ["horloge", "Étape 1 / 3", "L'horloge"], ["barr", "Great Barrington, États-Unis", "Mai 1875"], ["barr3", "Étape 1 / 3", "L'horloge"],
  ["chubb", "Le duel", "1818"], ["chubb2:américain", "Le duel", "Londres, 1851"], ["siecle", "Le duel", "Les petits coffres"], ["gonds", "Étape 1 / 3", "La porte"], ["murs", "Étape 2 / 3", "Les murs"], ["murs7", "À toi", "Tu passes par où ?"],
  ["nice", "Nice", "Juillet 1976"], ["nice3", "Nice", "Ven. 16 juil. · 21:30"], ["nice6", "Nice", "Lundi matin"], ["fort", "Fortaleza, Brésil", "Août 2005"], ["sism", "Étape 3 / 3", "Les capteurs"],
  ["anv", "Anvers, Belgique", "Février 2003"], ["vitre", "Dans la porte", "La vitre"], ["lond", "Hatton Garden, Londres", "Pâques 2015"], ["lond3", "Hatton Garden, Londres", "00:21"], ["lond6", "Hatton Garden, Londres", "Samedi soir"], ["tableau", "Le vrai score", "En vrai"],
  ["note", "La norme", "De 0 à 13"], ["test", "Le test", "On attaque"], ["gel", "Gelsenkirchen", "27 déc. 2025"], ["gel2:dix", "Gelsenkirchen", "10:45"], ["gel2b:quatorze", "Gelsenkirchen", "14:44"], ["gel3:six", "Gelsenkirchen", "06:09"], ["gel4", "Gelsenkirchen", "29 déc. 2025"], ["gel5", "Gelsenkirchen", "Un an après"],
  ["chute", "Ton coffre", "Qui rembourse ?"], ["comment", "À toi", "Coffre ou maison ?"], ["boucle", "Ton coffre", "10:45"],
];

/** Where the door stands, place by place (nowhere else: it is hidden). */
const PORTE_AT = { [SET.HANGAR]: [BOITE.porteAt, 0], [SET.SALLE]: [SALLE.porteAt, SALLE.porteYaw] };

export function buildWorld(stage) {
  const { scene } = stage, lum = createLumiere(stage);
  const porte = buildPorte(), boite = buildBoite(GENS), salle = buildSalle(GENS), usine = buildUsine(GENS), nice = buildNice(GENS), fort = buildFortaleza(GENS), histoire = buildHistoire(GENS), londres = buildLondres(GENS), anvers = buildAnvers(GENS), traces = buildTraces(GENS);
  // place → { group, set }: what is visible there, who updates it, who lights it
  const LIEUX = { [SET.HANGAR]: { group: boite.group, of: boite }, [SET.SALLE]: { group: salle.group, of: salle } };
  for (const of of [usine, nice, fort, histoire, londres, anvers, traces]) for (const s in of.places) LIEUX[s] = { group: of.places[s], of };
  for (const s in LIEUX) { LIEUX[s].group.visible = false; scene.add(LIEUX[s].group); }
  scene.add(porte.group);
  const N = { ...FIRST }; // what every file reads: a plain copy, no allocation in apply
  lum.prepare(Object.keys(LIEUX).flatMap((s) => (+s === SET.SALLE ? Object.values(HABIT).map((h) => LIEUX[s].of.lumiere({ ...FIRST, set: +s, habit: h }, 0)) : [LIEUX[s].of.lumiere({ ...FIRST, set: +s }, 0)])));
  return {
    porte, boite, salle, usine, nice, fort, histoire, londres, anvers, traces, lum,
    /** Every frame (and sixteen times per frame): it depends on S and `time` only. */
    apply(S, time) {
      const px = stage.pixelScale(); for (const k in FIRST) N[k] = S[k] ?? 0;
      for (const s in LIEUX) LIEUX[s].group.visible = +s === N.set;
      const at = PORTE_AT[N.set]; porte.group.visible = !!at;
      if (at) { porte.group.position.set(...at[0]); porte.group.rotation.y = at[1] * DEG; if (N.set === SET.SALLE) { N.couche = 6; N.pOuvre = 0; } porte.update(N, time, px); }
      const { of } = LIEUX[N.set]; of.update(N, time, px);
      lum.set(of.lumiere(N, time), time, N);
    },
  };
}
