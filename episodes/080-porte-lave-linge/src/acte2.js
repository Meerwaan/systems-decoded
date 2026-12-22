// 02 · AUTOPSIE — ouvre, eclate (`tobench` → `principe`). "Alors… on l'ouvre.": the lock alone in front of the lit porthole,
// it comes apart ON the word, from the hook to the blade; then one organ per word, each doing what it does: the hook comes
// in, the slide catches it, the resistance glows, the blade bends and seats the pawl — and everything goes but the blade.
// The camera never settles: one path per cut, entering and leaving at speed.
import { setAct } from "@kit/overlay.js";
import { VIEW, SET, BENCHED, SECTION, LOCK, L, SHOW } from "./world.js";

export default function acte2({ D, world }) {
  const { tl, st, cut, path, chip } = D;
  const A = world.verrou.A;
  const t = D.times({
    ouvre: "ouvre", tobench: "tobench", explode: "explode", une: "eclate:une", bloque: "eclate:bloque", crochet: "eclate:crochet",
    resistance: "eclate:résistance", chauffe: "eclate:chauffe", coeur: "eclate:cœur", bilame: "eclate:bilame", principe: "principe",
  });
  setAct(tl, 2, t.ouvre);
  const toBlade = t.principe - 0.16; // acte2b cuts here

  // "Alors… on" — shut, whole, a slow turn. "l'ouvre" — the hook unlatches just under the word, the pieces leave one after
  // the other (the cascade is in verrou.js · EX); the camera keeps turning the same way after the last one has landed.
  cut(t.tobench, SET.SCENE, VIEW.show, BENCHED);
  const apart = t.une - 0.05;
  path([
    [t.tobench, { ...VIEW.show, az: -53, el: 10, d: 47 }],
    [t.explode, { ...VIEW.show, az: -47.5, d: 45.5 }],
    [t.explode + 0.4, { ...L(SHOW, 0, -0.5, 1.6), az: -44.5, el: 14, d: 53, side: 62, shift: 138, roll: 4 }],
    [t.explode + 1.05, { ...VIEW.exploded, az: -40.5, d: 54.5 }],
    [apart, { ...VIEW.exploded, az: -36, el: 20.5, d: 52.5 }],
  ]);
  st(t.explode - 0.08, 0.1, { explode: 0.03 }, "sine.in");
  st(t.explode + 0.02, 1.4, { explode: 1 }, "none");

  // "une pièce bloque le crochet" — cold and free: the door's hook comes in, the slide springs up behind its barb on the word
  // (22/12: in its real place, behind the steel, the lit drum at full speed right behind it — no more little box in the dark)
  const inside = { ...VIEW.climax, ...L(LOCK.home, -0.4, 0.3, 1.6), side: -20, shift: 125, dof: 8 };
  const hot = t.resistance - 0.2; // "une résistance": the lock alone, close, lit
  cut(apart, SET.SCENE, inside, { ...SECTION, lamp: 0.8, place: 0.55, motor: 1, spin: 1, power: 0, heat: 0, bend: 0, slide: 1, door: 6 });
  st(apart + 0.02, t.bloque - apart - 0.06, { door: 0 }, "power2.out");
  st(t.bloque, 0.1, { slide: 0 }, "power3.in");
  D.jolt(t.bloque + 0.09, 0.25, 0.35);
  chip("chip-crochet", null, 96, 470, t.crochet - 0.04, t.resistance - 0.2);

  // "une résistance chauffe…" the pill lights and the heat climbs · "le cœur" the blade bends, the pawl goes home
  st(t.resistance, 0.3, { power: 1 }, "power2.out");
  st(t.chauffe - 0.15, 0.95, { heat: 1 }, "sine.inOut");
  chip("chip-resistance", null, 96, 470, t.resistance, t.coeur - 0.24);
  st(t.coeur - 0.25, 0.8, { bend: 1 }, "sine.inOut");
  st(t.bilame - 0.2, 0.42, { solo: 1 }, "sine.inOut");
  chip("chip-bilame", null, 96, 470, t.bilame - 0.04, toBlade - 0.13);
  path([
    [apart, { ...inside, d: 36, az: 40, el: 6 }],
    [t.bloque, { d: 29.5, az: 46, el: 9 }],
    [hot, { d: 26, az: 53, el: 11 }],
  ]);
  cut(hot, SET.SCENE, VIEW.profile, { ...BENCHED, section: 1, place: 0.6, power: 0, heat: 0, bend: 0, slide: 0, door: 0 });
  path([
    [hot, { ...VIEW.profile, ...L(SHOW, 0.1, -0.6, 0.4), az: -50, el: 6, d: 29, shift: 122, side: -100 }],
    [t.chauffe, { ...L(SHOW, 0.1, -1.2, 0.3), az: -57, el: 9, d: 24.5, side: -115 }],
    [t.coeur + 0.2, { ...L(SHOW, 0.1, -0.3, 0.2), az: -56, el: 10, d: 25.5, shift: 130, side: -30 }],
    [toBlade, { ...L(SHOW, 0.3, -0.4, 0.1), az: -50, el: 13, d: 24, roll: 16, shift: 120, side: 0 }],
  ]);
}
