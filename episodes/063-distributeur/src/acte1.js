// 01 · MENACE — accroche, promesse, scène (0 → tobench). The plan, phrase by phrase: docs/063-actes.md § acte1.js.
//
// THE HOOK, one move. The first frame (POSE0 / FIRST) is low on the pavement: the fascia bursting at the lens, the
// flash behind it, the smoke rising; through the glass wall on the left, the safe and its cassettes, solid. The burst
// eases out (sine.out over 1.8 s, docs/063-actes-maj.md: power2 blurred the plates on frame 0). On « Et ses billets »
// the camera slides left (the fascia goes to the right edge, the cassettes grow through the wall) and on « encre » the
// ink runs through the four bundles: the header's « Marqués » counts with it. « Tout seuls. » : nothing else moves.
// THE PROMISE, two cuts. The counter: the change spread out, the stained note tumbling down from above the frame and
// lying among the clean ones on « monnaie ». Then your palm with that note in it (« il vaut combien ? »).
// THE SCENE, back to the same instant. A cut to the pavement, wider: the plates fly and land (« vole en éclats »), the
// smoke fills; the camera goes through the wall to the safe (« Derrière, le coffre ») and the giant figure 100 « mille
// euros » sits over the four cassettes. A cut: the empty station from the road (« Personne n'est là »), the smoke
// starting to come down (the header loses a cell). A cut into the safe: the hero cassette slides out of its slot
// (« la cassette doit tout marquer ») and holds still on « Alors… » — acte2 cuts to the bench from VIEW.slot.
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, POSE0, VIEW, STAGED } from "./world.js";

const P = { fov: 28, side: 0, roll: 0, drift: 0.3, dof: 0 };
// the hook, slid left: the fascia at the right edge, the cassettes larger through the wall (frame 0's lens kept)
const HOOK1 = { ...POSE0, tx: -30, ty: 70, tz: -40, d: 290, az: -50, el: -4, shift: -10 };
// the counter and the palm, each with a little push (a few degrees round, a little closer)
const COUNTER0 = { ...VIEW.counter, shift: 110 };
const COUNTER1 = { ...COUNTER0, d: 104, az: -36, el: 46 };
const PALM1 = { ...VIEW.palm, d: 68, az: -36, el: 52 };
// the pavement pulled back, pushing a little while the plates land
const WIDE0 = { ...VIEW.hookWide, el: 6, shift: 200 };
const WIDE1 = { ...WIDE0, d: 500, az: -43, el: 8 };
// the empty station, the camera creeping in from the road
const EMPTY0 = { ...VIEW.empty, ty: 200, tz: 300, d: 1150, el: 6 }; // retouche 01/12: tighter (station 70 %)
const EMPTY1 = { ...EMPTY0, d: 1000, az: -31, el: 7 };
// into the safe: the four cassettes, then the hero, close, sliding out
const SAFE0 = { ...VIEW.vault, d: 360, az: -47, el: 10, shift: -190 };
const SAFE1 = { ...SAFE0, d: 335, az: -52, el: 12 };
// back in the safe for « la cassette » : a little closer, the move then runs on to VIEW.slot
const SAFE2 = { ...VIEW.slot, d: 125, az: -33, el: 12 }; // retouche 01/12: cut close, a slow push into VIEW.slot (the glide was jerky)
// retouche 01/12: « Derrière » is a cut through the wall, then a slow push to SAFE0 (the glide through the façade was jerky)
const SAFEIN = { ...SAFE0, d: 410, az: -43, el: 9 };

export default function acte1({ D }) {
  const { tl, st, shot, cut, punch } = D;
  const t = D.times({
    choc: "choc", et: "accroche:Et", kEncre: "kEncre", promesse: "promesse", main: "promesse:Et", combien: "promesse:combien",
    monnaie: "promesse:monnaie", toscene: "toscene", eclats: "scene:éclats", derriere: "scene:Derrière", k100k: "k100k",
    personne: "scene:Personne", avant: "scene:Avant", cassette: "scene:cassette", alors: "ouvre", tobench: "tobench",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /* ── the hook: « Ton distributeur explose. Et ses billets se tachent d'encre. Tout seuls. » ── */
  st(0, 3.4, { burst: 0.4 }, "none"); // retouche 01/12: slow motion, the plates still in frame on « explose » (1.1)
  st(0, 1.8, { smoke: 0.7 }, "sine.out");
  st(0, 1.8, { flash: 0.5 }, "sine.inOut"); // the blast's light lingers: the hook stays lit through its first second
  st(1.8, 2.4, { flash: 0.2 }, "sine.inOut");
  shot(0, t.promesse - 0.35, HOOK1, "sine.inOut");
  punch(t.choc, 0.06);
  st(t.kEncre - 0.1, 0.9, { ink: 1, marked: 1 }, "none");

  /* ── the promise: « Un de ces billets peut finir dans ta monnaie. » ── */
  cut(t.promesse - 0.12, SET.STATION, COUNTER0, { ...STAGED, drop: 0, ink: 1, marked: 1 });
  shot(t.promesse - 0.12, t.main - t.promesse, COUNTER1, "sine.out");
  st(t.promesse, t.monnaie - t.promesse - 0.2, { drop: 1 }, "sine.in");
  // « Et dans ta main… il vaut combien ? »
  cut(t.main - 0.1, SET.STATION, VIEW.palm, { ...STAGED, palm: 1, ink: 1, marked: 1 });
  shot(t.main - 0.1, t.toscene - t.main, PALM1, "sine.out");
  punch(t.combien, 0.06);

  /* ── the scene: « La façade vole en éclats. » — back to the same instant ── */
  cut(t.toscene, SET.STATION, WIDE0, { ...STAGED, burst: 0.1, flash: 0.5, smoke: 0.3, marked: 0 }); // retouche 01/12: already going, no one-frame bloom
  st(t.toscene, 3.0, { burst: 1 }, "sine.out");
  st(t.toscene, 1.6, { flash: 0 }, "sine.out");
  st(t.toscene, 2.4, { smoke: 1 }, "sine.out");
  shot(t.toscene, t.derriere - t.toscene - 0.1, WIDE1, "sine.out");
  punch(t.eclats, 0.06);
  // « Derrière, le coffre : jusqu'à cent mille euros. » — through the wall to the four cassettes
  cut(t.derriere - 0.1, null, SAFEIN);
  shot(t.derriere - 0.1, t.k100k - t.derriere - 0.15, SAFE0, "sine.out");
  shot(t.k100k - 0.15, t.personne - t.k100k + 0.05, SAFE1, "sine.out");
  // the chip has left before the figure starts counting (it enters at k100k − 0.12 − count − 0.06)
  D.chip("chip-coffre", null, 96, 470, t.derriere, t.k100k - 0.86);
  keyFigure(tl, { at: t.k100k - 0.12, hideAt: t.personne - 0.1, value: 100, count: 0.5, unit: "mille euros", kicker: "Dans le coffre", tone: "signal" });

  /* ── « Personne n'est là pour appuyer. Avant que la fumée retombe… » ── */
  cut(t.personne - 0.07, SET.STATION, EMPTY0, { ...STAGED, burst: 1, smoke: 1, marked: 0 });
  shot(t.personne - 0.07, t.cassette - t.personne, EMPTY1, "sine.inOut");
  st(t.avant, t.cassette - t.avant - 0.15, { settle: 0.25 }, "sine.inOut");

  /* ── « …la cassette doit tout marquer. » — into the safe; then « Alors… » : nothing moves ── */
  cut(t.cassette - 0.1, SET.STATION, SAFE2, { ...STAGED, burst: 1, smoke: 1, settle: 0.25, marked: 0 });
  shot(t.cassette - 0.1, t.alors - t.cassette - 0.1, VIEW.slot, "sine.inOut");
  st(t.cassette, t.alors - t.cassette - 0.3, { pull: 1, litCase: 0.6 }, "sine.inOut");
}
