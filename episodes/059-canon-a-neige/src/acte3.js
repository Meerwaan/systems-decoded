// 03 · RÉPONSE — the fog, the wet-bulb that climbs, the valves that shut, the fan that winds down. SKELETON written by
// the architect (it builds): the act's agent rewrites it whole, from docs/059-actes.md « acte3.js ».
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, STAGED, FOGGY } from "./world.js";

export default function acte3({ D }) {
  const { tl, st, shot, cut } = D;
  const t = D.times({ tozero: "tozero", trigger: "trigger", toverdict: "toverdict" });
  setAct(tl, 2, t.tozero);
  cut(t.tozero, SET.PISTE, VIEW.fogwide, { ...STAGED, fog: 0.5, thermo: 2, humid: -2.8 });
  st(t.tozero, 2, { fog: 1, ...FOGGY }, "sine.inOut");
  st(t.trigger, 0.6, { valves: 0, spray: 2 }, "none");
  shot(t.tozero, t.toverdict - t.tozero, VIEW.whole, "sine.inOut");
}
