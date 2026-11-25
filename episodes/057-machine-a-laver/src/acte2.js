// 02 · AUTOPSIE — `tobench` (« Alors… on l'ouvre ») → `toprincipe` (« Pourquoi du béton ? »).
//
// Act 1 leaves the camera on the tub and its two blocks seen through the cabinet's glass (VIEW.inside, its slow
// approach at d × 0.9). On `tobench` the same suspended unit stands on the bench at the same place of the picture
// (benchCut): the kitchen and the cabinet are gone, the drum stops (the header falls to 0). On « on » it comes apart —
// the slab up with its bolts, the C-ring forward with its own, the two halves of the tub apart, the bellows out —
// and the camera pulls back to the whole exploded view, big (≥ 45 % of the width), every part on its pool of light.
// Then the voice puts it back together, and the picture does it on its words:
//   « Ton linge tourne dans un tambour. »   the drum and its laundry light up and the laundry turns, slowly;
//   « Le tambour, dans une cuve. »          the two halves of the tub come round the drum (half way), the tub lights up;
//   « Et vissés sur la cuve, dessus et devant… ses contrepoids, »
//                                            the blocks come home — the C-ring and its bolts in front, the slab and its
//                                            bolts down on top — and light up: « dessus » on the slab coming down,
//                                            « devant » on the ring just seated; « contrepoids » names the pair;
//   « souvent deux blocs de béton. »         everything else fades to a ghost (`solo`): the two blocks alone, solid,
//                                            on the ghost of the tub (VIEW.heart). Punch on « béton ».
// One continuous camera (D.path) from the cut to the next act's cut: it never stops on a pose. Every part named
// carries its label, on its word, gone before the next label takes its place and before the cut of act 2b.
import { setAct } from "@kit/overlay.js";
import { benchCut } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, BENCH_FROM } from "./world.js";

// Labels of this act that index.html does not carry yet (docs/journal/057-acte2.md → « À changer ailleurs »):
// made here, at load, the same way every render, only while the page lacks them.
const EXTRA = [
  ["chip-dessus-b", "Dessus", "Béton"],
  ["chip-devant-b", "Devant", "Béton"],
];
function ensureChips() {
  if (typeof document === "undefined") return;
  const ref = document.getElementById("chip-coeur");
  if (!ref) return;
  for (const [id, kicker, name] of EXTRA) {
    if (document.getElementById(id)) continue;
    const el = document.createElement("div");
    el.id = id;
    el.className = "chip chip--live";
    el.style.color = "var(--veille)";
    el.innerHTML = `<span>${kicker}</span><b>${name}</b>`;
    ref.parentNode.insertBefore(el, ref.nextSibling);
  }
}

/* ── the camera, on the bench (bench coordinates) ── */
// the whole exploded view, more from the side: the parts in a row across the picture (back half · drum · front half ·
// bellows · ring), the slab and its bolts above; the top bolts under the header, the ring clear of the buttons
const WIDE = { tx: 0, ty: 46, tz: 18, d: 600, az: -46, el: 20, fov: 30, shift: 130, dof: 0 };
// « linge… tambour »: higher, so the eye goes over the glass front half into the drum's mouth, at its laundry
const DRUMK = { tx: 0, ty: 40, tz: 16, d: 540, az: -54, el: 27, shift: 120 };
// « cuve »: back toward the front, the two halves coming round the drum
const TUBK = { tx: 0, ty: 42, tz: 12, d: 540, az: -44, el: 22, shift: 140 };
// « dessus et devant »: the unit putting itself back together, its two blocks coming home
const BLOCKS = { tx: 0, ty: 40, tz: 8, d: 440, az: -38, el: 21, shift: 165 };
// « béton »: the two blocks alone on the ghost of the tub, the slab ≈ 50 % of the width, left of the buttons
const HEART = { ...VIEW.heart, d: 340, az: -32, shift: 170, side: 50 };

export default function acte2({ D, world }) {
  const { tl, st, chip, punch } = D;
  const A = world.hero.A;
  const t = D.times({
    ouvre: "ouvre", tobench: "tobench", explode: "explode",
    linge: "eclate:linge", tambour: "eclate:tambour", le: "eclate:Le", cuve: "eclate:cuve",
    visses: "eclate:vissés", dessus: "eclate:dessus", devant: "eclate:devant", cp: "eclate:contrepoids",
    souvent: "eclate:souvent", deux: "eclate:deux", beton: "eclate:béton",
    toprincipe: "toprincipe",
  });
  ensureChips();
  setAct(tl, 2, t.ouvre);

  /* ───────────── « …on l'ouvre. » — the same unit on the bench, in place; it comes apart on « on » ───────────── */
  const IN = { ...VIEW.inside, d: VIEW.inside.d * 0.9 }; // act 1's last frame (its approach on « Alors… »)
  const bench = benchCut(D, {
    at: t.tobench, set: SET.BENCH, view: IN, origin: BENCH_FROM,
    state: { ...BENCHED, litWeights: 1, drum: 0, clump: 0.15 }, // (the laundry is hidden in the solid tub on the cut)
  });
  st(t.tobench + 0.02, 0.5, { rpm: 0 }, "power2.out"); // the drum stops: the header falls to 0 tr/min, 0 kg
  st(t.explode, 1.2, { explode: 1 }, "sine.inOut");
  // the pool opens with the parts, and closes with them
  st(t.explode, 1.3, { fy: 48, fz: 16, fs: 78 }, "sine.inOut");

  /* ───────────── the camera: one move from the cut to the cut of act 2b ───────────── */
  D.path([
    [t.tobench + 0.02, bench], // leaves at speed: the parts never climb behind the header on their way up
    [t.explode + 1.25, WIDE],
    [t.tambour + 0.1, DRUMK],
    [t.cuve + 0.05, TUBK],
    [t.devant, BLOCKS],
    [t.beton, HEART],
    [t.toprincipe - 0.02, { d: HEART.d * 0.96, az: HEART.az - 3 }],
  ]);
  // the tub turns to glass as it opens (the drum seen inside its halves), and comes back solid round the drum on « cuve »
  st(t.explode + 0.15, 0.8, { skin: 0 }, "sine.inOut");

  /* ───────────── « Ton linge tourne dans un tambour. » ───────────── */
  st(t.explode + 1.0, 0.6, { litWeights: 0.4 }, "sine.inOut"); // the concrete steps back: the drum's line
  st(t.linge - 0.12, 0.4, { litDrum: 1 }, "sine.out");
  st(t.linge - 0.1, t.le - t.linge, { drum: 0.5 }, "sine.inOut"); // ≈ 0,3 turn a second: a stroboscope, never a blur
  chip("chip-linge", A.laundry, 40, -30, t.linge, t.le - 0.12);
  chip("chip-tambour", A.drum, -420, 10, t.tambour, t.cuve - 0.2);

  /* ───────────── « Le tambour, dans une cuve. » — the halves come round the drum, and turn solid ───────────── */
  st(t.le - 0.05, t.cuve + 0.1 - (t.le - 0.05), { explode: 0.6, drum: 0.7 }, "sine.inOut");
  st(t.cuve - 0.3, 0.35, { litDrum: 0.25 }, "sine.inOut");
  st(t.cuve - 0.1, 0.45, { skin: 1 }, "sine.inOut");
  st(t.cuve + 0.02, 0.3, { litTub: 1 }, "sine.out");
  chip("chip-cuve", A.tub, -130, -110, t.cuve, t.dessus - 0.12);

  /* ───────────── « Et vissés sur la cuve, dessus et devant… ses contrepoids, » — the blocks come home ───────────── */
  st(t.visses - 0.06, t.cp + 0.05 - (t.visses - 0.06), { explode: 0 }, "sine.inOut");
  st(t.visses - 0.06, t.cp - t.visses, { fy: 36, fz: 6, fs: 50 }, "sine.inOut");
  st(t.dessus - 0.15, 0.35, { litTub: 0.35, litWeights: 1 }, "sine.out");
  chip("chip-dessus-b", A.weightTop, -270, -80, t.dessus, t.cp - 0.1);
  chip("chip-devant-b", A.weightFront, -260, -10, t.devant, t.cp - 0.1);
  chip("chip-contrepoids", null, 96, 470, t.cp, t.souvent + 0.1);

  /* ───────────── « souvent deux blocs de béton. » — the heart: the concrete alone ───────────── */
  st(t.souvent + 0.2, 0.6, { solo: 1, litTub: 0, litDrum: 0 }, "sine.inOut");
  punch(t.beton, 0.06);
  chip("chip-coeur", null, 96, 470, t.deux, t.toprincipe - 0.16); // « deux blocs » is its kicker: read 1,2 s
}
