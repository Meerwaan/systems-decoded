// DOSSIER 069 — la fin, 65,06 → 91,5 : chute, comment, like, abo, boucle (docs/069-actes.md « fin.js », 069-actes-maj.md).
//   chute     on the bench, side by side: the capped rigid tube where the front bounces, the anti-bélier that swallows it
//             (`compare`, `inside`); « Du dur » struck, « De l'air » — the account name lights up on « l'air »
//   comment   what the film owes: the anti-bélier on the tap, its piston, then its air; then the question to the VIEWER as
//             a duel (« Laiton » / « Rien »), over the whole room, the cylinder on the tap lit on « laiton ». The film never answers
//   like      the neighbour's side (mirrored), his bare tap, his tube that jumps on « cogne »
//   abo       the room wide and calm, nothing of the subject lit, the camera pulling back under the next file's panel
//   boucle    near POSE0, the tube still; from « chez » the camera returns to POSE0 and the state to FIRST
// Every shot moves (a slow turn of 8 to 12°): the end is never a still. A panel has finished leaving before its cut.
import * as THREE from "three";
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED, FIRST, POSE0, TAP, RIGID } from "./world.js";

export default function fin({ D }) {
  const { tl, shot, cut, st, chip } = D;
  const t = D.times({
    toverdict: "toverdict", un: "chute:un", pas: "chute:pas", dur: "chute:dur", verdict: "verdict", tocta: "tocta",
    piston: "comment:piston", air: "comment:air", commentaire: "comment:commentaire", robinet: "comment:robinet",
    laiton: "comment:laiton", rien: "comment:rien", like: "like", voisin: "like:voisin", lcogne: "like:cogne", likeEnd: "like$",
    abo: "abo", prochain: "abo:prochain", obus: "abo:obus", aboEnd: "abo$", toloop: "toloop", rewind: "rewind",
  });

  /* CHUTE — « un coup de bélier ne s'arrête pas avec du dur… on lui donne de l'air » : the two on the bench */
  // one subject per idea, in ONE move: down the capped rigid tube where the front bounces (« pas avec du dur »), then
  // across to the anti-bélier whose air lights on « l'air » (in a vertical frame, side by side made both too small)
  const [rx0, ry, rz] = RIGID.from;
  const TUBE = { ...VIEW.compare, tx: (rx0 + RIGID.to[0]) / 2, ty: ry + 1, tz: rz, d: 46, az: 74, el: 24, shift: -60, side: 0 };
  const AB_ = { ...VIEW.compare, tx: 0, ty: 7.5, tz: 0, d: 40, az: 54, el: 16, shift: -60, side: 0 };
  cut(t.toverdict, SET.BENCH, TUBE, { ...BENCHED, compare: 1, inside: 1, piston: 0, air: 0.55 });
  // the crossing tube → anti-bélier over ≈ 1.6 s, not 1.15 (69,1 s was heurté, retouche 08/12)
  D.path([[t.toverdict, TUBE], [t.dur - 0.25, { az: 66 }], [t.verdict - 0.2, AB_], [t.tocta - 0.04, { az: 46, d: 37 }]]);
  retitle(tl, { showAt: t.un - 0.05, strikeAt: t.pas, swapAt: t.verdict - 0.09, hideAt: t.tocta - 0.44 });
  D.punch(t.pas, 0.06);
  chip("chip-dur", new THREE.Vector3((RIGID.from[0] + RIGID.to[0]) / 2, RIGID.from[1] + 2, RIGID.from[2]), -40, 60, t.dur, t.verdict - 0.34);
  st(t.verdict - 0.1, 0.5, { air: 1 }, "power2.out");
  D.verdict(t.verdict);

  /* COMMENT, what is owed — « Qu'est-ce qui l'arrête avant ton raccord ? Un piston… et un peu d'air » */
  const SYS = { ...VIEW.system, shift: 0 }; // az −50…−60: the copper run behind stays grey (at −38 it catches the veille rim)
  cut(t.tocta, SET.SCENE, { ...SYS, d: 33, az: -62, el: 9 }, {
    ...STAGED, fitted: 1, inside: 1, piston: 0, air: 0.3, xray: 0, filling: 0, flow: 0, valve: 1, front: -1, surge: 1,
    jolt: 0, leak: 0, mood: 0,
  });
  shot(t.tocta, t.commentaire - 0.12 - t.tocta, { ...SYS, d: 29, az: -50, el: 12 }, "sine.inOut");
  st(t.piston - 0.06, 0.35, { litPiston: 1 }, "power2.out");
  st(t.air - 0.06, 0.4, { air: 1, litPiston: 0.4 }, "power2.out");

  /* COMMENT, the viewer's — « derrière ta machine, sur le robinet, un petit cylindre de laiton… ou rien ? » */
  const ROOM = { ...VIEW.room };
  cut(t.commentaire - 0.12, SET.SCENE, { ...ROOM, az: ROOM.az - 6, d: ROOM.d * 1.04 }, {
    ...STAGED, fitted: 1, inside: 0, piston: 0, air: 0, xray: 0, filling: 1, flow: 1.2, valve: 1, front: -1, jolt: 0,
    leak: 0, mood: 0,
  });
  shot(t.commentaire - 0.12, t.like - t.commentaire, { ...ROOM, az: ROOM.az + 6, d: ROOM.d * 0.95 }, "sine.inOut");
  st(t.robinet - 0.1, 0.3, { filling: 0, valve: 0, flow: 0 }, "power2.out"); // the machine falls quiet: the eye goes to the tap behind it
  st(t.laiton - 0.06, 0.35, { litBody: 1 }, "power2.out"); // the little brass cylinder the viewer is asked to look for
  duelCall(tl, { from: t.commentaire - 0.1, aAt: t.laiton - 0.08, bAt: t.rien - 0.08, to: t.like - 0.12 - 0.32, toneA: "veille", toneB: "signal" });

  /* LIKE — « pour ton voisin, dont le mur cogne à chaque lessive » : his side, his bare tap, his tube */
  // (retouche 08/12: at d 170 his machine was cut at the bottom, the frame all mottled wall) — his whole machine, lit,
  // under the like panel; his run shows above it when his tube jumps on « cogne »
  const NB = { ...VIEW.neighbour, tx: -5, ty: 70, tz: -60, d: 290, az: 168, el: 3, shift: -120 };
  cut(t.like - 0.12, SET.SCENE, NB, {
    ...STAGED, voisin: 1, twin: 0.7, fitted: 1, xray: 1, filling: 0, flow: 0, valve: 1, front: -1, jolt: 0, mood: 0,
  });
  shot(t.like - 0.12, t.abo - t.like, { ...NB, az: NB.az + 8, d: NB.d * 0.93 }, "sine.inOut");
  st(t.like - 0.1, 0.5, { twin: 0 }, "power2.out");
  st(t.lcogne, 0.05, { twin: 1 }, "power2.out");
  st(t.lcogne + 0.05, 0.5, { twin: 0 }, "power2.out");
  likeCall(tl, { from: t.like, to: t.likeEnd - 0.08, count: 5, label: (n) => `${n} voisins` });
  chip("chip-voisin", new THREE.Vector3(TAP.plate[0], TAP.plate[1], -25 - TAP.outlet), 40, 40, t.voisin, t.likeEnd - 0.2);

  /* ABONNEMENT — the next file, last: the room wide and calm, nothing lit, the camera pulling back under the panel */
  cut(t.abo - 0.12, SET.SCENE, { ...ROOM, az: ROOM.az + 8, d: ROOM.d * 0.96, shift: -110 }, {
    ...STAGED, fitted: 1, xray: 0, filling: 0, flow: 0, valve: 1, front: -1, jolt: 0, leak: 0, mood: 0,
  });
  shot(t.abo - 0.12, t.toloop - t.abo, { ...ROOM, az: ROOM.az - 2, d: ROOM.d * 1.1, shift: -110 }, "sine.inOut");
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.obus - 0.06, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });

  /* BOUCLE — « En attendant, chez toi… » : near the first frame, the tube still; from « chez », back to POSE0 and FIRST */
  const NEAR = 100;
  cut(t.toloop, SET.SCENE, { ...POSE0, d: NEAR + 6, az: POSE0.az - 4 }, { ...STAGED, ...pick(FIRST), fitted: 0, xray: 1, jolt: 0, front: -1, shock: 0 }); // shock 0: the loop grows FIRST's knock back (retouche 08/12)
  shot(t.toloop, t.rewind - t.toloop, { ...POSE0, d: NEAR, az: POSE0.az - 2 }, "none");
  D.loop({ at: t.toloop, rewindAt: t.rewind, fromD: NEAR });
}
// the first frame's state, back for the loop (everything FIRST says, except the set)
const pick = (S) => { const { set, ...rest } = S; void set; return rest; };
