// 01 · MENACE — from the first frame to the cut before « Alors… » (0 → tobench). The hook A · B · C, the scene.
//
// THE HOOK. The first frame (POSE0 / FIRST, candidate d « tyre ») is at the foot of your front right tyre, the red head
// high on the right. It is already moving BY ITS SUBJECT: the car rolls (the tyre turns, the asphalt and the lit
// rectangle slide under it) and the camera rides with it. On « vert » the head switches (`go`, a tenth of a second,
// never a fade) and the lens punches in; then the car pulls away toward the line and the camera rides along: the stop line slides under the tyre on « chance », at the green.
// THE PROMISE, four cuts, one picture per sentence:
//   under     « Un fil de cuivre… a senti ta voiture »: low ahead-right, the plug open (`dig` 0.6), the wire dim; your car comes toward us and its front wheels roll onto the rectangle on « senti »: the
//             wire flares, the header's detector says « présence ».
//   bikeBack  « Mais à vélo… au rouge ? »: you alone at the line on a bike, the red above; the header's detector
//             says « rien », the wait clock runs. ROUGE on the head on « rouge ».
// THE SCENE:
//   junction  « Carrefour vide… pour personne »: the whole crossroads from above, empty, every head red, a slow descent.
//   waiting   « Donc si rien ne te sent, tu restes planté là »: from behind and above, your car stopped SHORT of the
//             rectangle, the red repeater ahead; RIEN on the
//             empty rectangle; the wait clock runs; punch on « planté ».
//   rect      « Regarde la route avant ton feu : un rectangle découpé »: ahead-right and above, your beams on the
//             rectangle; its outline drawn faint by the wire on « rectangle »; RECTANGLE on the word. Act 2 cuts to the plug at `tobench`.
// The header: `wait` 0 while you drive (you never stop), runs while someone waits at the red; `sense` is what the
// detector says (« présence » from 1). The act leaves `wait` ≈ 9 (act 2 keeps it).
import { setAct } from "@kit/overlay.js";
import { moved } from "@kit/direct.js";
import { POSE0, VIEW, STAGED, aim } from "./world.js";
import { STORY } from "./plan.js";

/* ── the poses ── */
// the hook: the camera rides with the car (it moves its aim by the car's travel); after « vert » it keeps 75 % of it
const carZ = (drive) => [0, 0, 100 * (drive - STORY.hook)];
const HOOK_GO = 1.6; //    the car's nose on « vert » (it has rolled 60 cm since the first frame)
const HOOK_LINE = -1.2; // on « chance »: its front wheel on the stop line, at the green
const rideHook = (drive, k = 1, extra = {}) => ({ ...moved(POSE0, [0, 0, 0], carZ(STORY.hook + (drive - STORY.hook) * k)), ...extra });
// the promise: low ahead-right of your car, its front wheel rolling onto the lit wire (VIEW.under, at `dig` 1, was a
// milky slab of glass asphalt: here the plug alone is open, `dig` 0.6, the wire glows through it)
const UNDER = aim([30, 15, 230], [380, 60, 0], { fov: 38, shift: 60 });
const UNDER_IN = { az: UNDER.az + 6, el: UNDER.el + 2, d: UNDER.d * 0.92 };
// the cyclist: wide behind you (architect) → close on your back (vehicules' journal)
const BIKE0 = VIEW.bikeBack;
const BIKE1 = aim([60, 130, 60], [-90, 70, 420], { fov: 40, shift: 40 });
// the empty crossroads, coming down
const JUNC0 = VIEW.junction;
const JUNC1 = { az: VIEW.junction.az + 7, el: VIEW.junction.el - 5, d: VIEW.junction.d * 0.9 };
// retouche 11/12: JUNC1 → JUNC2 (+5°, −4°, d × 0.91 in 0.7 s) jarred into the cut at 13.44 → a gentler last stretch
const JUNC2 = { az: VIEW.junction.az + 9, el: VIEW.junction.el - 7, d: VIEW.junction.d * 0.86 };
// your car stopped short, from behind and above: the empty road ahead of it, the red repeater on its mast
// retouche 10/12: the old pose ([30, 80, 120] from [-220, 330, 1050]) cut the car at the bottom into a white blot; now the
// car whole, stopped, the empty rectangle ahead of it, the red head on its mast (a pose written in angles: P's defaults)
const byAngles = (o) => ({ ...aim([0, 0, 0], [0, 0, 1]), ...o });
const WAIT0 = byAngles({ tx: 40, ty: 60, tz: 380, d: 1500, az: -18, el: 24, fov: 34, shift: 30 });
const WAIT1 = { az: WAIT0.az + 7, el: WAIT0.el - 2, d: WAIT0.d * 0.9 };
// the rectangle in your beams, ahead-right and above (VIEW.rect, at the asphalt, was a milky flat: no rectangle);
// the plug's outline is drawn by the wire, lit faint on « rectangle » (`loop` 0.35: the wire is there, `sense` stays 0)
// retouche 10/12: from behind your car and above (ahead-right, the beams came into the lens: a milky flat), the
// rectangle's sawn outline whole inside the pool of your headlamps, the hood's corner in the foreground
const RECT0 = byAngles({ tx: 0, ty: 0, tz: 200, d: 720, az: 25, el: 38, fov: 38, shift: 30 });
// retouche 11/12: the orbit (−7°, d × 0.91 in 3.2 s) was a still at 270 px → a clear push onto the rectangle
const RECT1 = { az: RECT0.az - 7, el: RECT0.el + 2, d: RECT0.d * 0.83 };
const RECT2 = { az: RECT0.az - 12, el: RECT0.el + 4, d: RECT0.d * 0.68 };

export default function acte1({ D, world }) {
  const { tl, st, cut, path, chip } = D;
  const A = { ...world.place.A, wire: world.sys.A.wire };
  const t = D.times({
    vert: "choc", chance: "chance", cuivre: "cuivre", senti: "promesse:senti", mais: "promesse:Mais", rouge: "promesse:rouge",
    scene: "scene", personne: "scene:personne", donc: "scene:Donc", rien: "scene:rien", plante: "plante",
    regarde: "regarde", rect: "scene:rectangle", decoupe: "decoupe", tobench: "tobench", promesse: "promesse",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /* ── 0 → promesse: « Tu arrives : ton feu passe au vert. La nuit, ce n'est pas la chance. » ── */
  // the car's travel: a slow roll to « vert », then it pulls away (constant push) and passes the line on « chance »;
  // laid as keys every ≈ 0.3 s, the same numbers for the car and the camera that rides with it (a path through
  // fewer keys bends its own way, and the tyre slid out of the frame)
  const v0 = (STORY.hook - HOOK_GO) / t.vert, T1 = t.chance - t.vert;
  const acc = (2 * (HOOK_GO - HOOK_LINE - v0 * T1)) / (T1 * T1), v1 = v0 + acc * T1;
  const hookDrive = (x) => x <= t.vert ? STORY.hook - v0 * x
    : x <= t.chance ? HOOK_GO - v0 * (x - t.vert) - (acc * (x - t.vert) ** 2) / 2
    : HOOK_LINE - v1 * (x - t.chance);
  // retouche 10/12: riding rigidly, the first half-second was still (0.6 of motion, aim ≥ 2): up to « vert » the camera
  // lets the car go (it moves HOOK_K of the car's travel: back, against it), the tyre pulls away into the street; on
  // « vert » it sets off after the car and is locked on it again HOOK_CATCH s later (same numbers as before from there)
  const HOOK_BACK = 1.2, HOOK_CATCH = t.chance - t.vert;
  const back = (x) => STORY.hook + HOOK_BACK * (1 - (1 - x / t.vert) ** 3); // the camera backs off 1 m, fast then easing
  const lagV = HOOK_GO - back(t.vert);
  const camDrive = (x) => {
    if (x <= t.vert) return back(x);
    const s = Math.min(1, (x - t.vert) / HOOK_CATCH);
    return hookDrive(x) - lagV * (1 - s * s * (3 - 2 * s));
  };
  const tEnd = t.promesse - 0.1, N = Math.round(tEnd / 0.3), keys = [];
  for (let i = 0; i <= N; i++) {
    const x = (tEnd * i) / N, x1 = (tEnd * (i + 1)) / N;
    const u = Math.max(0, (x - t.vert) / (tEnd - t.vert));
    keys.push([x, i === 0 ? POSE0 : rideHook(camDrive(x), 1, { el: POSE0.el + 2 * u })]); // rising a little (lower, the lens met the road)
    if (i < N) st(x, x1 - x, { drive: hookDrive(x1) }, "none");
  }
  path(keys);
  st(t.vert - 0.05, 0.1, { go: 1, mood: 0 }, "none");
  D.punch(t.vert, 0.06);

  /* ── « Un fil de cuivre sous l'asphalte a senti ta voiture. » ── */
  const tUnder = t.promesse - 0.1;
  cut(tUnder, null, UNDER, { ...STAGED, dig: 0.6, place: 1, go: 1, mood: 0, car: 1, brake: 0, drive: 3.1, loop: 0.3, sense: 0.2, wait: 0 });
  st(tUnder, t.senti - tUnder, { drive: 1.85 }, "power1.out");
  st(t.senti, t.mais - 0.1 - t.senti, { drive: 1.45 }, "power1.out");
  st(t.senti - 0.06, 0.16, { loop: 1, sense: 1.2 }, "power2.out");
  path([[tUnder, UNDER], [t.mais - 0.1, UNDER_IN]]);
  chip("chip-cuivre", A.wire, 0, -150, t.cuivre - 0.12, t.mais - 0.3);

  /* ── « Mais à vélo, pourquoi peut-il t'oublier au rouge ? » ── */
  const tBike = t.mais - 0.1;
  cut(tBike, null, BIKE0, { ...STAGED, car: 0, brake: 0, bike: 1, ride: 0.6, foot: 1, go: 0, mood: 1, loop: 0, sense: 0.12, wait: 0 });
  st(tBike, t.scene - 0.1 - tBike, { wait: t.scene - 0.1 - tBike }, "none");
  path([[tBike, BIKE0], [t.scene - 0.1, BIKE1]]);
  chip("chip-rouge", A.red, 0, -110, t.rouge - 0.12, t.scene - 0.3);

  /* ── « Carrefour vide : tout était au rouge… pour personne. » ── */
  const tJunc = t.scene - 0.1;
  cut(tJunc, null, JUNC0, { ...STAGED, bike: 0, car: 0, go: 0, mood: 1, wait: 0, sense: 0, loop: 0 });
  path([[tJunc, JUNC0], [t.personne, JUNC1], [t.donc - 0.1, JUNC2]]);

  /* ── « Donc si rien ne te sent, tu restes planté là. » ── */
  const tWait = t.donc - 0.1;
  cut(tWait, null, WAIT0, { ...STAGED, car: 1, drive: STORY.wait, brake: 1, go: 0, mood: 1, sense: 0, loop: 0, wait: 0 });
  st(tWait, t.tobench - tWait, { wait: 9 }, "none");
  path([[tWait, WAIT0], [t.regarde - 0.1, WAIT1]]);
  chip("chip-rien", A.rect, 0, -90, t.rien - 0.12, t.regarde - 0.3);
  D.punch(t.plante, 0.06);

  /* ── « Regarde la route avant ton feu : un rectangle découpé. » ── */
  const tRect = t.regarde - 0.1;
  cut(tRect, null, RECT0, { ...STAGED, car: 1, drive: STORY.wait, brake: 1, go: 0, mood: 1, sense: 0, loop: 0 });
  path([[tRect, RECT0], [t.decoupe, RECT1], [t.tobench, RECT2]]);
  st(t.rect - 0.1, 0.5, { loop: 0.35 }, "power2.out");
  st(t.rect - 0.1, 0.6, { flow: 1 }, "sine.out"); // retouche 11/12: the light runs round the wire, drawing the outline
  chip("chip-rect", A.rect, 0, -120, t.rect - 0.12, t.tobench - 0.2);
}
