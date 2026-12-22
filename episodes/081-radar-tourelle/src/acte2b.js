// 02 · AUTOPSIE — principe, repos, seuil (`principe` - 0.18 → `tozero`). The law on the car's own nose: a wave comes in, its
// fronts far apart; the echo leaves, and the faster the car goes the closer its fronts. Then what the turret makes of it:
// one ribbon per car, up to a line nobody sees. The threshold: no panel, no label, the same move goes on, toward the turret's
// dark window (nothing has flashed), between the two cars and down to the line, faster and faster.
import { followCall, keyFigure } from "@kit/blocks.js";
import { reaim } from "@kit/direct.js";
import { VIEW, SET, STAGED, MAST, HEAD, aim } from "./world.js";

const accel = (x) => 0.35 * x + 0.65 * x * x; //  already rolling, and faster and faster

export default function acte2b({ D }) {
  const { tl, st, cut, path, chip, punch } = D;
  const t = D.times({
    principe: "principe", files: "principe:files", ton: "principe:ton", aigu: "principe:aigu", sirene: "principe:sirène", approche: "principe:approche",
    radar: "principe:radar", n90: "principe:90", environ: "principe:environ", n4000: "principe:4", seconde: "principe:seconde",
    repos: "repos", chaque: "repos:chaque", trace: "repos:trace", ligne: "repos:ligne", invisible: "repos:invisible",
    seuil: "seuil", flash: "seuil:flash", suis: "suis", tozero: "tozero",
  });
  const c1 = t.principe - 0.18, c2 = t.radar - 0.2, c3 = t.repos - 0.13;

  // "Plus tu files" — the wave alone arrives, wide. "plus ton écho revient aigu" — the echo leaves the nose, its fronts close up
  // while the car gathers speed. "comme une sirène qui approche" — the camera is now in the echo's way: it runs at us.
  cut(c1, SET.ROAD, VIEW.profile, { ...STAGED, follow: 1, pal: 0, you: 230, him: 226, wave: 1 });
  st(c1, c2 - c1, { you: 141 }, accel);
  st(t.ton - 0.2, 0.4, { echoYou: 1 }, "power1.out");
  st(t.ton - 0.1, t.approche - t.ton, { tight: 1 }, "none");
  chip("chip-onde", null, 96, 452, c1 + 0.14, t.ton - 0.24);
  chip("chip-echo", null, 96, 452, t.ton, t.approche - 0.1);
  punch(t.aigu, 0.05, { hold: 0.12, down: 0.4 });
  path([
    [c1, aim([-185, 70, -250], [-520, 150, -1120], { fov: 44, shift: 10 })],
    [t.ton, aim([-195, 66, -310], [-440, 165, -1180], { fov: 46, shift: 20 })],
    [t.sirene, aim([-185, 76, -330], [-330, 140, -1220], { fov: 46, shift: 10 })],
    [c2, aim([-175, 84, -330], [-215, 118, -1120], { fov: 48, shift: 0 })],
  ]);

  // "Radar courant, à 90 : environ 4 000 vibrations de plus par seconde." — from the side, low: what comes in, wide, above; what
  // goes back, close, below. The figure climbs as the fronts close up.
  cut(c2, SET.ROAD, VIEW.profile, { ...STAGED, follow: 1, pal: 0, you: 141, him: 137, wave: 1, echoYou: 1, tight: 0.1 });
  st(c2, c3 - c2, { you: 28 }, "none"); // 25 m/s: ninety
  st(t.n90 + 0.1, t.n4000 + 0.4 - t.n90, { tight: 1 }, "none");
  keyFigure(tl, { at: t.n90 + 0.3, hideAt: t.environ - 0.1, value: 90, count: 0.5, unit: "kilomètres-heure", kicker: "exemple : radar à 24 GHz", tone: "ink" });
  keyFigure(tl, { at: t.n4000, hideAt: t.seconde + 0.2, value: 4000, count: 0.5, prefix: "+", unit: "vibrations par seconde", kicker: "exemple : radar à 24 GHz", tone: "veille" });
  // (the camera stays under y 190 and short of x -1300: there the central rail steps out of its way)
  path([
    [c2, aim([-175, 100, -250], [-1130, 112, -770], { fov: 53, shift: -125, side: 130 })],
    [t.n4000 - 0.2, aim([-175, 100, -265], [-1195, 142, -500], { fov: 53, shift: -125, side: 170 })],
    [c3, aim([-175, 96, -240], [-1090, 180, -215], { fov: 53, shift: -125, side: 210 })],
  ]);

  // "Il suit chaque voiture à la trace" — from behind, between the lanes: a frame and a ribbon each, running back to us. "jusqu'à
  // une ligne invisible" — it draws itself across the road, ahead of them.
  // THE THRESHOLD, the same move: "Et ce flash que personne n'a vu…" the turret ahead, its window dark; "abonne-toi, et regarde"
  // the camera shoots over the two cars and the line, and onto the turret (acte3 cuts to the other side).
  const over = (cam, to, extra) => reaim(aim(to, cam, extra), 1500); // the aim kept at one distance: the path never throws it across the set
  // round the turret's head, on the road's own ground (the shot rides with your car: its travel is taken off)
  const at = (time, d, az, el, extra) => ({ ...VIEW.head, dof: 0, tx: MAST[0], ty: HEAD.cy, tz: MAST[2] - 100 * (46 - (44.6 * (time - c3)) / (t.tozero - c3)), d, az, el, ...extra });
  cut(c3, SET.ROAD, VIEW.plunge, { ...STAGED, turn: 1, follow: 1, you: 46, him: 46, traceYou: 0.02, traceHim: 0.02, fz: 100 });
  st(c3, t.tozero - c3, { you: 1.4, him: 1.4 }, "none");
  st(c3 + 0.08, 0.9, { traceYou: 1, traceHim: 1 }, "power1.in");
  st(t.chaque - 0.1, 0.15, { frameYou: 1, frameHim: 1 }, "none");
  st(t.chaque + 0.05, 0.3, { lock: 1 }, "power3.out");
  st(t.ligne - 0.25, 0.25, { frameYou: 0, frameHim: 0 }, "none"); // the line comes alone
  st(t.invisible - 0.5, 0.45, { line: 1 }, "power1.inOut");
  chip("chip-ligne", null, 96, 452, t.invisible - 0.21, t.seuil - 0.2);
  path([
    [c3, aim([0, 60, 150], [40, 640, 2150], { fov: 40, shift: 0 })],
    [t.trace, aim([5, 60, 100], [-190, 490, 2000], { fov: 40, shift: 10 })],
    [t.invisible, aim([20, 80, 0], [-70, 370, 1800], { fov: 40, shift: 10 })],
    [t.flash + 0.1, over([0, 330, 1180], [170, 150, -1500], { fov: 36, shift: 40 })],
    // …up to its head, which has turned to us; then round it as it turns to the road: over its shoulder, both cars, coming
    [t.suis - 0.72, at(t.suis - 0.72, 1900, -25, 1, { fov: 38, shift: 70 })],
    [t.suis - 0.35, at(t.suis - 0.35, 780, -62, -1, { fov: 38, shift: 130, side: 10 })],
    [t.suis, at(t.suis, 555, -98, -2, { fov: 36, shift: 160, side: 20 })],
    [t.suis + 0.3, at(t.suis + 0.3, 550, -132, -2, { fov: 35, shift: 165, side: 30 })],
    [t.suis + 0.55, at(t.suis + 0.55, 550, -159, -2, { fov: 34.5, shift: 170, side: 45 })],
    [t.suis + 0.78, at(t.suis + 0.78, 550, -179, -1.5, { fov: 34, shift: 170, side: 60 })],
    [t.tozero, at(t.tozero, 530, -190, -1, { fov: 29, shift: 140, side: 60 })],
  ]);
  st(t.seuil - 0.2, 0.9, { dark: -0.5 }, "sine.inOut");
  st(t.suis - 0.85, 0.6, { dark: 0.05 }, "sine.inOut"); // the sun on the case never flares: nothing here may pass for a flash
  st(t.suis - 0.2, 0.5, { dark: -0.6 }, "sine.inOut");
  st(t.suis - 0.6, 0.65, { gold: 1 }, "sine.inOut");
  st(t.suis - 0.15, 0.95, { turn: 0 }, "sine.inOut");
  // the evening opens: the turret and the road are read at a glance
  followCall(tl, { from: t.suis, to: t.tozero - 0.1 });
}
