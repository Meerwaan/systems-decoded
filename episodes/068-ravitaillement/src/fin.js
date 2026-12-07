// chute, comment, like, abo, boucle (`toverdict` → the end). SKELETON (architect): it builds; the act's agent rewrites
// it whole, on docs/068-actes.md « fin.js » and kit/template/src/fin.js (the order of the end since the 018).
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, BENCHED, FIRST, POSE0 } from "./world.js";

export default function fin({ D }) {
  const { tl, shot, cut } = D;
  const t = D.times({
    toverdict: "toverdict", chute: "chute", fonces: "fonces", verdict: "verdict", tocta: "tocta",
    commentaire: "comment:commentaire", insistes: "insistes", recules: "recules",
    tolike: "tolike", like: "like", likeEnd: "like$", toabo: "toabo", prochain: "abo:prochain", aboEnd: "abo$",
    toloop: "toloop", rewind: "rewind",
  });
  cut(t.toverdict, SET.SKY, VIEW.linked, { ...STAGED, mood: 0, contact: 1, valve: 1, flow: 1, gap: -1.6, below: 0, fuel: 3 });
  retitle(tl, { showAt: t.chute + 0.1, strikeAt: t.fonces, swapAt: t.verdict - 0.05, hideAt: t.tocta - 0.42 });
  D.verdict(t.verdict);
  cut(t.tocta, SET.SKY, VIEW.bow, { ...STAGED, mood: 0, contact: 0, valve: 0, flow: 0, gap: 1.2, bow: 1, fuel: 0 });
  duelCall(tl, { from: t.commentaire - 0.5, aAt: t.insistes, bAt: t.recules, to: t.tolike - 0.1, toneA: "signal", toneB: "veille" });
  cut(t.tolike, SET.SKY, VIEW.contact, { ...STAGED, mood: 0, contact: 1, valve: 1, flow: 1, gap: 0, below: 0, fuel: 3 });
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} personnes` });
  cut(t.toabo, SET.NEXT, VIEW.next, BENCHED);
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.prochain + 0.7, hideAt: t.toloop - 0.38, railFrom: t.toabo + 0.2, railTo: t.aboEnd + 0.15 });
  cut(t.toloop, SET.SKY, { ...POSE0, d: POSE0.d * 1.3 }, { ...STAGED, ...FIRST, flown: FIRST.flown - 200 });
  shot(t.toloop, t.rewind - t.toloop, { ...POSE0, d: POSE0.d * 1.1 }, "sine.inOut");
  D.loop({ at: t.toloop, rewindAt: t.rewind, fromD: POSE0.d * 1.1 });
}
