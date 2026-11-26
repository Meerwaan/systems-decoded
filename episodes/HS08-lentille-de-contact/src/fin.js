// 03 · RENDEZ-VOUS — comment → boucle.
//   comment  the C comes back on its object: your lens alone on its pool (NEVER water, a tap, a shower: it is the
//            long's answer). #duel « Tous les jours » / « Presque jamais », each lit on its word — the film never
//            answers
//   youtube  the miniature: the lens setting between its two shells under the UV; the long's name in the top slot
//            (filmTitle), the account's name lights up on « chaîne » (D.verdict), the header says where the answer is (`yt`)
//   boucle   « Et sous ce plastique, ton œil… » — back on your eye in profile, gliding to POSE0 / FIRST
import { setAct } from "@kit/overlay.js";
import { duelCall, filmTitle } from "@kit/blocks.js";
import { SET, AT, ITEM, KIND, VIEW, FIRST, POSE0, ST, LB, UX, DY, UZ, STEP } from "./world.js";

const F = (t) => Math.round(t * 30) / 30; // a cut on a frame

export default function fin({ D }) {
  const { tl, st, cut, path } = D;
  const t = D.times({
    comment: "comment", liquide: "comment:liquide", contact: "comment:contact", tous: "comment:tous", presque: "comment:presque",
    commentaire: "comment:commentaire", youtube: "youtube", verdict: "verdict", toloop: "toloop", rewind: "rewind",
  });
  const cAt = F(t.comment - 0.12);
  setAct(tl, 3, cAt);

  /* comment — the C comes back on its object: your lens alone on its pool, turning slowly under the duel (board r10, 26/11:
     on the fingertip it hid behind the duel or under the captions) */
  const FG = { ...VIEW.lens, d: 66, shift: -70 }; //                   ≈ 63 % of the width: clear of the buttons (x > 905)
  cut(cAt, SET.BANC, FG, AT.banc(ITEM.LENS, { kind: KIND.SOFT, explode: 0, named: 0, cut: 0, dry: 0, crack: 0, mood: 0, oxyOn: 0, step: STEP.LENS }), { fade: 0.15 });
  const yAt = F(t.youtube - 0.12);
  path([
    [cAt, FG],
    [t.contact, { d: 63, az: -42 }],
    [t.presque, { d: 60, az: -50 }],
    [yAt, { d: 58, az: -54 }],
  ]);
  duelCall(tl, { from: t.comment + 0.1, aAt: t.tous, bAt: t.presque, to: yAt - 0.3, word: t.commentaire });

  /* youtube — the miniature: the lens setting under the UV between its shells; the long's name over it */
  const TH = { ...VIEW.thumb };
  cut(yAt, SET.USINE, TH, { ...AT.usine, along: ST.uv.x, queue: 1, fc: 1, bc: 1, close: 1, dose: 1, cut: 1, bubble: 0, cure: 0.15, uv: 1, n2: 1, mood: 0, oxyOn: 0, yt: 1, ...LB(UX, DY, UZ, 400) }, { fade: 0.15 });
  st(yAt + 0.1, t.toloop - 0.2 - yAt, { cure: 1 }, "sine.inOut");
  path([
    [yAt, TH],
    [t.toloop, { d: 32, az: 3 }],
  ]);
  filmTitle(tl, { showAt: t.youtube + 0.2, hideAt: t.toloop - 0.35 });
  D.verdict(t.verdict);

  /* the loop: back on your eye in profile; between rewind and the end everything glides to FIRST */
  const back = { ...POSE0, d: 60, az: -16 };
  cut(t.toloop, SET.OEIL, back, { ...FIRST });
  D.loop({ at: t.toloop, rewindAt: t.rewind, fromD: back.d });
}
