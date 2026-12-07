// 02 · AUTOPSIE — ouvre, eclate, principe, repos (`toouvre` → `tozero`). SKELETON (architect): it builds; the act's
// agent rewrites it whole, on docs/068-actes.md « acte2.js ». « Alors… on l'ouvre » : the pod opens IN PLACE on « on ».
import { setAct } from "@kit/overlay.js";
import { VIEW, STAGED, SET } from "./world.js";

export default function acte2({ D }) {
  const { tl, st, shot, cut } = D;
  const t = D.times({ toouvre: "toouvre", explode: "explode", panier: "panier", toprincipe: "toprincipe", torepos: "torepos", tozero: "tozero" });
  setAct(tl, 2, t.toouvre);
  cut(t.toouvre, SET.SKY, VIEW.hose, { ...STAGED, mood: 0, turb: 0 });
  shot(t.toouvre, t.explode - t.toouvre, VIEW.pod, "sine.inOut");
  st(t.explode, 1.0, { cowl: 1, litPod: 1 }, "sine.out");
  shot(t.panier - 0.6, t.toprincipe - t.panier + 0.6, VIEW.basket, "sine.inOut");
  cut(t.toprincipe, SET.SKY, VIEW.principle, { ...STAGED, mood: 0, turb: 0, air: 1 });
  cut(t.torepos, SET.SKY, VIEW.rear, { ...STAGED, mood: 0, turb: 0.4, ring: 1, alarm: 0 });
  shot(t.torepos, t.tozero - t.torepos, { ...VIEW.rear, d: 560 }, "sine.inOut");
}
