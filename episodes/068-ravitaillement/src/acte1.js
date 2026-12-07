// 01 · MENACE — accroche, promesse, scene (0 → `toouvre`). SKELETON (architect): it builds; the act's agent rewrites it
// whole, on docs/068-actes.md « acte1.js ». Starts from POSE0 and FIRST, no cut on frame 0.
import { setAct } from "@kit/overlay.js";
import { POSE0, VIEW, flownOver } from "./world.js";

export default function acte1({ D }) {
  const { tl, st, shot } = D;
  const t = D.times({ fuit: "fuit", toscene: "toscene", toouvre: "toouvre" });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });
  // skeleton only: the chips no act shows yet stay hidden (each act's agent shows its own with D.chip)
  for (const id of ["chip-toi", "chip-debit", "chip-rien", "chip-coeur", "chip-pieton", "chip-attend", "chip-frein", "chip-ouvertes", "chip-onde"]) {
    tl.set(`#${id}`, { opacity: 0 }, 0);
  }
  st(0, t.toouvre, { flown: flownOver(t.toouvre) }, "none");
  st(t.fuit - 0.1, 0.5, { dodge: 1 }, "sine.out");
  shot(0, t.toscene, { ...POSE0, d: POSE0.d * 0.9 }, "sine.inOut", POSE0.d);
  shot(t.toscene, t.toouvre - t.toscene, VIEW.chase, "sine.inOut");
}
