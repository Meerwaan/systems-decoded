// 02 · AUTOPSIE — from « Alors… » (tobench 17,94) to the cut of act 3 (tozero 44,94). docs/062-actes.md › acte2.js.
//
// The bench: the phone whole on its light, « 112 » on its screen; it comes apart ON « on » and the camera pulls back
// to the row — TIGHT (062-actes-maj: the explode is small at 270 px). « Derrière l'écran, deux récepteurs » closes on
// the board, both receivers wake; « les satellites » the stroke climbs and the camera climbs with it to the two
// satellites; « les bornes » the rings run out to the three boxes; « Et au bout… » back down on the board, the two
// strokes run into the processor; « un message » it is born there and slides to the antenna, then leaves upward —
// the camera follows it, and the cut to the map from above raccords on the message flying out of the ditch.
// The principle on the map: the antenna's vague disc swallows everything (« sa zone »), the phone is a sharp green
// dot (« où il est »); 14 then 6 as giant figures over the map, and on « mètres » the disc collapses to its circle.
// The rest: back on the bench, the phone closed and gone glass (« pas une application »), the glow breathing in the
// board (« dans le système »), the two twins (« Android comme iPhone »), then the screen: the keypad waits, and
// « Ceux que tu viens de taper » types 1, 1, 2. Act 3 cuts from there.
import * as THREE from "three";
import { setAct } from "@kit/overlay.js";
import { benchCut, keyFigure } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED, BENCH, SIZE } from "./world.js";

/* ── on the bench (the phone stands at HOME = [0, 8, 0]; the board stays there when exploded, the row rises +x +y +z) ── */
// the row, closer than VIEW.exploded: the board and its neighbours fill the frame
const ROW = { ...VIEW.exploded, tx: 2.4, ty: 9.6, tz: 1.2, d: 92, az: -45, el: 14, shift: 40 };
// the board: the two receivers, the processor between them
const BOARD = { ...VIEW.receivers, d: 44, shift: 0 }; // retouche 01/12: at d 34 it filled the frame, up under the header
// the stroke up to the satellites, the rings out to the boxes: the row and its props
// (the satellites stand 50 cm above the phone: the camera leaves the board and rises with the stroke to them)
const SKY = { ...VIEW.benchSky, tx: 1, ty: 56, tz: -30, d: 130, az: -38, el: 2, fov: 32, shift: 0 };
const SKY0 = { ...SKY, d: 150, az: -42 }; // retouche 01/12: a cut lands here (the climb from the board was jerky, qa 23,1)
// low over the floor: the rings out to the three boxes, the row in the middle (the satellites' stroke has retracted)
const FLOOR = { ...VIEW.benchSky, tx: 0, ty: 6, tz: -14, d: 132, az: -30, el: 18, fov: 40, shift: -40 }; // retouche 01/12: d 170 → the row at 15 %
// back on the board, centred on the processor, then up to the antenna along the top edge
const CPU = { ...VIEW.receivers, tx: 0, ty: 9.2, d: 32, az: -46, el: 22 };
const ANT = { ...CPU, ty: 14.5, d: 40, el: 30 };
const CPU0 = { ...CPU, d: 42, az: -52 }; // retouche 01/12: a cut lands here (FLOOR → CPU ×5 in 1,3 s, qa 25,8)
// the rest: the phone closed, then the twins, then the screen
const TWINS0 = { ...VIEW.twins, d: 70, tx: 0, ty: 8, az: -34, shift: 60 };
const TWINS1 = { ...VIEW.twins, az: -26, d: 112, side: -30 };
const SCREEN = { ...VIEW.screen, ty: 9, d: 50, shift: 0 }; // the whole screen: the typed number and the keypad

/* ── the map from above (the ditch at the origin; the antenna's zone is centred on the antenna) ── */
const TOP0 = { ...VIEW.top, tx: 15000, tz: -14000, d: 280000 }; // retouche 01/12: at d 520 000 a grey map, no subject
const TOP1 = { ...VIEW.top, tx: 12000, tz: -12000, d: 430000, az: -32, shift: -200 };
const TOP2 = { ...TOP1, tx: 4000, tz: -4000, d: 260000, az: -40, shift: -120 };
const TOP3 = { ...TOP2, tx: 0, tz: 0, d: 170000, az: -44 };

// the light on the bench: what it stands around, and how wide
const L_WHOLE = { fx: 0, fy: 8, fz: 0, fs: SIZE };
const L_ROW = { fx: 1.6, fy: 9.6, fz: 1.6, fs: 22 };
const L_SKY = { fx: 0, fy: 14, fz: -8, fs: 40 };

export default function acte2({ D, world }) {
  const { tl, st, shot, cut, now, chip, punch } = D;
  const A = world.phone.A;
  const t = D.times({
    tobench: "tobench", explode: "explode",
    behind: "eclate", recepteurs: "recepteurs", satellites: "satellites", bornes: "bornes", bout: "bout",
    message: "message", ecrit: "ecrit", totop: "totop",
    zone: "zone", ouIl: "ouIl", lituanie: "lituanie", k14: "k14", k6: "k6", metres: "metres",
    torepos: "torepos", application: "application", systeme: "systeme", android: "android", iphone: "iphone",
    dort: "dort", chiffres: "chiffres", taper: "taper", tozero: "tozero",
  });
  setAct(tl, 2, t.tobench);
  for (const id of ["chip-satellites", "chip-wifi", "chip-processeur", "chip-message", "chip-zone", "chip-telephone", "chip-systeme", "chip-android", "chip-iphone"]) {
    tl.set(document.getElementById(id), { opacity: 0 }, 0);
  }

  /* ───────────── « Alors… on l'ouvre. » — the phone whole on its light, it comes apart ON « on » ───────────── */
  const pose = benchCut(D, { at: t.tobench, set: SET.BENCH, view: { ...VIEW.bench, ty: 8, d: 60, shift: -20 }, origin: [0, 0, 0], state: { ...BENCHED, ...L_WHOLE, search: 19, pos: 1 } });
  shot(t.tobench + 0.02, t.explode - t.tobench - 0.02, { ...pose, d: pose.d * 0.95, az: pose.az - 3 }, "sine.inOut", pose.d);
  st(t.explode, 0.9, { explode: 1 }, "power2.out");
  shot(t.explode, 1.3, ROW, "sine.inOut", pose.d * 0.95);
  st(t.explode, 1.3, L_ROW, "sine.inOut");

  /* ───────────── « Derrière l'écran, deux récepteurs : » — the board; both receivers wake ───────────── */
  shot(t.explode + 1.3, t.recepteurs - t.explode - 1.3, BOARD, "sine.inOut", ROW.d);
  st(t.recepteurs - 0.1, 0.35, { gnss: 0.3, wifi: 0.3 }, "sine.out");

  /* ───────────── « l'un écoute les satellites, » — the stroke climbs, the camera climbs with it ───────────── */
  st(t.satellites - 0.1, 0.8, { gnss: 1 }, "sine.inOut");
  cut(t.satellites - 0.1, null, SKY0);
  shot(t.satellites - 0.1, t.bornes - t.satellites + 0.1, SKY, "sine.out");
  st(t.satellites + 0.25, 1.0, L_SKY, "sine.inOut");

  /* ───────────── « l'autre les bornes Wi-Fi autour. » — the rings run out to the three boxes ───────────── */
  st(t.bornes - 0.1, 0.8, { wifi: 1 }, "sine.inOut");
  st(t.bornes - 0.2, 0.6, { gnss: 0.12 }, "sine.inOut"); // « l'un… l'autre »: its stroke draws back (it would cross the header)
  chip("chip-satellites", A.gnss, -40, -150, t.satellites, t.bornes - 0.15); // (held until the next label comes)
  chip("chip-wifi", null, 96, 470, t.bornes, t.bout - 0.45);
  shot(t.bornes, t.bout - 0.35 - t.bornes, FLOOR, "sine.inOut", SKY.d);

  /* ───────────── « Et au bout… » — back on the board: the two strokes run into the processor ───────────── */
  cut(t.bout - 0.35, null, CPU0);
  shot(t.bout - 0.35, t.message - t.bout + 0.2, CPU, "sine.out");
  st(t.bout - 0.35, 0.5, L_ROW, "sine.inOut");
  st(t.bout - 0.15, 0.75, { fuse: 1 }, "sine.inOut");
  chip("chip-processeur", A.cpu, 0, 150, t.bout, t.message - 0.1);

  /* ───────────── « un message que tu n'as pas écrit. » — born in the processor, to the antenna, gone up ───────────── */
  now(t.message - 0.12, { packet: 0.2 });
  st(t.message - 0.1, 0.7, { packet: 0.6 }, "sine.inOut");
  punch(t.message, 0.06);
  chip("chip-message", A.packet ?? A.cpu, 0, 140, t.message, t.ecrit + 0.2);
  st(t.ecrit, t.totop - t.ecrit - 0.02, { packet: 1 }, "sine.in");
  shot(t.message + 0.3, t.totop - t.message - 0.3, ANT, "sine.inOut", CPU.d);

  /* ───────────── « Pourquoi ça marche ? » — cut: the map from above, the message flying out of the ditch ───────────── */
  cut(t.totop, SET.SCENE, TOP0, { ...STAGED, high: 1, shell: 0, you: 0, beams: 0, mist: 0, send: 0.05, search: 19, pos: 1 });
  st(t.totop + 0.02, t.zone - 1.4 - t.totop, { send: 1 }, "sine.inOut");
  shot(t.totop + 0.02, t.zone + 0.5 - t.totop, TOP1, "sine.inOut", TOP0.d);

  /* ───────────── « L'antenne sait juste que tu es dans sa zone. » — the disc swallows everything ───────────── */
  st(t.zone - 1.4, 1.5, { zone: 1 }, "sine.inOut");
  chip("chip-zone", null, 96, 470, t.zone - 0.05, t.ouIl - 0.9);

  /* ───────────── « Ton téléphone, lui, sait où il est. » — the green dot, sharp ───────────── */
  shot(t.zone + 0.5, t.lituanie - t.zone - 0.5, TOP2, "sine.inOut", TOP1.d);
  st(t.ouIl - 0.25, 0.3, { dot: 1 }, "sine.out");
  // retouche 01/12: the dot is a grain (≈ 5 px, campagne.js caps it): the label stands on it, not in the top zone
  chip("chip-telephone", new THREE.Vector3(0, 30, 0), 0, -90, t.ouIl - 0.2, t.lituanie - 0.25);

  /* ───────────── « En Lituanie : l'antenne, à quatorze kilomètres près. Le téléphone, à six mètres. » ───────────── */
  keyFigure(tl, { at: t.k14 - 0.12, hideAt: t.k14 + 1.48, value: 14, count: 0.5, unit: "kilomètres", kicker: "Lituanie · l'antenne", tone: "signal" });
  keyFigure(tl, { at: t.k6 - 0.05, hideAt: t.torepos - 0.05, value: 6, count: 0, unit: "mètres", kicker: "Le téléphone", tone: "veille" });
  shot(t.lituanie, t.metres - t.lituanie, { ...TOP2, d: TOP2.d * 0.9, az: TOP2.az - 6 }, "sine.inOut", TOP2.d);
  st(t.metres, 0.5, { shrink: 1 }, "sine.inOut");
  shot(t.metres, t.torepos - t.metres, TOP3, "sine.in", TOP2.d * 0.9);
  punch(t.metres, 0.06, { hold: 0.1, down: 0.3 });

  /* ───────────── « Ce n'est pas une application : » — the phone closed, glass: no icon anywhere ───────────── */
  cut(t.torepos, SET.BENCH, TWINS0, { ...BENCHED, ...L_WHOLE, explode: 0, screen: 0, calling: 0, dial: 0, taps: 0, xray: 1, search: 19, pos: 1 });
  shot(t.torepos + 0.02, t.android - t.torepos - 0.2, { ...TWINS0, d: 62, az: -40, el: 10 }, "sine.inOut", TWINS0.d);

  /* ───────────── « c'est dans le système, » — the glow breathes in the board ───────────── */
  st(t.systeme - 0.15, 0.5, { sleep: 1 }, "sine.out");
  chip("chip-systeme", null, 96, 470, t.systeme, t.android - 0.15);

  /* ───────────── « Android comme iPhone. » — the two twins, the same glow ───────────── */
  shot(t.android - 0.2, t.dort - t.android + 0.1, TWINS1, "sine.inOut", 62);
  st(t.android - 0.15, 0.4, { twins: 1, ...L_SKY, fy: 8, fz: -2, fs: 26 }, "sine.out");
  chip("chip-android", new THREE.Vector3(BENCH.twins[0][0], BENCH.twins[0][1] + 10, BENCH.twins[0][2]), 0, -40, t.android, t.dort - 0.1);
  chip("chip-iphone", new THREE.Vector3(BENCH.twins[1][0], BENCH.twins[1][1] + 10, BENCH.twins[1][2]), 0, -40, t.iphone, t.dort - 0.1);

  /* ───────────── « Il dort, et attend trois chiffres. » — the keypad waits ───────────── */
  st(t.dort - 0.1, 0.5, { twins: 0, ...L_WHOLE }, "sine.inOut");
  st(t.dort, 0.6, { xray: 0, sleep: 0, screen: 0.4, dial: 1 }, "sine.inOut"); // (the screen only lights once the board stops breathing)
  shot(t.dort - 0.1, t.chiffres + 0.4 - t.dort, SCREEN, "sine.inOut", TWINS1.d);

  /* ───────────── « Ceux que tu viens de taper. » — 1, 1, 2, and the screen lights ───────────── */
  const typing = t.taper - 0.48;
  now(typing, { taps: 1 });
  now(typing + 0.24, { taps: 2 });
  now(t.taper, { taps: 3 });
  st(t.taper, 0.35, { screen: 1 }, "sine.out");
  shot(t.chiffres + 0.4, t.tozero - t.chiffres - 0.42, { ...SCREEN, d: SCREEN.d * 0.92, az: SCREEN.az - 4 }, "sine.inOut", SCREEN.d);
}
