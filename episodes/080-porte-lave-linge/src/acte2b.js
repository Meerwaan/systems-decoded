// 02 · AUTOPSIE — principe, repos, seuil (`principe` → `tozero`). The law on the part itself: two metals, one stretches more,
// the blade curves; cold, it straightens. Then the current that keeps it hot, the two rivals in one frame, and the threshold:
// no panel, the drum turns, the camera already on its way to the door.
import { followCall, keyFigure } from "@kit/blocks.js";
import { VIEW, SET, BENCHED, STAGED, SECTION, LOCK, L, SHOW } from "./world.js";

export default function acte2b({ D }) {
  const { tl, st, cut, path, chip, punch } = D;
  const t = D.times({
    principe: "principe", metaux: "principe:métaux", chaud: "principe:chaud", allonge: "principe:s'allonge", lame: "principe:lame", courbe: "principe:courbe",
    froid: "principe:refroidie", redresse: "principe:redresse", minutes: "principe:environ", repos: "repos", garde: "repos:garde", chaude: "repos:chaude", fin: "repos:fin",
    tambour: "repos:tambour", quelle: "repos:qu'elle", refroidisse: "repos:refroidisse", seuil: "seuil", gagne: "seuil:gagne", suis: "suis", tozero: "tozero",
  });
  const at = t.principe - 0.16;
  const rivals = t.fin - 0.32; // in the breath after « chaude »
  const seuil = t.seuil - 0.12;
  const wait = t.minutes - 0.12, back = t.repos - 0.14; // « environ deux minutes »: your child, two minutes against that door

  // "Deux métaux collés" — straight, cold. "l'un s'allonge plus" — its head: one layer passes the other. "se courbe".
  cut(at, SET.SCENE, VIEW.blade, { ...BENCHED, place: 0.6, solo: 1, layers: 1, power: 0, heat: 0, bend: 0 });
  chip("chip-metaux", null, 96, 470, t.metaux - 0.04, t.chaud - 0.1);
  st(t.chaud - 0.05, 0.75, { heat: 1 }, "sine.inOut");
  st(t.allonge - 0.05, 0.65, { bend: 0.45 }, "sine.inOut");
  st(t.lame, 0.8, { bend: 1 }, "power2.inOut");
  punch(t.courbe, 0.06, { hold: 0.12, down: 0.4 });
  // "Refroidie, elle se redresse. Environ deux minutes."
  st(t.froid, 0.75, { heat: 0.08 }, "sine.inOut");
  st(t.redresse - 0.3, wait - t.redresse + 0.26, { bend: 0.06 }, "sine.inOut");
  keyFigure(tl, { at: wait + 0.1, hideAt: back - 0.02, value: 2, count: 0, prefix: "≈ ", unit: "minutes", kicker: "Pour refroidir", tone: "veille" });

  // the blade lies across the frame (roll): three times larger than upright, its two metals told apart on a phone
  const LAID = { roll: 42, shift: 108, side: 0, dof: 8 };
  path([
    [at, { ...VIEW.blade, ...LAID, ...L(SHOW, 0.3, -0.4, 0), d: 27, az: -44, el: 16 }],
    [t.chaud, { d: 22, az: -50, el: 14 }],
    [t.allonge + 0.35, { ...L(SHOW, 0.3, 1.7, 0.2), d: 13, az: -52, el: 16, shift: 104 }],
    [t.courbe, { ...L(SHOW, 0.3, -0.4, 0.2), d: 21, az: -54, el: 12, shift: 106 }],
    [wait, { d: 24, az: -60, el: 9 }],
  ]);

  // "Environ deux minutes." — the stake comes back in the middle of the lesson: he has been pulling all along
  cut(wait, SET.SCENE, VIEW.scene, { ...STAGED, motor: 1, spin: 1, power: 1, heat: 1, bend: 1, slide: 0, door: 0, tremble: 1, grip: 1, pull: 0.45 });
  st(wait + 0.05, 0.3, { pull: 1 }, "power3.out");
  st(wait + 0.6, 0.4, { pull: 0.6 }, "sine.inOut");
  path([
    [wait, { ...VIEW.scene, tx: 16, ty: 41, tz: 48, d: 226, az: -29, el: -3, fov: 41, shift: -290, side: 20 }],
    [back, { d: 200, az: -38, el: -1 }],
  ]);

  // "Le courant la garde chaude." — the current in the resistance, against the foot of the blade
  cut(back, SET.SCENE, VIEW.profile, { ...BENCHED, section: 1, place: 0.6, power: 0.35, heat: 0.7, bend: 1 });
  st(t.repos + 0.05, 0.3, { power: 1 }, "power2.out");
  st(t.repos + 0.15, 0.7, { heat: 1 }, "sine.inOut");
  path([
    [back, { ...VIEW.profile, ...L(SHOW, 0.1, -1.4, 0.3), d: 24.5, az: -62, el: 8, shift: 122 }],
    [rivals, { ...L(SHOW, 0.1, -0.7, 0.3), d: 22, az: -52, el: 12 }],
  ]);

  // "À la fin, ton tambour doit s'arrêter avant qu'elle refroidisse." — the two rivals: the picture does not say who wins
  // (in the machine: the drum at full speed, the hot blade in front of it — one move, from the two of them to the blade)
  const HOTRUN = { motor: 1, spin: 1, power: 1, heat: 1, bend: 1, slide: 0, door: 0 };
  cut(rivals, SET.SCENE, VIEW.climax, { ...SECTION, ...HOTRUN, lamp: 1, place: 0.6, tremble: 0.7, grip: 1, pull: 0 });
  path([
    [rivals, { ...VIEW.climax, ...L(LOCK.home, -3.6, 0.4, 0), d: 41, az: 53, el: 5, fov: 42, shift: 115, dof: 4 }],
    [t.quelle - 0.4, { ...L(LOCK.home, -2.6, 0.2, 0.2), d: 33, az: 56, el: 7 }],
    [t.refroidisse + 0.1, { ...L(LOCK.home, 0, -0.4, 0.6), d: 22, az: 58, el: 9, fov: 39, shift: 120, dof: 8 }],
    [seuil, { d: 23.5, az: 53, el: 8 }],
    [t.gagne + 0.1, { tx: 21, ty: 46, tz: 29, d: 42, az: 36, el: 8, fov: 40, shift: 110, dof: 6 }],
    [t.suis + 0.12, { tx: 14, ty: 46, tz: 31.5, d: 62, az: 16, el: 6.5, dof: 3, side: -150 }], // the dark ring and handle stand behind the chevrons
    [t.tozero, { tx: 9, ty: 46, tz: 34, side: -30, d: 92, az: -8, el: 4, shift: 60, dof: 0 }],
  ]);
  punch(t.refroidisse, 0.05, { hold: 0.1, down: 0.4 });
  chip("chip-tambour", null, 400, 470, t.tambour, t.quelle - 0.3);
  chip("chip-lame", null, 655, 470, t.quelle, seuil - 0.13);

  // THE THRESHOLD: "Si tu veux voir qui gagne… abonne-toi, on y arrive." — back in the machine: the hot blade and the drum
  // side by side (no cut: the same move goes on), then the camera swings out to the door, faster and faster (the room stays in the half-light: the green chevrons must read on the white steel).
  st(seuil, 0.8, { place: 0.32, lamp: 0.5 }, "sine.inOut");
  st(t.gagne, t.tozero - t.gagne, { place: 0.42, lamp: 1, fx: 5, fy: 45, fz: 45, fs: 95 }, "sine.inOut");
  st(t.gagne + 0.1, 0.55, { pane: 0 }, "sine.inOut"); // the painted steel is back before the chevrons
  followCall(tl, { from: t.suis, to: t.tozero - 0.1 });
}
