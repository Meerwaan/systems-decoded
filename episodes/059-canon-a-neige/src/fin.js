// chute → what the film owes → like → next file → loop. SKELETON written by the architect (it builds): the act's
// agent rewrites it whole, from docs/059-actes.md « fin.js » (the order of the end: kit/template/src/fin.js).
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, FIRST } from "./world.js";

export default function fin({ D }) {
  const { tl, shot, cut } = D;
  const t = D.times({
    chute: "chute", toverdict: "toverdict", verdict: "verdict", cfroid: "cfroid", tocta: "tocta", commentaire: "commentaire",
    canon: "canon", ciel: "ciel", like: "like", likeEnd: "like$", abo: "abo", aboEnd: "abo$", prochain: "prochain",
    enedis: "enedis", toloop: "toloop", rewind: "rewind",
  });
  cut(t.toverdict, SET.PISTE, VIEW.whole, { ...STAGED, fog: 1, spray: 0, fan: 0, valves: 0, water: 0.5, nucl: 0, thermo: -2, humid: -2 });
  retitle(tl, { showAt: t.chute + 0.1, strikeAt: t.verdict, swapAt: t.cfroid - 0.05, hideAt: t.tocta - 0.42 });
  D.verdict(t.verdict);
  cut(t.tocta, SET.PISTE, VIEW.hook, { ...STAGED, thermo: 2, humid: -2.8 });
  duelCall(tl, { from: t.commentaire - 0.5, aAt: t.canon, bAt: t.ciel, to: t.like - 0.3, toneA: "veille", toneB: "veille" });
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} personnes` });
  shot(t.abo - 0.2, t.toloop - t.abo, VIEW.wide, "sine.inOut");
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.enedis, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });
  cut(t.toloop, SET.PISTE, VIEW.hook, { ...STAGED, thermo: FIRST.thermo, humid: FIRST.humid, powder: FIRST.powder, mood: FIRST.mood });
  D.loop({ at: t.toloop, rewindAt: t.rewind });
}
