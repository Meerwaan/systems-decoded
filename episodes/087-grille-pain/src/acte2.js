// 02 · AUTOPSIE — ouvre, eclate (`tobench` → `principe` − 0.16): THE TOASTER OPENS. One shot, no cut. docs/087-actes.md › acte2.js
//   « Alors… » it stands whole, calm · « on l'ouvre » the shell rises, then every part leaves on its own axis (plan.js EXPLODE), the slice
//   stays · « ton levier… » lever and chariot go down together · the magnet is fed · the spring, squeezed · the blades shut, the wires redden
import { setAct } from "@kit/overlay.js";
import { VIEW, SET, BENCHED } from "./world.js";

export default function acte2({ D }) {
  const { tl, st, cut, path, chip } = D;
  const t = D.times({ tobench: "tobench", explode: "explode", levier: "eclate:levier", descend: "eclate:descend", chariot: "eclate:chariot", pain: "eclate:pain", souvent: "eclate:souvent", aimant: "eclate:aimant", retient: "eclate:retient", contre: "eclate:contre", ressort: "eclate:ressort", contacts: "eclate:contacts", allument: "eclate:allument", fils: "eclate:fils", principe: "principe" });
  const cR = t.contre - 0.06;
  setAct(tl, 2, t.tobench);
  const o = t.explode, end = t.principe - 0.16, X = VIEW.exploded;
  const w0 = { ...VIEW.whole, d: 90, az: 44, el: 11 }, w1 = { ...VIEW.whole, d: 97, az: 50, el: 13 };
  const L = { ...VIEW.exploded, fov: 34, tx: 15, ty: 8.5, tz: 0, d: 98, az: 58, el: 15, shift: 80 }; // the lever, the chariot AND the bread it carries
  const M = { ...VIEW.aimant, dof: 5 }, C = { ...VIEW.contacts, dof: 5 };
  const W = { ...VIEW.exploded, fov: 34, tx: 5, ty: 9.5, tz: 7, d: 65, az: 50, el: 17, shift: 90 };
  cut(t.tobench, SET.CUISINE, w0, { ...BENCHED, room: 0.8, sun: 1 });
  path([
    [t.tobench, w0], [o, w1],
    [o + 0.72, { ...X, d: 127, az: 52 }], [t.levier + 0.3, { ...X, d: 120, az: 59 }], // the whole view holds, still turning, until the lever is named
    [t.descend + 0.36, { ...L, d: 106, shift: 110 }], [t.chariot + 0.2, { ...L, d: 90, az: 60, tx: 16, tz: -1.5, shift: 112 }],
    [t.souvent, { ...L, tx: 19, ty: 12, tz: -9, d: 60, az: 58, el: 17, shift: 105 }], // over the lever, not through it
    [t.aimant + 0.14, { ...M, d: 36 }], [cR, { ...M, az: 50, d: 29 }],
  ]);
  // CUT on « contre » : from the coil, green, to the spring, crushed
  const R0 = { ...VIEW.ressort, tz: -0.5, d: 55, az: 48, el: 14 };
  cut(cR, SET.CUISINE, R0, {});
  path([
    [cR, R0], [t.ressort + 0.28, { ...VIEW.ressort, tz: 2, d: 46, az: 57 }],
    [t.contacts + 0.1, { ...C, d: 37, az: 64 }], [t.allument - 0.2, { ...C, dof: 0, tx: 18, d: 38, az: 62 }],
    [t.fils + 0.34, W], [end, { ...W, d: 62, az: 43 }],
  ]);

  /* ───────────── « on l'ouvre » : the cascade ───────────── */
  st(o, 1.08, { explode: 1 }, (u) => u ** 1.3); // the shell takes its time, then the parts follow each other
  // …each part lights up as it leaves (none dims another: all are held at the same level)
  const LIT = ["hiLevier", "hiChariot", "hiRessort", "hiAimant", "hiContacts"];
  LIT.forEach((k, i) => st(o + 0.3 + i * 0.09, 0.25, { [k]: 0.45 }, "sine.out"));
  st(t.levier - 0.12, 0.2, { hiRessort: 0, hiAimant: 0, hiContacts: 0, hiChariot: 0.45 });
  st(o + 0.5, 0.5, { fils: 0 });
  st(t.levier - 0.02, 0.46, { levier: 0, chariot: 0 }, "sine.inOut"); // the burnt slice stays in sight under the shell; the lever goes back up as it is named, to be pushed down
  // the cream shell passes behind the header: its shade deepens as long as it is there
  const hs = document.getElementById("hud-shade");
  hs.style.background = "linear-gradient(to bottom, rgba(7,10,12,calc(0.82 + 0.12 * var(--deep, 0))) 0, rgba(7,10,12,calc(0.72 + 0.2 * var(--deep, 0))) calc(72% + 14% * var(--deep, 0)), rgba(7,10,12,0) 100%)";
  tl.fromTo(hs, { "--deep": 0 }, { "--deep": 1, duration: 0.25, ease: "sine.out" }, o); tl.to(hs, { "--deep": 0, duration: 0.3, ease: "sine.inOut" }, t.pain);

  /* ───────────── each part does what it is said to do ───────────── */
  st(t.descend, t.chariot + 0.2 - t.descend, { levier: 1, chariot: 1 }, "power2.inOut");
  st(t.chariot + 0.1, 0.14, { contact: 1 }, "power2.in");
  st(t.aimant - 0.05, 0.25, { aimant: 1 });
  // the squeezed spring pushes and cannot rise
  st(t.ressort + 0.02, 0.1, { levier: 0.95 }, "sine.out"); st(t.ressort + 0.12, 0.12, { levier: 1 }, "sine.inOut");
  // the blades part a hair as we arrive, and shut on their word
  st(t.ressort + 0.3, 0.12, { contact: 0 }); st(t.contacts + 0.06, 0.16, { contact: 1 }, "power2.in");
  st(t.allument - 0.1, 0.4, { courant: 1 }); st(t.allument + 0.1, t.fils + 0.1 - t.allument, { fils: 0.85 }, "power1.in");
  st(t.allument, 0.5, { room: 0.42, sun: 0.6 });
  for (const [k, a, b] of [["hiLevier", t.levier, t.souvent], ["hiChariot", t.chariot, t.souvent], ["hiAimant", t.aimant, t.contre], ["hiRessort", t.ressort, t.contacts - 0.1], ["hiContacts", t.contacts, t.fils], ["hiFils", t.fils, end]]) { st(a - 0.12, 0.2, { [k]: 1 }); st(b - 0.2, 0.2, { [k]: 0 }); }

  const slot = [96, 470];
  chip("chip-levier", null, ...slot, t.levier + 0.34, t.chariot - 0.16); chip("chip-chariot", null, ...slot, t.chariot - 0.02, t.souvent - 0.15);
  chip("chip-aimant", null, ...slot, t.aimant - 0.05, cR - 0.16); chip("chip-ressort", null, ...slot, t.ressort - 0.05, t.contacts - 0.24);
  chip("chip-contacts", null, ...slot, t.contacts - 0.02, t.fils - 0.2); chip("chip-fils", null, ...slot, t.fils - 0.05, end - 0.13);
}
