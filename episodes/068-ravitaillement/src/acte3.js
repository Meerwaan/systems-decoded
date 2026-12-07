// 03 · RÉPONSE — zero, reponse (`tozero` → `toverdict`). SKELETON (architect): it builds; the act's agent rewrites it
// whole, on docs/068-actes.md « acte3.js ». Contact is seen whole, no cut on it.
import { setAct } from "@kit/overlay.js";
import { VIEW, STAGED, SET } from "./world.js";

export default function acte3({ D }) {
  const { tl, st, shot, cut } = D;
  const t = D.times({ tozero: "tozero", trigger: "trigger", toverdict: "toverdict" });
  setAct(tl, 3, t.tozero);
  cut(t.tozero, SET.SKY, VIEW.probe, { ...STAGED, mood: 1, gap: 2, knots: 2 });
  st(t.tozero, t.trigger - t.tozero, { gap: 0, below: 0, clock: 0 }, "none");
  st(t.trigger, 0.3, { contact: 1, mood: 0 }, "none");
  st(t.trigger + 0.5, 1, { valve: 1, flow: 1 }, "sine.out");
  shot(t.trigger - 1, t.toverdict - t.trigger + 1, VIEW.contact, "sine.inOut");
}
