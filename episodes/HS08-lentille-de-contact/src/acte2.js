// 02 · L'USINE — ouvre → relance. The lens opens on the bench (the L08's c1), then the line (the L08's c4 and c5), re-framed.
//   ouvre    « Alors… on l'ouvre. » — the lens whole on its pool; it opens on « on » (explode: front up, back down, the ring)
//   eclate   « elle naît entre deux coques de plastique » — the two shells in section (BC hanging over FC), empty;
//            « Dans la creuse, une goutte : 60 microlitres » — the drop lets go from the needle and lands in the cup (#fig)
//   bulle    « Le vrai danger, ici, c'est l'air » — BC comes down in the open air; « Une seule bulle… trouée » — the gap
//            between the shells, the bubble (signal), the front of the cure reaches it: the hole (fil « bulle »)
//   vide     the vacuum bell comes down, the air is pumped (« < 1 % » in the header); « le liquide s'étale… sans une bulle »
//            — in section, BC seats, the liquid spreads to the rim, the ring of surplus: PAID
//   uv       the pallets ride into the UV tunnel, the tubes light on « ultraviolette »; « le fige » — the miniature: the lens
//            setting between its shells, the front from the centre to the edge
//   relance  the inspection station, the eight cameras come down on « passe devant »; « un œil qui ne pardonne rien » — the
//            camera's objective from below
// NEVER here: why the oxygen stops the gel (`block`, the net), the nitrogen named, the quartz « autre méthode ».
import * as THREE from "three";
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, AT, ITEM, KIND, VIEW, ST, DY, VX, VZ, SX, SZ, LB, STEP } from "./world.js";

const F = (t) => Math.round(t * 30) / 30; // a cut on a frame
/** The line, every place-to-place cut: the hero pallet at a station, the header said. */
const LINE0 = { ...AT.usine, ride: 0, rideAt: 0, mood: 0, oxyOn: 0, oxyBad: 0, tempOn: 0, onEye: 0, finger: 0, face: 0 };

export default function acte2({ D, world, co }) {
  const { tl, st, now, cut, path, punch } = D;
  const t = D.times({
    ouvre: "ouvre", explode: "explode", eclate: "eclate", deux: "eclate:deux", coques: "eclate:coques", plastique: "eclate:plastique",
    dans: "eclate:dans", creuse: "eclate:creuse", goutte: "eclate:goutte", n60: "eclate:60", microlitres: "eclate:microlitres",
    liquide: "eclate:liquide", clair: "eclate:clair",
    bulle: "bulle", danger: "bulle:danger", air: "bulle:l'air", une: "bulle:une", bulleW: "bulle:bulle", trouee: "bulle:trouée",
    vide: "vide", descend: "vide:descend", videW: "vide:vide", reste: "vide:reste", centieme: "vide:centième", et: "vide:et",
    etale: "vide:s'étale", sansBulle: "vide:bulle", videEnd: "vide$",
    uv: "uv", tunnel: "uv:tunnel", ultra: "uv:ultraviolette", fige: "uv:fige", solide: "uv:solide",
    relance: "relance", quitter: "relance:quitter", lentilleR: "relance:lentille", passe: "relance:passe", oeil: "relance:œil", rien: "relance:rien", test: "test",
    eclairee: "test:éclairée",
  });
  const LA = world.lentille.A;
  const MA = world.machines.A;
  /** A label of the frame (« tout montrer, tout nommer »): one at a time, gone before the next cut. */
  const lab = (title, sub, anchor, x, y, from, to, tone) => co.add({ title, sub, anchor, x, y, align: "start", tone }).show(tl, from).hide(tl, to - 0.24);
  const vFC = new THREE.Vector3(VX + 9, DY + 5, VZ); //         the hollow shell (FC), its rim
  const vGap = new THREE.Vector3(VX + 3, DY + 5.2, VZ); //       the liquid between the shells

  /* ouvre — « Alors… on l'ouvre. » : the lens whole on its pool (acte1 ends on its centre in section, beside the paper) */
  const oAt = F(t.ouvre - 0.12);
  setAct(tl, 2, oAt);
  const LN0 = { ...VIEW.lens };
  cut(oAt, SET.BANC, LN0, AT.banc(ITEM.LENS, { kind: KIND.SOFT, explode: 0, named: 0, cut: 0, dry: 0, crack: 0, mood: 0, oxyOn: 0, step: STEP.LENS }));
  st(t.explode, 0.7, { explode: 1 }, "power3.out"); //                    « on » : it opens (front up, back down, the ring out)
  const eAt = F(t.eclate - 0.14);
  path([
    [oAt, LN0],
    [t.explode, { d: 54, az: -33 }], //                                   nothing moves through « Alors… » but the slow drift
    [eAt, { ...VIEW.exploded }],
  ]);

  /* eclate — « Le plus souvent, elle naît entre deux coques de plastique. » : the two shells in section, empty */
  const SH0 = { ...VIEW.shells };
  cut(eAt, SET.USINE, SH0, { ...LINE0, along: ST.vac.x, fc: 1, bc: 1, close: 0.5, dose: 0, cut: 1, bubble: 0, cure: 0, bell: 0, vac: 0, nozzle: 0, uv: 0, n2: 0, step: STEP.MOULDS, ...LB(VX, DY + 30, VZ, 400) }, { fade: 0.15 });
  const dAt = F(t.dans - 0.12);
  path([
    [eAt, SH0],
    [t.coques, { d: 88, az: -18 }],
    [dAt, { d: 78, az: -30, el: 9 }],
  ]);
  lab("La coque bombée", "", new THREE.Vector3(VX + 9, DY + 34, VZ), 96, 470, t.deux - 0.1, dAt);
  lab("La coque creuse", "", vFC, 96, 1060, t.coques - 0.05, dAt);
  st(eAt + 0.1, dAt - eAt - 0.2, { close: 0.62 }, "sine.inOut"); //          the domed shell creeps down over the hollow one

  /* « Dans la creuse, une goutte : 60 microlitres d'un liquide clair. » : the drop lets go and lands in the cup */
  const DR0 = { ...VIEW.drop, d: 70 };
  cut(dAt, null, DR0, { along: ST.dose.x, bc: 0, close: 0, dose: 0.14, nozzle: 1, cut: 0, step: STEP.DROP, ...LB(VX - 1600, DY + 30, VZ, 300) });
  const tLand = D.at("eclate:goutte$") + 0.02; //                         it lands at the end of « goutte » (the sound « goutte-dose »)
  const tGo = tLand - 0.55; //                                           …let go just before the word, falling into the frame
  st(tGo, tLand - tGo, { dose: 0.72 }, "none");
  st(tLand, 1.1, { dose: 1 }, "power1.out"); //                          it settles, a lens of liquid
  st(tLand + 0.4, 1.0, { nozzle: 0 }, "power2.inOut"); //                the needles go back up
  const bAt = F(t.bulle - 0.14);
  path([
    [dAt, DR0],
    [tLand, { d: 62, el: 30 }], //                                       the cup waits, the drop falls into it
    [t.liquide, { ty: DY + 8, d: 52, el: 36 }], //                       then the camera rises over the rim: the liquid in the cup,
    [bAt, { ty: DY + 9, d: 48, el: 40 }], //                             low in the frame under the figure
  ]);
  keyFigure(tl, { at: t.n60, hideAt: bAt - 0.1, value: 60, count: 0, unit: "microlitres", kicker: "Une goutte", tone: "ink" });

  /* bulle — « Le vrai danger, ici, c'est l'air. » : in section, the domed shell comes down in the open air */
  const MC0 = { ...VIEW.mouldCut, ty: DY + 14, d: 72, el: 8 };
  cut(bAt, null, MC0, { along: ST.vac.x, fc: 1, bc: 1, dose: 1, close: 0.3, cut: 1, bubble: 0, cure: 0, nozzle: 0, step: STEP.DROP, ...LB(VX, DY, VZ, 400) }, { fade: 0.15 });
  st(t.danger - 0.05, 0.35, { mood: 1 }, "power2.out"); //              « danger » : the rim turns signal
  st(t.danger + 0.2, t.une - 0.2 - (t.danger + 0.2), { close: 0.6 }, "sine.inOut");
  const b2 = F(t.une - 0.12);
  path([
    [bAt, MC0],
    [t.air, { ty: DY + 11, d: 60, az: -4 }],
    [b2, { ty: DY + 9, d: 54, az: -6 }],
  ]);

  /* « Une seule bulle prise entre les coques… et ta lentille naît trouée. » : the gap, the bubble, the hole */
  const BB = { ...VIEW.gap };
  cut(b2, null, BB, {});
  st(b2 + 0.02, 0.5, { close: 1 }, "power2.out");
  st(t.bulleW - 0.18, 0.4, { bubble: 1 }, "power2.out"); //              the bubble (signal)
  punch(t.bulleW, 0.06);
  st(t.trouee - 0.35, 0.75, { cure: 1 }, "sine.inOut"); //               the front reaches the bubble on « trouée »: the hole
  const vAt = F(t.vide - 0.14);
  path([
    [b2, BB],
    [t.bulleW, { d: 19, az: -14 }],
    [t.trouee, { d: 17, az: -17 }],
    [vAt, { d: 16, az: -18 }],
  ]);
  lab("Une bulle d'air", "la lentille naît trouée", LA.bubble, 96, 520, t.bulleW + 0.05, vAt, "danger");

  /* vide — « La deuxième coque descend sous vide : il reste moins d'un centième de l'air ambiant. » : the bell */
  const VAC = { ...VIEW.vac };
  cut(vAt, null, VAC, { bubble: 0, cure: 0, close: 0, bell: 0, vac: 0, mood: 0, ...LB(VX, DY + 60, VZ, 900) });
  st(vAt + 0.05, 0.85, { bell: 1 }, "power2.inOut"); //                 the bells come down and seal
  st(t.videW - 0.3, 1.4, { vac: 1 }, "sine.inOut"); //                    the air pumped out
  st(t.reste - 0.1, 1.8, { close: 0.4 }, "sine.inOut"); //               BC comes down inside the bell, to the drop
  now(t.centieme - 0.12, { oxyOn: 1, oxy: 0.9, oxyBad: 0 }); //           the header: « Oxygène < 1 % »
  const v2 = F(t.et - 0.14);
  path([
    [vAt, VAC],
    [t.descend, { d: 300, az: -28 }],
    [t.centieme, { d: 270, az: -26 }],
    [v2, { d: 250, az: -25 }],
  ]);
  lab("La cloche à vide", "l'air est pompé", MA.bellRim, 96, 520, t.videW - 0.1, v2);

  /* « Et le liquide s'étale… sans une bulle. » : in section, BC seats, the liquid spreads, the ring of surplus — PAID */
  const MC2 = { ...VIEW.mouldCut };
  cut(v2, null, MC2, { ...LB(VX, DY, VZ, 400) });
  st(v2 + 0.1, t.videEnd + 0.03 - (v2 + 0.1), { close: 1 }, "sine.inOut"); // it seats in the breath after « bulle » (« moules-ferment »)
  const uAt = F(t.uv - 0.14);
  path([
    [v2, MC2],
    [t.etale, { d: 34, az: -4 }],
    [t.sansBulle, { d: 30, az: -8, el: 4 }],
    [uAt, { d: 29, az: -9 }],
  ]);
  lab("Le liquide", "s'étale, sans une bulle", vGap, 96, 520, t.etale + 0.1, uAt, "system");
  punch(t.sansBulle, 0.05, { up: 0.07, hold: 0.14, down: 0.35 });
  now(uAt - 0.05, { oxyOn: 0 });

  /* uv — « Puis un tunnel de lumière ultraviolette » : the pallets ride into the tunnel, the tubes light */
  const TU = { ...VIEW.tunnel };
  cut(uAt, null, TU, { along: ST.uv.x - 2100, cut: 0, close: 1, cure: 0, uv: 0, n2: 1, bell: 0, vac: 0, oxyOn: 0, step: STEP.LIGHT, ...LB(ST.uv.x, 900, 0, 6000) }, { fade: 0.2 });
  const u2 = F(t.fige - 0.25); //                                    « le fige »
  st(uAt, u2 - 0.1 - uAt, { along: ST.uv.x }, "power1.inOut");
  st(uAt + 0.04, 0.45, { uv: 1 }, "power2.out"); //                        the tubes light as we cut in, in the breath (« tunnel-uv »)
  path([
    [uAt, TU],
    [t.ultra, { tx: ST.uv.x - 1300, d: 2300 }],
    [u2, { tx: ST.uv.x - 1100, d: 2150 }],
  ]);
  lab("Le tunnel ultraviolet", "", MA.uvLamp, 96, 520, t.tunnel - 0.05, u2, "system");

  /* « le fige : le liquide devient solide. » : the miniature — the lens setting between its shells */
  const UH = { ...VIEW.uvHero };
  cut(u2, null, UH, { along: ST.uv.x, cut: 1, cure: 0, uv: 1, n2: 1, ...LB(ST.uv.x - 420, DY, -140, 400) }, { fade: 0.15 });
  st(u2 + 0.1, t.solide + 0.1 - (u2 + 0.1), { cure: 1 }, "sine.inOut"); // the front from the centre to the edge
  const rAt = F(t.relance - 0.14);
  path([
    [u2, UH],
    [t.solide, { d: 26, az: 4 }],
    [rAt, { d: 25, az: 3 }],
  ]);
  punch(t.solide, 0.05, { up: 0.07, hold: 0.12, down: 0.3 });

  /* relance — « Mais avant de quitter l'usine, chaque lentille passe devant… » : the inspection station */
  const RIG = { ...VIEW.scanRig };
  const SCAN = { ...LINE0, fc: 1, bc: 0, close: 1, dose: 1, cure: 1, demold: 1, swell: 1, scan: 0, dark: 0, defect: 0, reject: 0, sample: 0, bath: 0, uv: 0, n2: 0, cut: 0, step: STEP.CONTROL };
  cut(rAt, null, RIG, { ...SCAN, along: ST.scan.x - 900, ...LB(ST.scan.x, 900, 0, 2500) }, { fade: 0.2 });
  st(rAt, 2.3, { along: ST.scan.x }, "power2.out"); //               one pallet pitch: the next lenses under the cameras
  st(t.passe - 0.2, 1.3, { scan: 1 }, "power2.inOut"); //                 « passe devant » : the cameras come down
  const r2 = F(t.oeil - 0.14);
  path([
    [rAt, RIG],
    [t.lentilleR, { tx: ST.scan.x - 200, d: 1250 }],
    [r2, { tx: SX - 60, ty: 1040, d: 1000, el: 18 }],
  ]);
  lab("Les caméras de contrôle", "", MA.camLens, 96, 520, t.lentilleR - 0.1, r2);

  /* « …un œil qui ne pardonne rien. » — and the test's first words, « Une caméra. » : the camera's objective from below */
  const OBJ = { ...VIEW.objective };
  cut(r2, null, OBJ, { along: ST.scan.x, scan: 1, dark: 0, ...LB(SX, DY, SZ, 600) });
  const tAt = F(t.eclairee - 0.14); //                                    acte3 cuts on « Éclairée de biais »
  path([
    [r2, OBJ],
    [t.rien, { d: 108, az: -22, el: -32 }],
    [t.test, { d: 100, az: -20, el: -33 }],
    [tAt, { d: 94, az: -19, el: -34 }],
  ]);
  punch(t.rien, 0.05, { up: 0.07, hold: 0.14, down: 0.35 });
  void SZ;
}
