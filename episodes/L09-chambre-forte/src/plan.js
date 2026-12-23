// DOSSIER L09 — La chambre forte : the numbers every file reads, in centimetres. NO import: the sets are built at the same time against it.
// Conventions — y up, 0 the floor (dioramas: 0 the STREET, below it negative). Camera: az 0 stands on +z and looks at −z ; az −90 stands on −x ;
// az 90 on +x ; az 180 on −z ; el > 0 looks down. So what faces +z is seen at az 0. Every place has its own origin: only one is visible at a time.
export const DEG = Math.PI / 180;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const mix = (a, b, k) => a + (b - a) * k;
/** 0 before a, 1 after b, smooth between. */
export const ss = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

/** The places. One is visible at a time (a cut changes it). */
export const SET = { SALLE: 1, HANGAR: 2, ATELIER: 3, BETON: 4, NICE: 5, JUGE: 6, FORT: 7, NORTH: 8, BARR: 9, CHUBB: 10, COFFRES: 11, LONDRES: 12, ANVERS: 13, TERRAIN: 14, CAMION: 15, PARKING: 16, TABLE: 17 };
/** How the one vault room is dressed (salle.js). */
export const HABIT = { NICE: 1, ANVERS: 2, LONDRES: 3, GELSEN: 4 };

/* ═════════ THE HERO ═════════ */
export const PETROLE = 0x2e6072; // the door's enamel: nothing else in the film is that blue

/** THE DOOR, in its own frame: x 0 the middle of the leaf, y 0 its bottom, z 0 the plane of its OUTER face; the leaf goes back to z −t. Hinges on +x, it opens toward +z. */
export const PORTE = {
  w: 156, h: 216, t: 50, //            the outer face, the thickness
  levre: 10, marche: { n: 4, inset: 4, prof: 10 }, // a lip 10 thick, then four steps: each 4 narrower a side, 10 deep → the inner face is 124 × 184, 16 above the bottom
  gondX: 80, gondZ: 4, //              the axis it turns on
  cadran: [-20, 122], volant: [24, 106], // on the outer face: the dial (r 9), the wheel (r 18)
  // the layers, front → back (z of their two faces): what the test goes through, what the exploded view parts
  couches: { tole: [0, -6], coeur: [-6, -30], vitre: [-31.4, -32.4], meca: [-33, -46], capot: [-46, -50] },
  // ten bolts, r 4.2, thrown 12 cm: 4 on the opening side (−x), 3 on top, 3 at the bottom — [side, along]. The hinge side has the fixed bar, full height.
  penes: [["g", 46], ["g", 86], ["g", 130], ["g", 170], ["h", -40], ["h", 0], ["h", 40], ["b", -40], ["b", 0], ["b", 40]],
  peneR: 4.2, course: 12, peneZ: -40,
  serrure: [-20, 122, -38], disques: 3, disqueR: 7.5, // three wheels on the dial's spindle, one notch each; the fence (barre) falls from above
  horloge: [16, 158, -43], //          the time lock, behind the glass and the steel: three movements side by side (r 5), one bolt under them
  verrous: [[-46, 66, -39], [-46, 150, -39], [44, 60, -39]], // the spring bolts the glass holds back
  attaque: [-8, 84], //                where the test bites (outer face): under the dial, never on a part that is named (nobody learns anything from it)
};
/** What each part travels along the door's z at `pEclate` 1 (cm). */
export const ECLATE = { garniture: 190, tole: 120, coeur: 55, vitre: 0, meca: -62, capot: -135 };

/** THE BOX (hangar): the same small vault from beginning to end. Outside x ±238, z ±198, y 0 → 296; panels 28 thick (the thickest of the maker's catalogue). */
export const BOITE = { w: 420, d: 340, h: 240, ep: 28, X: 238, Z: 198, H: 296, sol: 28,
  porteAt: [60, 28, 204], //  where the door's frame of reference stands: the outer face 6 cm proud of the front wall (+z)
  trou: [-128, 128, 198, 40], // the hole beside the door (bTrou): x, y, z, radius — the thumbnail, « juste à côté »
  coup: [-128, 128, 198], //  where a blow lands on the wall (onde): same place, on the outer face
  sismique: [-196, 176, 168], // the small box on the INNER face of the front wall
  infra: [196, 252, -150], //  high in the far right corner, looking at the door
  aimant: [-26, 206, 170], //  top of the door's frame, inside, opening side
  filDe: [-196, 252, 160], filVers: [-900, 330, -260], // the wire: up from the sensor, through the roof's corner, out of the building
};

/** THE VAULT ROOM, seen from inside: x ±420, z ±640, y 0 → 250. Boxes on both long walls and on the +z wall. */
export const SALLE = { X: 420, Z: 640, H: 250, mur: 84, col: 30, // a column of small doors every 30 cm
  porteAt: [165, 0, -684], porteYaw: 180, //  the big door in the −z wall, seen from behind (closed, intact)
  trou: [-165, 104, -640, 42], //             the hole in the SAME wall, beside it (x, y, z of the inner face, radius)
  archives: { x: [-420, 20], z: [-1820, -724] }, // the room behind that wall; a partition hides the door from there
  ton: { x: -420, y: 147, z: -145, w: 30, h: 19, prof: 48 }, // YOUR box: middle of its little door, on the −x wall; it opens toward +x, hinge on its −z side
};

/* ═════════ THE CASES: slices of ground cut clean at z = 0 (seen from +z), street at y 0 ═════════ */
export const NICE = { x: [-1300, 1000], z: [-700, 0], bas: -760, facade: -430,
  egout: { x: -1000, y: -430, r: 150 }, tunnel: { x: [-850, -50], y: -425, w: 90 }, //  eight metres, true
  mur: [-50, 130], salle: { x: [130, 760], y: [-520, -270], z: [-560, -40] } }; //        1.80 m of wall, true
export const FORT = { x: [-1900, 2000], z: [-800, 0], bas: -640,
  maison: { x: [-1700, -1100], z: [-640, -160], h: 320 }, banque: { x: [900, 1900], z: [-700, -120], h: 900 },
  tunnel: { x: [-1400, 1250], y: -440, w: 75 }, //  a model: the tunnel's LENGTH is shortened (80 m in truth), its width is true. No scale on the picture; `sources` says so
  salle: { x: [1000, 1500], y: [-300, -60], z: [-600, -60] } };
export const LONDRES = { x: [-900, 900], z: [-900, 0], bas: -420, facade: -420, // street at night, the building behind it; the basement under the pavement
  sousSol: { x: [-420, 620], y: [-340, -70], z: [-400, -40] }, mur: [60, 110], trou: [85, -205, -210, 34] }; // the concrete wall across the basement, the hole already made, the boxes behind it (x > 110)
export const ANVERS = { x: [-620, 620], z: [-700, 0], bas: -760, etages: [-340, -680], salle: { x: [-160, 520], y: [-660, -400], z: [-600, -60] }, bureau: { x: [-420, -60], y: [340, 620], z: [-500, -60] } };
