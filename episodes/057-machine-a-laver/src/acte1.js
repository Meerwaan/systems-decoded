// 01 · MENACE — from the first frame to « Alors… » (0 → `tobench`, 22,38 s). Two moves of the camera, one cut.
//
// THE HOOK AND THE PROMISE, one move (D.path, 0 → 11,30): on the tiles, at the machine's feet, it hammers and the
// laundry turns behind the porthole; on « avance » its front feet skid a notch toward the lens and the camera gives
// way. Then it rises along the front (« 25 kilos de béton »: the two blocks light up through the glass, named on
// their words), the machine hits harder on « place », walks on « suffisent », and the camera goes round it —
// under a quarter turn a second — to the back panel and its three red points on « derrière » (named without a name).
// THE SCENE, a cut (11,30, four frames before « Premier ») and one move (D.path, 11,30 → 22,38): the kitchen wide,
// you among the boxes; the camera glides to the machine (« Le tambour accélère »: the header climbs), it hits
// (« tape »), it walks — and the camera rises over the tiles where the skid marks read (`tiles`: from above only);
// down to the dented corner on « essorage »; back up to the glass and the tub (« dedans »: the cabinet fades, the two
// blocks light up) and, on « Alors… », a slow push on the tub: act 2 cuts to the bench from there, in place.
//
// What the picture never says: that the concrete makes it walk (the locked tub does: `through` stays off here, it is
// act 3's); the walk stays a few centimetres (4 → 10, by notches on the words); the bolts are not named before the
// comment (« une pièce oubliée »). Every element the voice names carries its chip, on its word, gone before the cut.
import { setAct } from "@kit/overlay.js";
import { SET, STAGED, VIEW, FIRST } from "./world.js";

/* ── the walk (cm), notch by notch on the words: the poses that follow the machine add it to tz ── */
const W0 = FIRST.walk; //   4: the hook
const W1 = W0 + 1.5; //     « avance » (0,76)
const W2 = W1 + 1.5; //     « suffisent » (7,80)
const W3 = W2 + 1.5; //     « avance » (15,94)
const W4 = W3 + 1; //       « carrelage » (16,50)
const W5 = W4 + 0.5; //     « essorage » (18,34): the corner hits — 10 at the hand-over
/** A scene pose that follows the machine: its aim moved by what it has walked since the pose was set (at FIRST). */
const on = (pose, w) => ({ ...pose, tz: pose.tz + w - W0 });

/* ── the poses ── */
const HOOK = VIEW.hook; // POSE0, never changed
// the camera gives way as the feet skid toward it
const GIVE = { tz: HOOK.tz + (W1 - W0), d: 318, az: -37, el: -3 };
// up along the front: the glass, the two blocks on the tub (VIEW.rise, seen by model.js)
const RISE = on(VIEW.rise, W1);
// « Posés exprès… »: round a little, the blocks still big
const RISE2 = { az: -47, el: 10, d: 405 };
// « Ce soir, ils ne suffisent pas. »: a slow push, still turning
const PUSH = { tx: -8, az: -54, el: 8, d: 450, tz: RISE.tz + (W2 - W1) };
// « une pièce a été oubliée… »: it keeps turning, slowly (retouche 22/11: the move round to the back, 78° with the
// aim crossing the machine in 2,3 s, was jerky at 9,2 s — a cut to the back now, four frames before « derrière »)
const TURN = { tx: -12, az: -60, el: 7, d: 445 };
// « derrière »: the back panel, three quarters, through the kitchen wall: the three red heads on the tub's dark disc
// (VIEW.back, face-on and higher in the frame, left no room for the chip above the heads)
const BACK = { tx: 0, ty: 46, tz: -24 + W2 - W0, d: 260, az: -132, el: 8, fov: 38, shift: 90 };
// the cut opens a little wider, the unit pushed left (at az −132 to −140, d 260 to 250, the cabinet left the frame on
// the right), and pushes in slowly
const BACK0 = { ...HOOK, ...BACK, d: 282, az: -130, side: 90 };
const BACK2 = { az: -134, d: 268 };
// the scene: the kitchen wide, you among the boxes (VIEW.wide, seen by cuisine.js)
const WIDE = VIEW.wide;
// halfway at « cartons » (retouche: at a quarter of the way the wide sat still at 12 s and the rest came at once, 13,6 s)
const GLIDE = { tx: 21, ty: 62, tz: 37, d: 465, az: -27, el: 3.5, fov: 45, shift: 55 };
// « Le tambour accélère »: on the machine, the porthole big
const DRUMS = { tx: 2, ty: 46, tz: 12 + W2 - W0, d: 360, az: -24, el: 5, fov: 40, shift: 70 };
const HIT = { d: 335, az: -21, el: 6 };
const HIT2 = { d: 326, az: -20 };
// « Elle avance sur le carrelage… »: from above, the feet on the tiles and the skid marks behind them (VIEW.tiles
// raised to el 34 and pulled back: at el 24 the porthole's ring filled the top of the frame)
const TILES = { tx: 4, ty: 4, tz: 31 + W4 - W0, d: 320, az: -30, el: 34, fov: 36, shift: -140 };
// a cut, four frames before « avance » (retouche: the tilt from the porthole down to the tiles was jerky at 15,8 s)
const TILES0 = { ...VIEW.wide, ...TILES, tz: TILES.tz - 2, d: 338, el: 36 };
// « …et s'abîme à chaque essorage. »: low, the machine big, its front-right bottom corner dented (the climax's
// family of frames, closer to the corner — `foot` shows the inside through the corner's glass: not used)
const DENT = { tx: 10, ty: 30, tz: 12 + W5 - W0, d: 270, az: -26, el: -6, fov: 48, shift: 80 };
// « dedans »: the cabinet's glass, the tub and its two blocks (VIEW.inside, seen); act 2 cuts to the bench from INSIDE2
// (INSIDE2 is act 2's `IN` — { ...VIEW.inside, d × 0.9 } — with the walk on tz: the cut to the bench holds the unit in place)
const INSIDE = { ...VIEW.inside, tz: VIEW.inside.tz + W5, az: VIEW.inside.az + 3, el: VIEW.inside.el - 1 };
const INSIDE2 = { d: VIEW.inside.d * 0.9, az: VIEW.inside.az, el: VIEW.inside.el };

export default function acte1({ D, world }) {
  const { st, cut, path, chip, punch, tl } = D;
  const A = world.hero.A;
  const K = world.cuisine.A;
  const t = D.times({
    avance: "choc", beton: "beton", place: "promesse:place", suffisent: "promesse:suffisent", pas: "promesse:pas",
    une: "promesse:une", derriere: "derriere", end1: "promesse$",
    premier: "scene", toi: "scene:toi", cartons: "scene:cartons", tambour: "scene:tambour", accelere: "scene:accélère",
    accelere$: "scene:accélère$", tape: "tape1", avance2: "avance1", carrelage: "scene:carrelage",
    essorage: "essorage", ce: "scene:ce", dedans: "dedans", alors: "ouvre", tobench: "tobench",
  });
  const tCut = t.premier - 0.13; // four frames before « Premier »
  const frame = (s) => Math.round(s * 30) / 30; // a cut lands on a frame
  const tBack = frame(t.derriere - 0.13); // four frames before « derrière »
  const tTiles = frame(t.avance2 - 0.13); // four frames before « avance »

  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /* ═════════════ THE HOOK AND THE PROMISE: one move, a cut to the back ═════════════ */
  path([
    [0, HOOK],
    [t.avance + 0.54, GIVE],
    [t.beton + 0.1, RISE],
    [t.place - 0.5, RISE2],
    [t.suffisent + 0.1, PUSH],
    [tBack, TURN],
  ]);
  cut(tBack, null, BACK0, { litTub: 0.3 }); // (from behind the tub goes brown: lit a little)
  path([
    [tBack, BACK0],
    [tCut - 0.02, BACK2],
  ]);

  // the machine, from the first frame: it hammers (FIRST knock 0.8, harder at once — retouche: the first half-second
  // moved 1,5) and creeps toward the lens before the skid; the laundry turns behind the porthole
  // (a stroboscope, ≤ 0.5 turn a second: half a turn on the first sentence, then slower — 2 turns at the hand-over)
  st(0, 0.1, { knock: 1.25 }, "power2.out");
  st(0, t.avance, { walk: W0 + 0.4 }, "none");
  st(0, t.avance + 0.4, { drum: 0.5 }, "none");
  st(t.avance + 0.4, tCut - (t.avance + 0.4), { drum: 1 }, "none");
  st(tCut, t.tobench - tCut, { drum: 2 }, "none");

  /* ── « Ta machine avance. » : its front feet skid a notch toward the lens ── */
  st(t.avance, 0.3, { walk: W1 }, "power2.out");
  punch(t.avance, 0.06);

  /* ── « Pourtant elle cache environ 25 kilos de béton. » : the two blocks light up through the glass ── */
  st(t.beton, 0.3, { litWeights: 1 }, "power2.out");
  chip("chip-beton", A.weightTop, -330, -120, t.beton, t.beton + 0.72);
  punch(t.beton, 0.06);

  /* ── « Posés exprès pour la garder en place. » : each block named; on « place » a harder blow ── */
  chip("chip-cp-haut", A.weightTop, -230, -110, t.beton + 1.02, t.place + 0.58);
  chip("chip-cp-avant", A.weightFront, -470, -10, t.beton + 1.42, t.place + 0.58);
  st(t.place, 0.15, { knock: 1.45 }, "power2.out");

  /* ── « Ce soir, ils ne suffisent pas. » : it walks again ── */
  st(t.suffisent, 0.3, { walk: W2 }, "power2.out");
  punch(t.pas, 0.06);

  /* ── « une pièce a été oubliée… derrière. » : round to the back; the three red points flare (no name) ── */
  st(t.derriere, 0.25, { litBolts: 1 }, "power2.out");
  chip("chip-oubli", A.bolts, -310, -300, t.derriere, tCut - 0.2); // (no punch: « derrière » is on the cut)

  /* ═════════════ THE SCENE: a cut, one move ═════════════ */
  // the kitchen at dusk, you among the boxes; the machine has walked 7 cm; the blocks and the red points back to
  // what they were (« dedans » lights the blocks again)
  cut(tCut, SET.SCENE, WIDE, { ...STAGED, you: 1, walk: W2, knock: 0.7, litWeights: FIRST.litWeights, litBolts: FIRST.litBolts, litTub: 0 });
  path([
    [tCut, WIDE],
    [t.cartons + 0.1, GLIDE],
    [t.accelere + 0.2, DRUMS],
    [t.tape + 0.15, HIT],
    [tTiles, HIT2],
  ]);
  cut(tTiles, null, TILES0);
  path([
    [tTiles, TILES0],
    [t.carrelage + 0.1, TILES],
    [t.essorage, DENT],
    [t.dedans - 0.15, INSIDE],
    [t.tobench, INSIDE2],
  ]);

  /* ── « Premier soir chez toi, entre les cartons. » ── */
  chip("chip-toi", K.you, -150, 40, t.toi, t.cartons - 0.2); // (beside your head, gone before the glide lifts it into the header)
  chip("chip-cartons", K.boxes, -220, -95, t.cartons, t.tambour + 0.1);

  /* ── « Le tambour accélère. » : the header climbs (1 100 → 1 250 tr/min), it hammers harder ── */
  st(t.tambour, t.accelere$ - t.tambour, { rpm: 1250, knock: 0.85 }, "sine.inOut");
  chip("chip-tambour-a", A.door, -60, -180, t.tambour, t.tape + 0.5);

  /* ── « Elle tape. » : one big blow, the worktop and the glass of water jump with it ── */
  st(t.tape - 0.04, 0.1, { knock: 1 }, "power2.out");
  punch(t.tape, 0.06, { down: 0.35 }); // (let go before the cut to the tiles)

  /* ── « Elle avance sur le carrelage… » : two notches; from above, the marks lengthen behind the feet ── */
  st(t.avance2, 0.3, { walk: W3 }, "power2.out");
  st(t.carrelage, 0.3, { walk: W4 }, "power2.out");
  st(t.avance2, t.dedans - t.avance2, { rpm: 1300 }, "sine.inOut");
  chip("chip-carrelage", K.mark, 70, -40, t.carrelage, t.essorage - 1.0);

  /* ── « …et s'abîme à chaque essorage. » : the corner hits the tiles and dents, chips of it fall ── */
  st(t.essorage, 0.3, { walk: W5 }, "power2.out");
  st(t.essorage, 0.5, { dent: 1 }, "power2.out");
  // (retouche: lower, off the red pool under the machine onto the dark floor, and in three frames before the word —
  // at dy 40, fading in on the word, it read red on dark red at 18,4 s)
  chip("chip-coin", A.dent, -700, 95, t.essorage - 0.1, t.ce - 0.25);
  punch(t.essorage, 0.06);

  /* ── « Ce qui devait la tenir est dedans. » : the cabinet fades, the two blocks light up on the tub ── */
  st(t.dedans, 0.4, { cab: 0.45, litWeights: 1, litTub: 0.1 }, "sine.inOut");
  chip("chip-dedans", A.weightTop, -300, -120, t.dedans, t.alors - 0.24);
  punch(t.dedans, 0.06);

  /* ── « Alors… » : the blow eases, a slow push on the tub (act 2 cuts to the bench at `tobench`) ── */
  st(t.alors, t.tobench - t.alors, { knock: 0.5 }, "sine.inOut");
}

