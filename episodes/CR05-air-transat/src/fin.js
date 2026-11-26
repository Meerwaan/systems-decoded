// CR05 — fin.js · comment → boucle (tocta → end). Cuts in at `tocta` on the very frame of the two camps (acte1's « Vidé par une
// fuite… ou ta procédure ? »); hands the film back to its first frame (POSE0, FIRST) on the last frame.
//   comment   cut on « Alors, vidé par la fuite… »: the plane from above, front-left, the night, skins opened — acte1's frame. « fuite »
//             the red trail aft of the right nacelle (circle, « la fuite ? »); « procédure » the crossfeed valve and its line go red
//             instead (circle, « ta procédure ? »); « Les deux. » the trail comes back WITH the red valve: the left wing's fuel runs
//             through the valve and out of the crack — both labels, one circle round the whole path, punch. ONE path on through
//             « Mais crossfeed fermé »: the camera glides down to the valve, it shuts and heals red → green (`depuis`: the light
//             whitens), the trail dies; « tu arrivais avec près de 4 tonnes »: the camera slides out along the left wing, its fuel
//             goes green (chip-quatre); « un moteur en marche »: the left engine lights up and spins (« moteur gauche »)
//             cut on « Toi, en commentaire »: the two screens as they were at 05:33, « ADV » pulsing white, nothing else; the camera
//             leans in on the message; the duel (« J'ouvre le crossfeed » / « Je cherche une fuite »), no answer lit
//   abo       cut on « Abonne-toi »: the plane from above, both engines dead, gliding low under the next file's panel; one slow
//             orbit toward its left side (the side of the first frame)
//   boucle    cut on « Comme cette nuit où… »: a hair closer than POSE0, the left engine still running down; the camera eases back
//             at acte1's own speed and the fan slows at its own rate — both land on POSE0 / FIRST on the last frame
import * as THREE from "three";
import { duelCall, nextFile } from "@kit/blocks.js";
import { feutre } from "@kit/reconstitution.js";
import { FIRST, POSE0, VIEW, STAGED, SET, FUEL, CULPRIT, AT, around } from "./world.js";

export default function fin({ D, world, co }) {
  const { tl, st, cut, path, shot, punch, chip } = D;
  const t = D.times({
    tocta: "tocta", fuite: "comment:fuite", proc: "comment:procédure", les: "comment:Les", mais: "comment:Mais", crossfeed: "comment:crossfeed",
    ferme: "comment:fermé", arrivais: "comment:arrivais", tonnes: "comment:tonnes", moteur: "comment:moteur", marche: "comment:marche",
    toi: "comment:Toi", commentaire: "comment:commentaire", message: "comment:message", deseq: "comment:déséquilibre",
    ouvres: "comment:ouvres", cherches: "comment:cherches", fuite2: "comment:fuite#2",
    toabo: "toabo", lache: "abo:lâché", toloop: "toloop", rewind: "rewind",
  });
  const A = world.avion.A;
  const tag = (title, anchor, from, to, o = {}) => co.add({ title, anchor, x: 96, y: 486, align: "start", ...o }).show(tl, from).hide(tl, to);

  const c1 = t.tocta; //       cut: the two camps (acte1's frame)
  const c2 = t.toi - 0.12; //  cut: the two screens, ADV
  const c3 = t.toabo; //       cut: the plane gliding, under the next file
  const c4 = t.toloop; //      cut: the first frame's engine

  /* ── « Alors, vidé par la fuite… ou par ta procédure ? Les deux. » — acte1's frame of the two camps ── */
  const CAMPS = around([-220, -200, -420], 9500, -60, 56, { fov: 34 }); // = acte1 FUITE
  cut(c1, SET.CIEL, CAMPS, {
    ...FIRST, ...STAGED.nuit, ahead: 0.985, engL: 0, engR: 0, fuelL: FUEL.kept[0], fuelR: 0, xfeed: 1, pumpsR: 0, wingcut: 1, bodycut: 1,
    cowl: 0, crack: 1, leak: 0, culprit: CULPRIT.pipes, fault: 0, ok: 0, depuis: 0, glide: 0, jauge: 0,
  });
  st(c1, c2 - c1, { ahead: 0.965 }, "none"); // it flies: the sea slides
  // « fuite »: the trail aft of the right nacelle
  st(t.fuite, 0.5, { leak: 0.85, fault: 1 }, "power2.out");
  feutre(D, { id: "ff-fuite", anchor: A.jet, w: 260, h: 200, from: t.fuite, to: t.proc - 0.1, seed: 11 });
  tag("la fuite ?", A.jet, t.fuite, t.proc - 0.1, { tone: "danger" });
  // « procédure »: the valve and its line instead
  D.now(t.proc, { culprit: CULPRIT.xfeed });
  st(t.proc, 0.35, { leak: 0 }, "power1.in");
  feutre(D, { id: "ff-xfeed", anchor: A.xfeed, w: 220, h: 170, from: t.proc, to: t.les - 0.08, seed: 12 });
  tag("ta procédure ?", A.xfeed, t.proc + 0.05, t.les - 0.08, { tone: "danger" });
  // « Les deux. »: the trail back with the red valve — the left wing runs through the valve into the crack; one circle round it all
  st(t.les, 0.4, { leak: 1 }, "power2.out");
  const PATH = new THREE.Vector3((AT.xfeed[0] - 150) / 2, (AT.xfeed[1] - 448) / 2, (AT.xfeed[2] - 960) / 2); // the valve → the jet
  feutre(D, { id: "ff-deux", anchor: PATH, w: 520, h: 330, from: t.les, to: t.mais - 0.1, seed: 13 });
  tag("la fuite", A.jet, t.les + 0.04, t.mais - 0.1, { tone: "danger", x: 984, y: 600, align: "end" });
  tag("ta procédure", A.xfeed, t.les + 0.04, t.mais - 0.1, { tone: "danger" });
  punch(t.les + 0.09, 0.06, { hold: 0.18, down: 0.45 });

  /* ── « Mais crossfeed fermé, dit l'enquête, tu arrivais avec près de 4 tonnes et un moteur en marche. » ── */
  // retouche 22/11 — three still shots, each subject large and sharp (the dive to the valve read 12 %, blurred): cut on « crossfeed »
  // to the valve close (it shuts, red → green, the light whitens), cut on « arrivais » to the left wing from above (its fuel green),
  // cut on « moteur » to the left engine from the front (its fan starts on « marche »)
  const cV = t.crossfeed - 0.07, cW = t.arrivais - 0.12, cE = t.moteur - 0.12; // cV: after the « Les deux » labels are gone (0.24 s)
  const VAN = { ...VIEW.vanne, d: 800, az: -48, el: 57 }; //                        the valve and its handle ≈ 40 %
  const AILE = around([-260, -230, 360], 6800, -46, 52, { fov: 34 }); //            the left wing from above, its tank opened
  const MOT = around(AT.engL, 3300, -58, 12, { fov: 30, side: -50 }); //           the left intake ≈ 45 %, under chip-quatre
  cut(cV, null, VAN);
  shot(cV, cW - cV, { ...VAN, d: 720, az: -44, el: 58 }, "sine.out");
  cut(cW, null, AILE);
  shot(cW, cE - cW, { ...AILE, tx: -290, ty: -255, tz: 560, d: 6500, az: -42, el: 50 }, "sine.inOut");
  cut(cE, null, MOT);
  shot(cE, c2 - cE, { ...MOT, d: 3050, az: -61, el: 11 }, "sine.out");
  st(t.ferme - 0.04, 0.5, { xfeed: 0 }, "power2.inOut");
  st(t.ferme - 0.15, 1.0, { depuis: 1 }, "sine.inOut"); // the valve goes green as it shuts (heal past 0.5)
  st(t.ferme + 0.1, 0.8, { leak: 0 }, "power1.in");
  tag("crossfeed fermé", A.xfeed, t.ferme + 0.1, cW - 0.26, { tone: "system" }); // gone (0.24 s) before the cut to the wing
  st(t.arrivais, 0.5, { ok: 1 }, "power2.out"); // the left wing's fuel, kept: green
  chip("chip-quatre", null, 96, 470, t.tonnes - 0.5, c2 - 0.2);
  st(t.marche - 0.06, 0.6, { engL: 1 }, "power2.out");
  tag("moteur gauche", A.engL, t.marche, c2 - 0.26, { tone: "system", x: 96, y: 1150 }); // low left: clear of TikTok's buttons (x > 905)
  path([
    [c1, CAMPS],
    [t.fuite, { d: CAMPS.d * 1.03, az: -61.5, el: 55.6 }],
    [t.proc, { d: CAMPS.d * 1.06, az: -63, el: 55.2 }],
    [t.les, { d: CAMPS.d * 1.08, az: -64.5, el: 55 }],
    [cV, { tx: -224, ty: -202, tz: -200, d: CAMPS.d * 0.92, az: -61, el: 56 }], // it leans in toward the valve: the cut goes on
  ]);

  /* ── « Toi, en commentaire : un seul message, déséquilibre… tu ouvres le crossfeed, ou tu cherches une fuite ? » ── */
  // the two screens as they were at 05:33: ADV pulsing white, the fuel page (the left wing fuller), no alarm; the duel holds the top
  // the lower half of the upper screen: the warning area, EMPTY, on the left; « ADV » on the right — under the duel, above the captions
  const ECR = around([-82, 123, 0.5], 58, 64, 10, { fov: 30, dof: VIEW.ecran.dof });
  cut(c2, SET.POSTE, ECR, {
    ...FIRST, ...STAGED.poste, engL: 1, engR: 1, fuelL: FUEL.adv[0], fuelR: FUEL.adv[1], fob: 12.2, xfeed: 0, pumpsR: 1, adv: 1,
    ecam: 1, caution: 0, bulletin: 0, page: 0, cross: 0, culprit: 0, fault: 0, ok: 0, depuis: 0, jauge: 0,
  });
  path([
    [c2, ECR],
    [t.message, { tz: -1, d: 54, az: 61.5, el: 9 }],
    [t.ouvres, { tz: -2.6, d: 48, az: 58, el: 8 }],
    [c3, { tz: -3.4, d: 45, az: 56, el: 7.5 }],
  ]);
  duelCall(tl, { from: t.toi, word: t.commentaire, aAt: t.ouvres, bAt: t.cherches, to: t.toabo - 0.32, toneA: null, toneB: null });
  punch(t.fuite2, 0.06, { hold: 0.18, down: 0.4 });

  /* ── « Abonne-toi : … tunnel du Mont-Blanc. » — the plane gliding, low under the next file ── */
  // head-on and low (el 13): the wings span the frame, the fuselage foreshortened — the whole plane fits between the panel (≤ 900)
  // and the captions (≥ 1248); the orbit turns toward its left side, the side of the first frame
  // retouche 22/11: the plane read ≈ 45 % of the width (« a small plane in a big black sky ») → d × 0.65, the wings to the edges;
  // lower (el 4: the fuselage foreshortened) and pushed down so the fin clears the panel (≥ 880) and the nose stays over 1600
  const GL = around([-200, -150, 0], 12000, -104, 4, { fov: 34, shift: -300, side: 30 });
  cut(c3, SET.CIEL, GL, {
    ...FIRST, ...STAGED.nuit, ahead: 0.96, engL: 0, engR: 0, fuelL: 0, fuelR: 0, xfeed: 1, pumpsR: 0, wingcut: 0, bodycut: 0,
    leak: 0, culprit: 0, fault: 0, ok: 0, depuis: 0,
  });
  st(c3, c4 - c3, { ahead: 0.93 }, "none");
  path([
    [c3, GL],
    [t.lache, { az: -91, el: 4.5, d: 11550, shift: -315 }],
    [c4, { az: -78, el: 5, d: 11000, shift: -330 }],
  ]);
  nextFile(tl, { showAt: t.toabo + 0.2, factAt: t.lache, hideAt: t.toloop - 0.38, railFrom: t.toabo + 0.1, railTo: t.toloop - 0.3 });
  punch(t.lache, 0.05, { hold: 0.16, down: 0.4 });

  /* ── « Comme cette nuit où… » — the first frame's engine, still running down: back on POSE0 / FIRST on the last frame ── */
  // acte1 leaves POSE0 already moving: the camera eases back (d +3 %, az +2°, el −1° by « s'éteint ») and the fan spools down
  // (engL 0.35 → 0, power1.out over 1.6 s: −0.44 per second at frame 0). The loop arrives on them at the same speeds.
  const span = D.tEnd - c4;
  const rate = { d: (POSE0.d * 0.03) / 1.08, az: 1.85, el: -0.93, engL: (2 * FIRST.engL) / 1.6, ahead: 0.004 / 5.87 };
  const before = (s) => ({ ...POSE0, d: POSE0.d - rate.d * s, az: POSE0.az - rate.az * s, el: POSE0.el - rate.el * s });
  cut(c4, SET.CIEL, before(span), { ...FIRST, engL: Math.min(1, FIRST.engL + rate.engL * span), ahead: FIRST.ahead + rate.ahead * span });
  st(c4, span, { engL: FIRST.engL, ahead: FIRST.ahead }, "none");
  shot(c4, t.rewind - c4, before(D.tEnd - t.rewind), "none");
  D.loop({ at: c4, rewindAt: t.rewind, ease: "none" });
}
