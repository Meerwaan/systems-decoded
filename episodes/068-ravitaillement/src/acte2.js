// 02 · AUTOPSIE — ouvre, eclate, principe, repos (`toouvre` → `tozero`). docs/068-actes.md « acte2.js », docs/068-actes-maj.md.
//
// Act 1 leaves the hose cracking like a whip. The cut goes up the hose to where the wave is running: the pod under the
// wing, time stopped (`flown` held: the turbine, the clouds, the drogue's dance all frozen); on « on » its cowling swings
// open, IN PLACE, in the sky. Time runs again on « Au bout de l'aile »: a cut behind the left wing, against the low sun —
// the wing cut out on the warm horizon and the cloud sea, the whole Phénix (« le Phénix »), one dive down the wing to the
// open pod (« une nacelle »). Inside, the drum (« un enrouleur »), then the 27 m: the hose seen whole from above, the
// basket running back down it to its place while the figure counts, and the camera follows it to the end — « le cœur :
// le panier », on its halo. The principle on the drogue in profile (the air through it, the parachute's ghost, the hose
// pulled taut), then the probe catching it at a walk beside a walker. The wait: the basket in the wind, its valve shut;
// the brake that clamps; and the probe that comes in from behind and below (`mood` back to signal on « derrière »).
// Solid all act long: no X-ray — the cowling opens to see inside.
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { VIEW, STAGED, SET, POD, PHENIX, flownOver, reelTurns } from "./world.js";

const [PX, PY, PZ] = POD.at;
const [HX, HY, HZ] = PHENIX.at;
const CL = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };

// the pod, a little wider than VIEW.pod: the hose leaving its tail, the frozen wave arriving (the cut from act 1)
const POD_IN = { ...VIEW.pod, tx: PX + 20, d: 1300, az: -44, el: -9 };
// retouche 07/12 (heurt 21.0): az kept one way (−44 → −45 → −42, it swung −48 → −40) and the climb over the horizon halved
const POD_ON = { ...VIEW.pod, tx: PX - 70, d: 920, az: -45, el: -4 };
// the pod open, the drum inside (docs/journal/068-model.md « Poses qui cadrent »)
const POD_OPEN = { ...CL, tx: PX - 110, ty: PY + 5, tz: PZ, d: 950, az: -42, el: 1.5, shift: 40 };
// « Au bout de l'aile » : behind the left wing and above it, looking ahead at the low sun — the wing cut out on the warm
// horizon and the cloud sea; the whole Phénix on « le Phénix » ; down the wing to the pod on « une nacelle »
const WING_A = { ...CL, tx: HX + 300, ty: HY - 100, tz: HZ + 900, d: 7600, az: 62, el: 9, fov: 36, shift: 60 };
const WING_B = { tx: HX + 600, ty: HY - 150, tz: HZ + 1500, d: 5200, az: 58, el: 8 };
const WING_C = { tx: PX + 20, ty: PY, tz: PZ, d: 1700, az: 50, el: 7, shift: 40 };
const WING_D = { d: 1250, az: 46, el: 6 };
// « vingt-sept mètres de tuyau » : from just under and beside the pod's tail, down the hose — the basket running away
// along it to its place, 25 m off (the camera ≈ 1.7 m under the pod, 2.5 m to its left: clear of the wing and the engine)
// retouche 07/12 (26.5: hose and basket tiny, seen from the pod): now from BEHIND the basket's place, a little below and to
// its left — the basket runs down the whole hose TOWARD us and lands big in the foreground, on the axis of VIEW.basket (the
// cut that follows is a match on it)
const HOSE_ALL = { ...CL, tx: -600, ty: 200, tz: 0, d: 1600, az: 82, el: -3, fov: 40, shift: -100 };
const REEL = { ...VIEW.reel, d: 380 };
// the walker (docs/journal/068-rafale.md): from the right, the walker, the nose, the probe and the basket — all under the
// figure (the basket ≈ y 860, the probe 880 → 900, the walker's head ≈ 900)
// retouche 07/12 (37 s: from az 200 the Rafale was its shadow side): ahead-right, the low sun behind the camera on the
// nose, the walker on the near side
const WALK = { ...CL, tx: 150, ty: -70, tz: -80, d: 1500, az: 238, el: 8, fov: 38, shift: -70 };
// « Et ta perche arrive… derrière » : behind-right of the basket, on the halo — the probe slides in from the lower left
// retouche 2 (45.5: the frame almost empty, the basket small, the nose a speck at the lower left): closer and lower, the
// nose and the probe come in big from the lower left at the basket, right of centre
const REAR_IN = { ...CL, tx: 240, ty: -45, tz: 0, d: 1250, az: 122, el: 9, fov: 36, shift: -70 };

export default function acte2({ D, co, world }) {
  const { tl, st, cut, path, punch } = D;
  const A = world.system.A;
  // a part's name, XL (kit/brand.css sizes the callouts' titles at 42 px: 10 px on a phone — the chips are 62)
  const label = (opts) => {
    const c = co.add(opts);
    const title = document.getElementById("callouts")?.lastElementChild?.querySelector(".co__t");
    if (title) title.style.fontSize = "62px";
    return c;
  };
  const t = D.times({
    toouvre: "toouvre", explode: "explode", eclate: "eclate", phenix: "phenix", nacelle: "nacelle", dedans: "eclate:Dedans",
    enrouleur: "enrouleur", metres: "metres", etau: "eclate:et#2", coeur: "coeur", panier: "panier",
    toprincipe: "toprincipe", personne: "personne", air: "principe:l'air", parachute: "parachute", tend: "tend",
    alors: "principe:Alors", noeuds: "noeuds", pieton: "pieton",
    torepos: "torepos", valve: "valve", lenrouleur: "repos:L'enrouleur", freine: "freine", mou: "repos:mou",
    et: "repos:Et", derriere: "derriere", tozero: "tozero",
  });
  setAct(tl, 2, t.toouvre);

  const F0 = flownOver(t.toouvre); // where act 1's sky stands at the cut: held until « Au bout de l'aile »
  const BASE = { ...STAGED, contact: 0, valve: 0, flow: 0, trail: 1, tank: 0.25, fuel: 0, abeam: 0, walk: 0, brake: 1 };

  /* ───────────── « Alors… on l'ouvre. » — up the hose to the pod, time stopped; the cowling opens on « on » ───────────── */
  cut(t.toouvre, SET.SKY, POD_IN, {
    ...BASE, flown: F0, gap: 3, below: 25, whip: 0.85, slack: 0.7, dodge: 0.3, turb: 1, mood: 1, clock: -9, knots: 5,
    cowl: 0, reel: 0, fx: PX, fy: PY, fz: PZ, fs: 400,
  });
  const tWing = t.eclate - 0.1;
  path([
    [t.toouvre, POD_IN],
    [t.explode, POD_ON],
    [tWing, POD_OPEN],
  ]);
  st(t.explode, 0.6, { cowl: 1 }, "power2.out");
  st(t.explode, 0.3, { mood: 0 }, "sine.inOut");
  D.now(t.explode, { knots: 0 });
  st(t.explode + 0.1, 0.5, { litPod: 1 }, "sine.out");

  /* ───────────── « Au bout de l'aile du ravitailleur, le Phénix : une nacelle. » — time runs again ───────────── */
  cut(tWing, null, WING_A, {
    whip: 0, slack: 0, dodge: 0, turb: 0.4, cowl: 1, litPod: 0, gap: 3000, below: 5000, fx: HX + 600, fy: HY, fz: HZ + 1500, fs: 3000,
  });
  st(tWing, t.tozero - tWing, { flown: F0 + flownOver(t.tozero - tWing) }, "none");
  const tReel = t.dedans - 0.12;
  path([
    [tWing, WING_A],
    [t.phenix, WING_B],
    [t.nacelle, WING_C],
    [tReel, WING_D],
  ]);
  st(t.phenix + 0.3, t.nacelle - t.phenix - 0.3, { fx: PX, fy: PY, fz: PZ, fs: 400 }, "sine.inOut");
  st(t.nacelle - 0.12, 0.3, { litPod: 1 }, "sine.out");
  const cPhenix = label({ title: "Phénix", x: 140, y: 500, anchor: world.phenix.A.wingL });
  cPhenix.show(tl, t.phenix - 0.12);
  cPhenix.hide(tl, t.nacelle - 0.3);
  const cPod = label({ title: "Nacelle", x: 140, y: 500, tone: "system", anchor: A.pod });
  cPod.show(tl, t.nacelle - 0.12);
  cPod.hide(tl, tReel - 0.25);

  /* ───────────── « Dedans, un enrouleur… » — in the open pod, the drum turns: it pays the hose out ───────────── */
  const tHose = t.metres - 0.2; // the cut to the whole hose, just before « vingt-sept »
  cut(tReel, null, REEL, { cowl: 1, litPod: 0, litReel: 1, brake: 0, trail: 0.3, reel: 0, fx: PX + POD.reel.at[0], fy: PY, fz: PZ, fs: 150 });
  path([
    [tReel, REEL],
    [tHose, { az: -14, el: 14, d: 350 }],
  ]);
  st(t.enrouleur - 0.3, tHose - t.enrouleur + 0.3, { trail: 0.5, reel: 0.9 }, "sine.in");
  const cReel = label({ title: "Enrouleur", x: 140, y: 500, tone: "system", anchor: A.reel });
  cReel.show(tl, t.enrouleur - 0.12);
  cReel.hide(tl, tHose - 0.14);

  /* ───────────── « …et vingt-sept mètres de tuyau. Et au bout… le cœur : le panier. » — the hose, whole; down it to the basket ───────────── */
  cut(tHose, null, HOSE_ALL, { litReel: 0, litHose: 1, trail: 0.5, reel: 0.9, turb: 0.25, fx: -1250, fy: 330, fz: 0, fs: 1500 });
  st(tHose + 0.05, 1.25, { trail: 1, reel: 0.9 + reelTurns(27 * 0.5) * 0.2 }, "sine.out");
  keyFigure(tl, { at: t.metres, hideAt: t.etau - 0.15, value: 27, count: 0.12, unit: "mètres de tuyau", kicker: "Dans la nacelle", tone: "veille" });
  const tBasket = t.coeur - 0.12;
  path([
    [tHose, HOSE_ALL],
    [t.etau, { tx: -300, ty: 100, d: 1150, az: 80, el: -3.5, shift: -40 }],
    [tBasket, { tx: -60, ty: 20, d: 650, az: 78, el: -4, shift: 20 }],
  ]);
  st(t.etau, tBasket - t.etau, { fx: 35, fy: 0, fz: 0, fs: 300, turb: 0.1 }, "sine.inOut");
  // « le cœur : le panier » — cut on the basket, from behind, on its halo
  const BASKET_B = { ...VIEW.basket, az: 82, el: -2, d: 245 };
  cut(tBasket, null, VIEW.basket, { litHose: 0, litBasket: 1, ring: 1, alarm: 0, turb: 0, fs: 150 });
  path([
    [tBasket, VIEW.basket],
    [t.toprincipe, BASKET_B],
  ]);
  D.chip("chip-coeur", null, 96, 470, t.coeur - 0.12, t.toprincipe - 0.14);
  punch(t.panier, 0.06, { hold: 0.18, down: 0.45 });

  /* ───────────── « Qui le tient ? Personne : l'air le tire en arrière, comme un parachute, et tend le tuyau. » ───────────── */
  const tWalk = t.alors - 0.12;
  cut(t.toprincipe, null, VIEW.principle, {
    ...BASE, cowl: 0, gap: 9, below: 60, turb: 0.15, slack: 0.55, ring: 0, litBasket: 0, mood: 0, knots: 0, clock: -9,
    fx: 35, fy: 0, fz: 0, fs: 150,
  });
  path([
    [t.toprincipe, VIEW.principle],
    [t.air, { az: 20, d: 430 }],
    [t.tend, { az: 12, el: 6, d: 425 }],
    [tWalk, { az: 9, el: 7, d: 420 }],
  ]);
  st(t.air - 0.1, 0.5, { air: 1 }, "sine.out");
  st(t.parachute - 0.12, 0.3, { para: 1 }, "sine.out");
  st(t.tend - 0.2, 0.3, { para: 0 }, "sine.inOut");
  st(t.tend - 0.08, 0.45, { slack: 0 }, "power2.out");
  const cHose = label({ title: "Tuyau", x: 140, y: 500, tone: "system", anchor: A.hoseMid });
  cHose.show(tl, t.tend - 0.1);
  cHose.hide(tl, tWalk - 0.22);

  /* ───────────── « Alors il suffit de le rattraper à environ deux nœuds : la vitesse d'un piéton. » — at 1 m/s ───────────── */
  const walkDur = t.torepos - tWalk;
  cut(tWalk, null, WALK, { air: 0, para: 0, slack: 0, gap: 4.6, below: 25, walker: 0, walk: 0, knots: 2, turb: 0.2, fx: 150, fy: -60, fz: -60, fs: 600 });
  st(tWalk, walkDur, { gap: 4.6 - walkDur, walk: walkDur }, "none"); // ≈ 1 m/s: two knots
  path([
    [tWalk, WALK],
    [t.noeuds, { az: 235, d: 1470 }],
    [t.torepos, { az: 232, el: 9, d: 1450 }],
  ]);
  st(t.noeuds + 0.1, 0.45, { walker: 1 }, "sine.out");
  keyFigure(tl, { at: t.noeuds, hideAt: t.torepos - 0.1, value: 2, prefix: "≈ ", unit: "nœuds", kicker: "Pour le rattraper", tone: "veille" });
  D.chip("chip-pieton", world.rafale.A.walker, 40, -40, t.pieton - 0.12, t.torepos - 0.14);
  punch(t.pieton, 0.05, { hold: 0.12, down: 0.3 });

  /* ───────────── « Tuyau sorti, le panier attend dans le vent, valve fermée. » ───────────── */
  cut(t.torepos, null, VIEW.rear, {
    ...BASE, gap: 9, below: 60, walker: 0, turb: 0.35, ring: 0, alarm: 0, knots: 0, slack: 0, mood: 0, clock: -9,
    fx: 35, fy: 0, fz: 0, fs: 200,
  });
  const tBrake = t.lenrouleur - 0.12;
  path([
    [t.torepos, VIEW.rear],
    [t.valve, { az: 88, el: 10, d: 610 }],
    [tBrake, { az: 85, el: 9, d: 595 }],
  ]);
  st(t.valve - 0.1, 0.3, { ring: 1 }, "sine.out");
  D.chip("chip-attend", null, 96, 470, t.valve - 0.12, tBrake - 0.14);

  /* ───────────── « L'enrouleur, freiné, guette le moindre mou. » — the brake clamps ───────────── */
  const tRear = t.et - 0.12;
  cut(tBrake, null, { ...VIEW.reel, d: 300 }, { cowl: 1, litReel: 1, brake: 0, reel: 0.9, ring: 0, fx: PX + POD.reel.at[0], fy: PY, fz: PZ, fs: 150 });
  path([
    [tBrake, { ...VIEW.reel, d: 300 }],
    [t.freine, { az: -28, el: 13, d: 285 }],
    [tRear, { az: -34, el: 15, d: 270 }],
  ]);
  st(t.freine - 0.12, 0.25, { brake: 1 }, "power3.out");
  st(t.mou - 0.04, 0.1, { reel: 0.92 }, "power2.out");
  st(t.mou + 0.06, 0.3, { reel: 0.9 }, "sine.inOut");
  D.chip("chip-frein", null, 96, 470, t.freine - 0.12, tRear - 0.14);

  /* ───────────── « Et ta perche arrive… derrière. » — from behind and below ───────────── */
  cut(tRear, null, REAR_IN, {
    cowl: 0, litReel: 0, gap: 4.4, below: 45, turb: 0.35, ring: 1, alarm: 0, knots: 2, fx: 35, fy: 0, fz: 0, fs: 200, // gap 8: the probe off frame (45.5)
  });
  path([
    [tRear, REAR_IN],
    [t.tozero, { az: 115, el: 11, d: 1420 }],
  ]);
  st(tRear, t.tozero - tRear, { gap: 3.5, below: 25 }, "sine.out");
  st(t.derriere - 0.1, 0.3, { mood: 1, clock: -6 }, "sine.inOut");
  punch(t.derriere, 0.06, { hold: 0.14, down: 0.4 });
}
