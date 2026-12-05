// 01 · MENACE — accroche, promesse, scene: from the first frame to « Alors… » (tobench). Two cuts, and three moves
// that never stop (D.path): Merwan's « le buzz » wants a new picture every 2 to 3 s through the threat, and the
// camera never sits still.
//
// THE HOOK (0 → 4). POSE0 / FIRST: under your bag, low, the two bornes already red on both sides. You walk; the camera
// walks with you at the bag's height (tz = walk), the bornes slide past the edges. On « sonne » you stop dead between
// them (punch). « Et tu as tout payé » : the camera climbs along you, the receipt rises out of your pocket.
// THE PROMISE (4 → 10.2). Without a cut the camera pulls back to the whole gate, three-quarter from inside: the left
// borne breathes (`emit`), on « appelé » ONE salvo crosses the passage and your bag, on « répondu » the green echo
// leaves the bag for the right borne. A cut on « Mais » (we follow the echo back to its source): the bag close, its
// window open, and on « pourquoi » the tag under the box is ringed in signal (`blame`).
// THE SCENE (10.2 → 18.73). A cut on « Tout » : from the street, long lens, you frozen between the two red bornes, the
// queue behind you turning its heads; the guard steps in from the LEFT. On « Ce qui a répondu » a cut into the bag,
// window shut, and the camera closes in; on « Trouve-le » the window opens; on
// « Sous une boîte… » it slides under the box, through the bag's floor, onto the tag, lit from below, on « étiquette ».
// Act 2 cuts to the bench from VIEW.tagBag (the tag at the same place of the picture).
//
// The alarm never stops in this act: every cut gives `alarm: 1` back (STAGED resets it), the header's clock stays red.
import { setAct } from "@kit/overlay.js";
import { SET, STAGED, POSE0, VIEW, LOOK } from "./world.js";

const CLOSE = { dof: LOOK.dof };
// « Mais pourquoi toi ? » : the bag close from INSIDE-left (the echo's source), its X-ray window (face −x) and the
// tag under the box; the bag of the scene is seen from outside (VIEW.bagDive, az 210): two different angles
const BAGIN = { tx: -8, ty: 40, tz: -6, d: 125, az: -28, el: -28, fov: 40, shift: 0, side: 0, roll: 0, drift: 0, ...CLOSE };
// the gate whole, three-quarter from inside, closer than VIEW.gateWide: both bornes and you, 70 % of the width
// « Tout le magasin se retourne » : VIEW.faceIn aimed at the gate itself and straight from the street (az 176): you
// between the two red bornes in the middle of the picture, the queue right behind you (faceIn aims 5 m into the store
// and puts the gate off-centre)
const FACE = { ...VIEW.faceIn, tx: 0, ty: 105, tz: 60, d: 1500, az: 176, el: 6, fov: 22 };
// « Ce qui a répondu est dans ton sac » : VIEW.bagDive from further (at d 92 the bag fills the frame, a beige mass)
const BAGOUT = { ...VIEW.bagDive, ty: 50, d: 200, az: 204, el: -10 };
// « une étiquette » : under the bag's floor, the tag lit from below, a little further than VIEW.tagBag (the path lands on it)
const TAGIN = { ...VIEW.tagBag, az: 216, d: 23 };
const GATE3Q = { tx: -6, ty: 62, tz: -4, d: 350, az: -32, el: -2, fov: 42, shift: 0, dof: 0 };
// « Et tu as tout payé » : at the pocket the receipt rises from (you stopped at walk −8)
const PAY = { ...POSE0, tx: 8, ty: 113, tz: -8, d: 122, az: -19, el: -6, fov: 44, shift: -70 };
const FIRST_PEEK = 0.65; // FIRST.peek: the bag's window as the hook left it

export default function acte1({ D, world }) {
  const { tl, st, path, punch, chip } = D;
  const t = D.times({
    choc: "choc", pay: "pay", et: "accroche:Et", portique: "promesse:Le", call: "call", answer: "answer", why: "why", mais: "promesse:Mais",
    toscene: "toscene", turn: "turn", guardAt: "guardAt", ce: "scene:Ce", find: "find", sous: "scene:Sous",
    boxword: "boxword", tagword: "tagword", tobench: "tobench",
  });
  const MAG = world.magasin.A;
  const GA = world.portique.A;
  const TAG = world.hero.A;
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });
  const shop = (more) => ({ ...STAGED, walk: -8, fz: -8, alarm: 1, vib: FIRST_VIB, ...more }); // a cut in the store: the alarm still rings

  /* ═════════════ THE HOOK : « Ton sac passe. Le portique sonne. Et tu as tout payé. » ═════════════ */
  // you walk at a steady pace (the loop of fin.js comes in at this same pace), then stop dead between the bornes
  const brake = t.choc - 0.52; // the last stride
  st(0, brake, { walk: 20, fz: 20 }, "none");
  st(brake, 0.9, { walk: -8, fz: -8 }, "power2.out");
  // the camera walks behind the bag, slower than you: the bag pulls away from it from frame 1 (≈ 35 cm ahead at 0.9 s)
  // while the camera turns round it, then catches up as you stop (retouche 04/12: the first half-second measured 2.1,
  // the camera glued to the bag)
  path([
    [0, POSE0],
    [0.9, { tz: 96, az: -13, el: -15 }],
    [t.choc + 0.38, { tz: -8, az: -17, el: -13 }],
    [t.et - 0.06, { az: -18, el: -12.5 }],
  ]);
  punch(t.choc, 0.06);
  // « Et tu as tout payé » : a cut on « Et », up at the pocket the receipt rises from, pushing in slowly (the climb
  // along you in 1.2 s was heurté at 3.1)
  D.cut(t.et - 0.06, SET.STORE, PAY, shop({ peek: FIRST_PEEK }));
  path([
    [t.et - 0.06, PAY],
    [t.portique - 0.1, { az: -27, d: 108, ty: 111 }],
  ]);
  st(t.pay - 0.2, 0.6, { receipt: 1 }, "power2.out");

  /* ═════════════ THE PROMISE ═════════════ */
  // « Le portique ne cherche pas un voleur » : a cut on « Le portique » to the whole gate, three-quarter from inside,
  // the two red bornes in the picture (the pull-back from your bust only reached them at 5.8 s)
  D.cut(t.portique - 0.1, SET.STORE, { ...GATE3Q, az: -24, d: 390 }, shop({ peek: FIRST_PEEK, receipt: 1 }));
  path([
    [t.portique - 0.1, { ...GATE3Q, az: -24, d: 390 }],
    [t.call - 0.6, GATE3Q],
    // « Il a appelé… » / « …et ton sac a répondu »: on round toward the listening borne, the echo's way
    [t.answer - 0.3, { az: -40, d: 335, tx: 0 }],
    [t.mais - 0.1, { az: -47, d: 315, tx: 6, el: -1 }],
  ]);
  st(t.portique + 0.05, 0.6, { emit: 0.6 }, "sine.inOut"); // the left borne breathes
  st(t.call - 0.3, 0.9, { salve: 1 }, "none"); // ONE salvo crosses the passage and your bag
  chip("chip-appel", GA.emitTop, 0, -70, t.call - 0.1, t.answer - 0.3);
  st(t.answer - 0.2, 0.8, { echo: 1 }, "none"); // the green echo, from the bag to the right borne
  st(t.answer + 0.1, 0.3, { listen: 1 }, "power2.out");
  chip("chip-repond", MAG.bag, -240, 0, t.answer - 0.1, t.mais - 0.24);

  // « Mais pourquoi toi ? » : a cut, the bag close, its window open; on « pourquoi » the tag is the accused
  D.cut(t.mais - 0.1, SET.STORE, BAGIN, shop({ peek: 0.8 }));
  path([
    [t.mais - 0.1, BAGIN],
    [t.toscene, { az: -38, el: -24, d: 108 }],
  ]);
  st(t.why - 0.1, 0.25, { blame: 1 }, "power2.out");
  punch(t.why, 0.06);

  /* ═════════════ THE SCENE ═════════════ */
  // « Tout le magasin se retourne » : from the street, you frozen between the red bornes, the queue behind you
  D.cut(t.toscene, SET.STORE, FACE, shop({}));
  st(t.turn - 0.3, 1.1, { crowd: 1 }, "sine.inOut");
  punch(t.turn, 0.05);
  // « Le vigile s'avance » : two steps from the door, in from the left
  st(t.guardAt, 1.0, { guard: 1 }, "sine.inOut");
  chip("chip-vigile", MAG.guard, 0, -80, t.guardAt + 0.15, t.ce - 0.3);
  // « Ce qui a répondu est dans ton sac » : a cut into the bag (a dive from the street brushed the left borne's red
  // light), its window shut; « Trouve-le avant lui » the window opens; « Sous une boîte… une étiquette » under the box,
  // through the bag's floor, onto the tag
  path([
    [t.toscene, FACE],
    [t.guardAt - 0.3, { az: 179, el: 5.5, d: 1380 }],
    [t.ce - 0.15, { az: 182, el: 5, d: 1270 }],
  ]);
  D.cut(t.ce - 0.15, SET.STORE, BAGOUT, shop({ crowd: 1, guard: 1 }));
  path([
    [t.ce - 0.15, BAGOUT],
    [t.find - 0.1, { ty: 44, az: 211, el: -16, d: 165 }],
    [t.sous, { ty: 42, az: 214, el: -18, d: 150 }],
    [t.boxword + 0.1, { az: 215, el: -19, d: 128 }],
    [t.tagword - 0.2, { az: 216, el: -20, d: 118 }],
  ]);
  // « …une étiquette » : a cut under the bag's floor, onto the tag lit from below (the dive at 162 °/s was a cut)
  D.cut(t.tagword - 0.2, SET.STORE, TAGIN, shop({ crowd: 1, guard: 1, peek: 1 }));
  path([
    [t.tagword - 0.2, TAGIN],
    [t.tagword + 0.4, { az: 222, d: 19 }],
    [t.tobench, VIEW.tagBag],
  ]);
  st(t.find - 0.1, 0.5, { peek: 0.8 }, "power2.out");
  punch(t.find, 0.06);
  st(t.boxword, 0.5, { peek: 1 }, "sine.inOut"); // the bag's floor clears before the cut under it
  chip("chip-boite", MAG.box, -230, 0, t.boxword - 0.15, t.boxword + 0.34);
  st(t.tagword - 0.1, 0.3, { litShell: 1 }, "power2.out");
  chip("chip-etiquette", TAG.coque, 0, 230, t.tagword + 0.1, t.tobench - 0.15);
}

const FIRST_VIB = 0.25; // the lamelle trembles all through the act (FIRST.vib): the header keeps « 58 000/s »
