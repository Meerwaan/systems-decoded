// DOSSIER 076 — Le mitigeur thermostatique : WHERE EVERYTHING STANDS. No import (the contract the sets and the acts read).
// Centimetres, y UP, true scale (no maquette): a real bathroom and a real bar thermostatic shower mixer.
//
// THE FRAME IS THE 073's (docs/073-decors.md): douche.js imports the 073 bathroom as it is (salle.js, habillage.js, and the
// WC from siphon.js); its numbers below are COPIED from episodes/073-siphon/src/plan.js and must not change — the imported
// files keep their own. Origin on the floor, plumb with the front of the WC pan (x 0, z 0). The back wall's faience at
// z −68; the frosted window in the LEFT wall (−x), its low winter sun crossing the room to land on the shower tray; the
// shower corner at the right (x 110 … 200, z −68 … 22); the washbasin between (x 70); the door in the right wall (x 200).
//
// AZIMUTH (kit/lib/stage.js l. 381: camera = target + d·(sin az·cos el, sin el, cos az·cos el)), checked on the planche:
//   az 0     the camera in the room (+z), facing the back wall: the mixer face on, the window at the left edge
//   az −90   the camera on the window side (−x), looking +x: the WC in front, the shower at the back (sun behind the camera)
//   az +60   the camera at the shower's right (beyond the right wall, which is a plane turned inward: unseen from outside),
//            looking −x −z: the head, the jet and the steam AGAINST THE WINDOW (contre-jour), the glass screen, the WC
//   el < 0   looking up (the contre-plongée of the hook)
// The bar's axis runs along x; « on l'ouvre » pulls the cartridge out along +x (toward the right wall), so a three-quarter
// view of the exploded line is az 20 … 45 (camera front-right), never az 0 (face on: the parts hide each other).

export const DEG = Math.PI / 180;
/** The light's size and the shadows' scale (createStage scale): a room, like the 073. */
export const SIZE = 40;

/* ── THE 073 BATHROOM (copied, read-only) ───────────────────────────────────────────────────────────────────────────── */
export const ROOM = { x0: -90, x1: 200, zBack: -68, zFront: 230, ceiling: 250 };
export const WALL = { face: -68 }; //                     the back wall's faience
export const WINDOW = { centre: [-90, 160, -10], w: 60, h: 80, sill: 120 };
export const SUN = { dir: [0.822, -0.567, -0.041], floorPatch: [140, 4.5, -20] }; // the low sun lands ON THE TRAY
export const TRAY = { x: [110, 200], z: [-68, 22], top: 4 };
export const DRAIN = [155, 4, -23]; //                    the shower's grille (073 siphon.js draws it)
export const WC = { x: 0, rim: 40, cistern: { z: [-68, -50], y: [41, 82], w: 38, button: [0, 82, -59] } };
export const BASIN = { at: [70, 85, -50], w: 55 };
/** The 073's own shower column (bar mixer at x 175, rail, round head at [175, 205, −60]): douche.js HIDES every mesh of
 *  salle.group that lies wholly inside this box — the 076 mixer replaces it. */
export const OLD_COLUMN = { x: [150, 199], y: [96, 218], z: [-69, -40] };

/* ── THE 076 PLACE (douche.js) ──────────────────────────────────────────────────────────────────────────────────────── */
/** THE GLASS SCREEN: a fixed walk-in screen, 8 mm toughened glass, on the tray's left edge, between the WC and the shower
 *  (« derrière la cloison »: the WC is seen THROUGH it, misted). Chrome wall profile at z −68, a stabiliser bar to the
 *  back wall at the top. The entry stays open at z −2 … 22. */
export const SCREEN = { x: 110, z: [-68, -2], y: [4, 200], thick: 0.8, bar: { y: 196, to: [110, 196, -68] } };
/** THE PLUMBING IN THE WALL (seen only with `xwall`, drawn through the faience): copper Ø 1.4 (14 × 16), at z −74 (in the
 *  wall's lining, behind the faience). Both risers come up from the floor at the mixer's eccentrics; the cold one tees at
 *  y 20 and runs left, behind the basin, to the WC's angle valve; a flexible from there to the cistern's fill valve. */
export const PIPES = {
  z: -74, r: 0.8,
  hot: [[127.5, -5], [127.5, 110]], //                  [x, y] in the wall: floor → the hot eccentric
  cold: [[142.5, -5], [142.5, 110]], //                 floor → the cold eccentric
  coldTee: [142.5, 20], //                              the tee on the cold riser
  toWC: [[142.5, 20], [14, 20]], //                     the branch to the WC, behind the basin
  angleValve: [14, 20, -64], //                         the WC's chrome angle valve (robinet d'arrêt), on the faience
  flexible: [[14, 20, -64], [14, 30, -60], [12, 41, -58]], // up to the fill valve's inlet, under the cistern
};
/** INSIDE THE CISTERN (073 cistern volume, seen with `xwall`): the fill valve (robinet flotteur) at the left, its float,
 *  the water (full at y 72, empty at y 46 after a flush), the flush valve in the middle. */
export const CISTERN = { fillValve: [12, 41, -59], float: [10, 70, -59], full: 72, empty: 46, flushValve: [0, 46, -59] };

/* ── THE 076 SYSTEM (mitigeur.js) ───────────────────────────────────────────────────────────────────────────────────── */
/** THE BAR THERMOSTATIC MIXER (mitigeur thermostatique apparent): a chrome bar Ø 5.8 along x, 7 cm off the faience, on
 *  two S-unions (raccords excentrés, 15 cm apart) with their rosettes on the faience. Hot inlet at the LEFT eccentric, cold
 *  at the right (an image choice, never said: docs/faits « À ne pas dire »). The flow handle at the left end, THE
 *  TEMPERATURE HANDLE at the right end (its 38 °C stop button: a red-free chrome button, no figure drawn on it). The mixed
 *  water leaves upward at the bar's middle into the column. */
export const MIXER = {
  centre: [135, 110, -61], len: 40, r: 2.9, //          the bar: x 115 … 155
  hotIn: [127.5, 110, -68], coldIn: [142.5, 110, -68], // the eccentrics' feet on the faience (rosettes Ø 6.5)
  flowHandle: { x: [107, 115], r: 3.3 },
  tempHandle: { x: [155, 165], r: 3.4 }, //             THE handle: knurled grip, a 38 °C stop button on its front
  outlet: [135, 113, -61], //                           the mixed water goes up into the column here
};
/** THE COLUMN AND THE HEAD (« la pomme »): a chrome tube Ø 2.2 straight up from the bar to y 198, a swan arm forward, a
 *  round rain head Ø 25, thin, tilted 8° toward the room. The jet falls from the head onto the tray, a hand's breadth in
 *  front of the drain. */
export const COLUMN = { x: 135, z: -61, r: 1.1, top: 198 };
export const HEAD = { at: [135, 200, -36], r: 12.5, tilt: 8 }; // the head's centre (its nozzle plate faces down)
export const JET = { from: HEAD.at, to: [137, 4, -30], spread: 13 }; // the spray cone: from the plate to the tray

/** THE THERMOSTATIC CARTRIDGE, coaxial in the bar's right end (x 143 … 163): rest positions of the parts' centres along x,
 *  from the inside (the mixing chamber, toward the bar's middle) to the outside (the handle). A reconstruction that keeps
 *  the patents' order (EP0936524, EP1875073): the spool between its two seats, the thermostatic element downstream in the
 *  mixed water, its piston bearing on the spool's side, the return spring. Diameters: body Ø 3.6, spool Ø 3.0 × 2.4 long,
 *  cup Ø 1.6 × 3 long (wax inside), piston Ø 0.5 out of the cup by 0 … 0.4 cm (« quelques millimètres »). */
export const CARTRIDGE = {
  axis: { y: 110, z: -61 }, r: 1.8,
  ressort: 144.5, //    the return spring (Ø 1.4, 8 turns), the innermost: it pushes the spool back toward the hot seat's other side
  coupelle: 147.5, //   THE CUP: brass, closed by a membrane, the wax (charged with copper powder) inside — in the mixed water
  piston: 149.5, //     the piston's tip, out of the cup toward +x, bearing on the spool
  siegeChaud: 151.5, // the hot seat (the spool closes it at spool +1)
  tiroir: 153.5, //     THE SPOOL (tiroir, navette): it slides ± 0.3 cm between its seats
  siegeFroid: 155.5, // the cold seat (the spool closes it at spool −1)
  tete: 158.5, //       the cartridge's head: the brass sleeve's top, the splined spindle, its O-rings
  bague: 161.5, //      the brass ring nut that holds the cartridge in the bar
  manette: 160, //      the temperature handle (x 155 … 165), outermost
  travel: 0.3, //       the spool's half-travel (cm), drawn ×2 when the acts ask (`spool` is the whole travel)
};
/** « on l'ouvre »: the cartridge comes OUT of the bar along +x — the bar's own axis — in cascade from the outside in (handle
 *  first, the cup last). `dx` (cm at explode 1) is mitigeur.js's DX (the line x 156.6 … 172.9, 0.6 cm of air; the handle
 *  and the ring nut leave the frame). The handle unscrews (one turn) as it leaves.
 *  `delay`: the share of the tween a part waits, 0.07 apart (unchanged: the heart's framing at explode 0.45 hangs on the
 *  cup's 0.42). Retouche 13/12: 0.15 s between two parts asks the act's tween to last 2.15 s (0.07 × 2.15 = 0.15 s;
 *  on 1.1 s it is 0.08 s); from « l'ouvre » (18.63 s) it ends at 20.78 s, every part past 98 % at 20.5 s. */
export const EXPLODE = {
  manette: { dx: 45, delay: 0, turn: 1 }, //      sortie franche, out of the frame
  bague: { dx: 34, delay: 0.07 }, //              out of the frame
  tete: { dx: 12.8, delay: 0.14 }, //            → 172.9 (the nearest to the lens)
  siegeFroid: { dx: 13.4, delay: 0.21 },
  tiroir: { dx: 13.4, delay: 0.28 },
  siegeChaud: { dx: 13.1, delay: 0.35 },
  piston: { dx: 14.2, delay: 0.42 }, //           it stays in its cup (the cup's dx)
  coupelle: { dx: 14.2, delay: 0.42 }, //         THE HEART, the last to leave, nearest the bar
  ressort: { dx: 13.6, delay: 0.49 }, //          → 156.6, half out of the bar's end
};
/** The share of `explode` a part has done (0 … 1, eased out): the same cascade in every file. */
export function explodeOf(k, part) {
  const e = EXPLODE[part];
  if (!e) return 0;
  const t = Math.max(0, Math.min(1, (k - e.delay) / (1 - e.delay)));
  return 1 - Math.pow(1 - t, 3);
}

/** The flush cycle (`flush` 0 → 1), the 073's (siphon.js animates the WC with it; douche.js reads the same number for the
 *  cistern's inside): 0.05 the button · 0.12–0.45 the bowl empties · 0.5–0.95 the cistern REFILLS — its fill valve open,
 *  the cold water drawn (« le réservoir boit ton eau froide ») · 1 rest. */
export const FLUSH = { press: 0.05, empty: [0.12, 0.45], refill: [0.5, 0.95] };
/** The cistern's water level for a flush value (y, cm): full at rest, down during the flush, back up during the refill. */
export function cisternLevel(flush) {
  const f = Math.max(0, Math.min(1, flush));
  const down = Math.max(0, Math.min(1, (f - FLUSH.press) / (FLUSH.empty[1] - FLUSH.press)));
  const up = Math.max(0, Math.min(1, (f - FLUSH.refill[0]) / (FLUSH.refill[1] - FLUSH.refill[0])));
  return CISTERN.full - (CISTERN.full - CISTERN.empty) * (down - up * (down > 0.999 ? 1 : 0));
}
/** Is the cistern drinking? 0 … 1 (the fill valve's opening): the acts drive `cold` with it in mind. */
export const drinking = (flush) => (flush > FLUSH.press && flush < FLUSH.refill[1] ? 1 : 0);

/** THE HAND (douche.js): a child's forearm and hand, entering from the right of the shower toward the jet — never the
 *  body. `reach` 1: the palm under the spray at [146, 112, −26]; 0: pulled back to [176, 104, −6]. */
export const HAND = { under: [146, 112, -26], back: [159, 103.5, -32.5] };
