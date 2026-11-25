// 01 · MENACE — from the first frame to « Alors… » (0 → toopen, 21.64). Two cuts in the act: the tower stands again
// (tostand), and you behind the barrier (toscene). Mood 1 (signal) all along.
//
// THE HOOK (0 → tostand). POSE0 / FIRST as they are: at the foot of the tower, ground level, the whole mass above
// coming down toward the lens. It is already happening on frame 1 — the next row of charges fires (fire 0.3 →),
// the base folds (fall), the dust rolls out — and the camera barely takes it (a slow push, a touch of turn). « plie »:
// the punch, every level fires (the header counts to 10/10). « Elle tombe… sur elle-même »: the top sinks straight
// into its base, faster and faster.
// THE PROMISE (tostand → toscene). A dry cut in the breath: the tower whole and standing again (the header's clock
// rewinds forty seconds). ONE move from there: « 95 mètres » the line climbs the front; « 800 kilos d'explosif » the
// camera comes down to its foot — the crate grows there, the charges in the walls beat once; « et ce n'est pas
// l'explosif qui la fait tomber » it rises along the mass above; « basculer ? » it opens on the right neighbour and
// the ghost of the tower tips onto it.
// THE SCENE (toscene → toopen). A cut: behind you at the barrier. A cut over the whole circle (« 200 mètres », it
// draws itself; the residents outside, the houses inside empty), the dive at the tower on « Le chrono défile », up the
// 28 storeys, down again; a cut on the gap with the neighbour (« sans toucher les voisins »), a slow push toward the
// foot: act 2 cuts on its own FOOT.
import * as THREE from "three";
import { setAct } from "@kit/overlay.js";
import { glide } from "@kit/direct.js";
import { SET, VIEW, STAGED, POSE0 } from "./world.js";
import { BARRIER } from "./plan.js";

/* ── the poses ── */
// the hook: POSE0, the camera barely takes the fall (it leaves at speed: it is already moving on frame 1)
const HOOK_IN = { ...POSE0, d: POSE0.d * 0.95, az: -32.5, el: -29 };
// the tower whole, standing — the « 95 m » line on its right (VIEW.stand), then a little closer
const STAND = VIEW.stand;
const BARRIER0 = { ...VIEW.barrier, drift: 0 }; // (held still: you stand 5 m from the lens, the drift walks you under the buttons)
const STAND_IN = { d: 23800, az: -22, el: 3 };
// its lower half: the crate « 800 kilos » at the foot, above the captions (≈ 28 px), the lower mined levels and their charges
const FOOT = { tx: -700, ty: 1400, tz: 600, d: 13000, az: -26, el: 3, fov: 30, shift: 330 };
// up along it: the mass above
const MASS = { tx: -400, ty: 6000, tz: 300, d: 17000, az: -23, el: 2, fov: 32, shift: 100 };
// the tower and its right neighbour: the ghost tips onto it (journal of tour.js)
const TIP = { tx: 2500, ty: 4750, tz: 0, d: 27500, az: -20, el: 2, fov: 34, shift: 60 };
const TIP_ON = { d: 28300, az: -18 };
// the scene: behind you at the barrier (VIEW.barrier), the crane up over the circle (VIEW.circle)
const BARRIER_IN = { d: VIEW.barrier.d * 0.996 }; // (el held: at 210 m a tenth of a degree lifts the camera over the barrier)
const CIRCLE = VIEW.circle;
const CIRCLE_TURN = { az: -21, el: 36, d: VIEW.circle.d * 0.8 };
// the dive at the front, up the 28 storeys, down again
const FRONT_LOW = { tx: -490, ty: 2800, tz: 800, d: 9000, az: -30, el: 9, fov: 40, shift: 100 }; // (closer, the glass front smears)
const FRONT_HIGH = { ty: 5800, az: -24, el: 3 };
const FRONT_DOWN = { ty: 3500, az: -19, el: 7 };
// the circle, a little wider: the cut lands on it, the path closes in to CIRCLE
const CIRCLE_OUT = { ...VIEW.circle, d: VIEW.circle.d * 1.22, az: VIEW.circle.az + 5 }; // (×1.05 left 13–15 s still: qa)
// the gap: the tower's right edge and the right neighbour, the 25 m between them (complete: a cut lands on it)
const GAP = { tx: 2700, ty: 2300, tz: 300, d: 11000, az: -12, el: 4, fov: 40, shift: 100 };
// a slow push toward the tower's foot (act 2 cuts on its own FOOT); the aim stays on the gap: moved left, it pushes
// the neighbour out of the frame
const GAP_IN = { ty: 2100, d: 10500 };

export default function acte1({ D, world }) {
  const { tl, st, shot, cut, chip, punch } = D;
  const t = D.times({
    plie: "accroche:plie", tombe: "accroche:tombe", elle: "accroche:elle-même", tostand: "tostand",
    m95: "promesse:95", metres: "promesse:mètres$", k800: "promesse:800", explosif: "promesse:d'explosif$",
    et: "promesse:et", tomber: "promesse:tomber$", mais: "promesse:Mais", basculer: "promesse:basculer",
    toscene: "toscene", toi: "scene:Toi", barrage: "scene:barrage", m200: "scene:200", centaines: "scene:centaines",
    partis: "scene:partis$", chrono: "scene:chrono", face: "scene:face", e28: "scene:28", doivent: "scene:doivent",
    droit: "scene:droit$", sans: "scene:sans", voisins: "scene:voisins", toopen: "toopen",
  });
  const tw = world.tour.A;
  const si = world.site.A;
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /* ═════════════ THE HOOK · « Devant toi, la tour plie. Elle tombe… sur elle-même. » ═════════════ */
  // from frame 1: the next rows fire, the base starts to fold, the dust rolls out (linear: it moves at once)
  st(0, t.plie, { fire: 0.62, fall: 0.1, dust: 0.2 }, "none");
  // « plie »: every level has fired, the lowest storeys fold in
  st(t.plie, t.tombe - t.plie, { fire: 1, fall: 0.22, dust: 0.24 }, "sine.in");
  // « Elle tombe… sur elle-même »: the top sinks straight into its base, faster than the fold, the roof comes down into
  // the frame. ONE steady speed (≈ a third of a storey a frame): at half a storey a frame (the old power1.in, 3.17–3.37)
  // the storey lines strobed, every other frame alike — qa's « l'image saute et revient ». (dust ≤ 0.3: a veil above)
  st(t.tombe, t.tostand - t.tombe, { fall: 0.78, dust: 0.3 }, "none");
  shot(0, t.tostand, HOOK_IN, glide(1.4, 0.6));
  punch(t.plie, 0.06);

  /* ═════════════ THE PROMISE · « 95 mètres. 800 kilos d'explosif… » ═════════════ */
  // a dry cut in the breath: the tower whole and standing again, the charges in its walls
  cut(t.tostand, SET.SITE, STAND, { ...STAGED, charges: 0.55 });
  // « 95 mètres »: the line climbs the front with the word
  st(t.m95 - 0.05, t.metres - t.m95 + 0.05, { cote: 1 }, "sine.inOut");
  chip("chip-95", tw.cote, -300, -36, t.m95 + 0.15, t.k800 - 0.05);
  // « 800 kilos d'explosif… »: the crate grows at the foot, the charges beat once
  st(t.k800 - 0.05, 0.45, { crate: 1 }, "back.out(1.6)");
  st(t.k800, 0.14, { charges: 1 }, "power2.out");
  st(t.k800 + 0.14, 0.9, { charges: 0.7 }, "sine.inOut");
  chip("chip-800", tw.crate, -70, -260, t.k800 + 0.5, t.et - 0.02); // (once the camera has come down: before, the crate is still low, its label would sit on the words)
  // « Mais qu'est-ce qui l'empêche de basculer ? »: the ghost tips onto the right neighbour (it goes with the cut)
  st(t.basculer - 0.08, 0.8, { ghost: 1 }, "power2.in");
  chip("chip-bascule", tw.ghost, -260, 96, t.basculer + 0.05, t.toscene - 0.14);
  punch(t.basculer, 0.06);
  D.path([
    [t.tostand, STAND],
    [t.k800 - 0.12, STAND_IN],
    [t.explosif - 0.25, FOOT],
    [t.mais - 0.12, MASS], // (the climb takes the whole breath: slower, steadier)
  ]);
  // « Mais… »: a cut, a few frames before the word, on the tower and its neighbour (a 29 m pan + 105 m back in 1.4 s was qa's 9.1 s)
  cut(t.mais - 0.1, null, TIP);
  D.path([[t.mais - 0.1, TIP], [t.toscene - 0.02, TIP_ON]]);

  /* ═════════════ THE SCENE · « Toi, derrière le barrage. 200 mètres. » ═════════════ */
  cut(t.toscene, SET.SITE, BARRIER0, STAGED);
  chip("chip-toi", si.you, -40, -128, t.toi, t.barrage + 0.3);
  chip("chip-barrage", new THREE.Vector3(330, BARRIER.h, 19997), -80, -170, t.barrage - 0.1, t.barrage + 0.42);
  // « 200 mètres »: the circle draws itself both ways from your line of sight, with its radius to the tower
  st(t.m200 - 0.1, 1.0, { perimeter: 1 }, "sine.inOut");
  chip("chip-200", null, 96, 470, t.m200 + 0.05, t.chrono - 0.3);
  // « Des centaines d'habitants sont partis »: the residents outside the line, the houses inside empty
  chip("chip-habitants", si.crowd, -300, -150, t.centaines, t.chrono - 0.3);
  // « Le chrono défile »: the header's clock (running since the cut to the standing tower) answers
  tl.fromTo("#hud-clock", { scale: 1 }, { scale: 1.16, duration: 0.14, ease: "power2.out", yoyo: true, repeat: 1, transformOrigin: "100% 50%", immediateRender: false }, t.chrono);
  // « En face, 28 étages doivent descendre droit… sans toucher les voisins. »
  chip("chip-tour", null, 96, 470, t.e28, t.droit - 0.1);
  chip("chip-voisins", si.right, -250, -96, t.sans + 0.15, t.voisins + 0.4);
  punch(t.voisins, 0.06);
  D.path([
    [t.toscene, BARRIER0],
    [t.m200 - 0.14, BARRIER_IN],
  ]);
  // « 200 mètres »: a cut over the circle, a few frames before the word (the crane between them left an empty frame at 13.0)
  cut(t.m200 - 0.12, null, CIRCLE_OUT);
  D.path([
    [t.m200 - 0.12, CIRCLE_OUT],
    [t.centaines - 0.2, CIRCLE],
    [t.partis + 0.1, CIRCLE_TURN],
    [t.face, FRONT_LOW],
    [t.doivent + 0.1, FRONT_HIGH], // (≤ a third of a storey a frame: faster, the storey lines strobe — qa's 18.00)
    [t.sans - 0.14, FRONT_DOWN],
  ]);
  // « sans toucher les voisins »: a cut on the gap, then a slow push toward the foot (the 32 m pan to the gap and the
  // 18 m pan after it were qa's 19.8 and 21.4)
  cut(t.sans - 0.12, null, GAP);
  D.path([[t.sans - 0.12, GAP], [t.toopen - 0.03, GAP_IN]]);
}
