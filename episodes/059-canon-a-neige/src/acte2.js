// 02 · AUTOPSIE — « Alors… on l'ouvre. » to the fog. SKELETON written by the architect (it builds): the act's agent
// rewrites it whole, from docs/059-actes.md « acte2.js ».
import { setAct } from "@kit/overlay.js";
import { benchCut } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED, DRY } from "./world.js";

export default function acte2({ D }) {
  const { tl, st, shot, cut } = D;
  const t = D.times({ ouvre: "ouvre", tobench: "tobench", explode: "explode", topiste: "topiste", tozero: "tozero" });
  setAct(tl, 1, t.ouvre);
  const pose = benchCut(D, { at: t.tobench, set: SET.BENCH, view: VIEW.head, origin: [0, 0, 0], state: BENCHED });
  st(t.explode, 1.2, { explode: 1 }, "none");
  shot(t.tobench + 0.02, t.topiste - t.tobench - 0.02, VIEW.exploded, "sine.inOut", pose.d);
  cut(t.topiste, SET.PISTE, VIEW.fan, { ...STAGED, ...DRY });
  shot(t.topiste, t.tozero - t.topiste, VIEW.wide, "sine.inOut");
}
