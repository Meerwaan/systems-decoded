// 01 · MENACE — from the first frame to « Alors… ». SKELETON written by the architect (it builds): the act's agent
// rewrites it whole, from docs/059-actes.md « acte1.js ». It starts from POSE0 and FIRST, without a cut.
import { setAct } from "@kit/overlay.js";
import { POSE0, VIEW } from "./world.js";

export default function acte1({ D }) {
  const { tl, shot } = D;
  const t = D.times({ tobench: "tobench" });
  setAct(tl, 0, 0);
  D.captionStyle({ hit: 0.25 });
  shot(0, t.tobench, VIEW.head, "sine.inOut", POSE0.d);
}
