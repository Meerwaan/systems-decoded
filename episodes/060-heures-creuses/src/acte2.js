// 02 · AUTOPSIE — « Alors… on l'ouvre. » and the chain named part by part, from `tobench` to `toprincipe`
// (docs/060-actes.md → « acte2.js », docs/060-actes-maj.md).
//
// Act 1 leaves the contactor in its row, on its veille halo (VIEW.cjn), closed and fed. The cut lands on the bench in
// the breath before « Alors… »: the same contactor at the same place of the picture (benchCut), alone on its pool, the
// Linky above it. It barely drifts. ON « on » the chain comes apart (the Linky's cover lifts off, its relay steps
// forward, the 2 A slides out to the right, the contactor's half-shells part) and goes to rest as it opens; the camera
// pulls back by ratio to the whole exploded chain, under the header. Then ONE move that never stops, down the chain,
// each part on its word, each with its gesture and its XL label: the Linky glows on « Linky »; the camera dives onto
// its relay on « relais » and the relay closes on « sec » (« Contact sec »); it follows the fine wire down to the 2 A
// (« Disjoncteur · 2 ampères »); it comes onto the contactor's two bridges on « contacteur » (« Contacteur ·
// Jour-nuit »), and they nod shut and open on « ses deux contacts » (« Contacts »); on « cœur » the rest steps back and
// the coil rises alone on its veille halo, it is fed on « bobine » (its field rings), the punch on the word. The breath
// after: a slow turn round the coil that runs on into act 2b's cut (VIEW.coil, the coil at the same place, az rising).
import { setAct } from "@kit/overlay.js";
import { benchCut } from "@kit/blocks.js";
import { SET, HOME, VIEW, BENCHED, SIZE } from "./world.js";

/* ── the XL labels of the chain (built here: index.html has no chip for these parts) ── */
const VEILLE = "var(--veille)";
function xlChip(id, kicker, name) {
  let el = document.getElementById(id);
  if (el) return id;
  const ref = document.getElementById("chip-commande");
  el = document.createElement("div");
  el.id = id;
  el.className = "chip chip--live";
  el.style.opacity = "0";
  el.style.color = VEILLE;
  const k = document.createElement("span");
  k.textContent = kicker;
  const b = document.createElement("b");
  b.textContent = name;
  el.append(k, b);
  if (ref) ref.after(el);
  else document.getElementById("root").append(el);
  return id;
}

/* ── on the bench (the system's origin at BENCHAT = [0, 0, 0]) ── */
// the whole chain apart, from a little higher than VIEW.exploded and further: the Linky's pale top stays under the
// header (contrast of its labels) and the contactor's last pieces above the captions
const EXPL = { ...VIEW.exploded, ty: 16, d: 145, az: -44, el: 30, shift: 120, side: 20 };
// the axial cut onto it, after « l'ouvre » (retouche 28/11: a continuous pull-back drew the Linky's pale cover across
// the header — from above the frame to under the header, it had to cross it)
const EXPL0 = { ...EXPL, d: 152, az: -47 };
const fr = (x) => Math.round(x * 30) / 30; // a cut on a frame
// the Linky's relay, stepped forward out of it (VIEW.dry aimed under it): low, from the left, the Linky's terminal
// block dark behind it, its pale cover's edge kept down out of the header
const DRY = { ...VIEW.dry, tx: 3.1, ty: 19.6, tz: 8, d: 26, az: -40, el: 6, shift: 70 };
// the cut-in on « un relais » (no dive past the Linky's pale cover: it would stand behind the header)
const DRY0 = { ...DRY, d: 31, az: -50, el: 2 };
const BRK = { ...VIEW.brk, d: 44 }; // the 2 A, out to the right of the contactor: whole, its label above it
const BRK0 = { ...BRK, d: 46, az: -57 }; // the cut onto it (retouche: the dive down the chain jarred, 24,5 s)
// « Le contacteur jour-nuit » : the whole exploded contactor, read as one (far shell, knob, works), its coil above the
// captions, its label left of its top; the 2 A, right beside it, is put away for the shot — under the label
// « Contacteur » it was the module that read as one (retouche: the two bridges alone did not say it)
const CJN_W = { ...VIEW.contacts, dof: 0, tx: 1.5, ty: 8, tz: 3, d: 64, az: -36, el: 16, shift: 150, side: 80 };
// the contactor's two bridges, alone on black: « ses deux contacts… » (a cut-in from CJN_W)
const CONT = VIEW.contacts;
const CONT0 = { ...CONT, d: 31, az: -53 };
const COIL = VIEW.coil; //     the coil alone, risen on its halo (heart 1): act 2b cuts from this one
const COIL0 = { ...COIL, az: -68, d: 32 }; // the cut onto it before « et au cœur » (it was under the captions, unlit)

// the light: what it stands around
const L_WHOLE = { fx: BENCHED.fx, fy: BENCHED.fy, fz: BENCHED.fz, fs: SIZE };
const L_EXPL = { fx: 4, fy: 15, fz: 3, fs: 20 };
const L_DRY = { fx: 2.7, fy: 16.5, fz: 5.5, fs: SIZE };
const L_BRK = { fx: 9.5, fy: 8.5, fz: 3.5, fs: SIZE };
const L_CJN = { fx: 1.5, fy: 7.5, fz: 3, fs: SIZE };
const L_CONT = { fx: 0.3, fy: 12.5, fz: 2.5, fs: SIZE };
const L_COIL = { fx: 0, fy: 5.5, fz: 3, fs: SIZE };

export default function acte2({ D, world }) {
  const { tl, st, cut, chip, path, punch } = D;
  const A = world.system.A;
  const t = D.times({
    tobench: "tobench", ouvre: "ouvre", explode: "explode", ouvreEnd: "ouvre$",
    linky: "eclate:Linky", relais: "eclate:relais", sec: "sec",
    un: "eclate:Un#2", disj: "eclate:disjoncteur", ampere: "ampere",
    le: "eclate:Le#2", cjn: "eclate:contacteur", ses: "eclate:ses", contacts: "eclate:contacts",
    et: "eclate:et", coeur: "eclate:cœur", bobine: "bobine", end: "eclate$", toprincipe: "toprincipe",
  });
  setAct(tl, 2, t.ouvre);

  /* ───────────── « Alors… » — the same contactor, at the same place, alone on the bench ───────────── */
  // (it comes out of the wall as it was: cut away, closed, fed — and goes to rest as it opens)
  const pose = benchCut(D, {
    at: t.tobench, set: SET.BENCH, view: VIEW.cjn, origin: HOME,
    state: { ...BENCHED, xray: 0.7, shut: 1, coil: 1, litContacts: 1, ...L_WHOLE },
  });
  st(t.ouvre, 0.6, { litContacts: 0 }, "sine.inOut");

  /* ───────────── « …on l'ouvre. » — ON « on » the chain comes apart ───────────── */
  st(t.explode, 1.2, { explode: 1 }, "power2.out");
  st(t.explode + 0.05, 0.3, { shut: 0 }, "power2.out"); // the spring sends the armature home as the shells part
  st(t.explode + 0.1, 0.5, { coil: 0 }, "sine.out");
  st(t.explode, 1.3, L_EXPL, "sine.inOut");

  /* ───────────── « Dans ton Linky, un relais : le contact sec. » ───────────── */
  st(t.linky - 0.05, 0.3, { litLinky: 0.35 }, "sine.out");
  st(t.relais - 0.1, 0.4, { litLinky: 0, litDry: 1 }, "sine.inOut");
  const cutRel = t.relais - 0.24; // in the breath between « Linky » and « un relais »
  cut(cutRel, null, DRY0, L_DRY);
  st(t.sec - 0.06, 0.12, { dry: 1 }, "power3.in"); // the relay closes ON « sec »
  const cutBrk = fr(t.un - 0.1);
  chip(xlChip("chip-sec", "Le relais", "Contact sec"), A.dry, -330, -250, t.sec - 0.12, cutBrk - 0.14);

  /* ───────────── « Un disjoncteur de 2 ampères. » — a cut onto the 2 A, a few frames before the phrase ───────────── */
  cut(cutBrk, null, BRK0, { ...L_BRK, litDry: 0 });
  st(t.disj - 0.1, 0.4, { litBrk: 1 }, "sine.inOut");
  const cutCjn = fr(t.le - 0.1);
  chip(xlChip("chip-brk", "2 ampères", "Disjoncteur"), A.brk, -430, -490, t.disj, cutCjn - 0.14);

  /* ───────────── « Le contacteur jour-nuit, » — the whole contactor · « ses deux contacts… » — its bridges, their nod ───────────── */
  cut(cutCjn, null, CJN_W, { ...L_CJN, litBrk: 0 });
  st(t.cjn - 0.05, 0.4, { litContacts: 0.45 }, "sine.out"); // they catch the light on their name
  const cutCts = fr(t.ses - 0.1);
  chip(xlChip("chip-cjn", "Jour-nuit", "Contacteur"), null, 70, 470, t.cjn - 0.06, cutCts - 0.14);
  cut(cutCts, null, CONT0, L_CONT);
  const nod = t.contacts - 0.1; // on « deux »
  st(nod - 0.08, 0.3, { litContacts: 1 }, "sine.out"); // …and glow on « deux contacts »
  st(nod, 0.2, { shut: 0.7 }, "power2.in");
  st(nod + 0.24, 0.45, { shut: 0 }, "sine.inOut");
  const cutCoil = fr(t.et - 0.1);
  chip(xlChip("chip-cts", "Les deux", "Contacts"), A.contacts, -380, -270, nod - 0.02, cutCoil - 0.14);

  /* ───────────── « …et au cœur, une bobine. » — a cut onto the coil: the rest steps back, it lights ON « cœur » ───────────── */
  cut(cutCoil, null, COIL0, { ...L_COIL, litContacts: 0 });
  st(cutCoil + 0.03, 0.7, { heart: 1 }, "sine.inOut");
  st(t.coeur - 0.15, 0.25, { litCoil: 1 }, "sine.out");
  st(t.bobine - 0.04, 0.4, { coil: 1 }, "power2.out");
  chip(xlChip("chip-coil", "Au cœur", "Bobine"), A.coil, -400, -300, t.bobine - 0.12, t.toprincipe - 0.24);
  punch(t.bobine, 0.06, { hold: 0.18, down: 0.5 });

  /* ───────────── what does not serve the shot is invisible (retouche 28/11) ───────────── */
  // From the cut onto the relay to the cut onto the coil, the Linky's pale body and cover stood above every part as a
  // grey slab behind the header; from the 2 A on, the whole Linky with its relay. The model writes neither their scale
  // nor (while nothing dims them) their visibility: the timeline owns the scale, seek-safe. Back before act 2b. The
  // 2 A too, from the contactor's shot to the coil's (beside the contactor, it was the module the eye named).
  const { linky, linkyCover, brk } = world.system.parts;
  const gone = (o, from, to) => {
    tl.set(o.scale, { x: 1e-4, y: 1e-4, z: 1e-4 }, from);
    tl.set(o.scale, { x: 1, y: 1, z: 1 }, to);
  };
  gone(linky, cutRel, cutCoil);
  gone(linkyCover, cutRel, cutCoil);
  gone(linky.parent, cutBrk, cutCoil);
  gone(brk, cutCjn, cutCoil);

  /* ───────────── THE MOVES: one per shot, each already moving across its cut ───────────── */
  const cutWide = fr(t.ouvreEnd + 0.08); // after « l'ouvre », the signature's breath
  path(
    [
      [t.tobench, pose],
      [t.explode, { d: 56, az: -50, el: 7 }], //                      « Alors… » : a slow drift in
      [cutWide, { d: 66, az: -51, el: 9 }], //                         it bursts open here, the camera giving ground
    ],
    { from: "go", to: "go" },
  );
  cut(cutWide, null, EXPL0); //                                         the axial cut back to the whole chain
  path([[cutWide, EXPL0], [t.ouvreEnd + 0.9, EXPL], [cutRel, { az: -41, el: 29, d: 139 }]], { from: "go", to: "go" });
  path([[cutRel, DRY0], [t.sec - 0.05, DRY], [cutBrk, { az: -37, el: 7, d: 25 }]], { from: "go", to: "go" });
  path([[cutBrk, BRK0], [t.ampere, { az: -61, d: 43 }], [cutCjn, { az: -63, d: 42 }]], { from: "go", to: "go" });
  path([[cutCjn, CJN_W], [cutCts, { az: -32, d: 61 }]], { from: "go", to: "go" });
  path(
    [[cutCts, CONT0], [t.contacts + 0.2, { az: -49.5, el: 15, d: 29 }], [cutCoil, { az: -48, el: 15, d: 28.4 }]],
    { from: "go", to: "go" },
  );
  path(
    [
      [cutCoil, COIL0],
      [t.bobine, { ...COIL, az: -63, el: 12, d: 32.5 }], //            the coil, on its word
      [t.toprincipe, COIL], //                                         the breath: round it, into act 2b's cut
    ],
    { from: "go", to: "go" },
  );
}
