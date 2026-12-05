// 03 · RÉPONSE — zero, reponse (tozero → toverdict). In cuts: one picture per breath.
// The plan, phrase by phrase: docs/063-actes.md § acte3.js (+ docs/063-actes-maj.md). Enters with a cut to VIEW.wide at
// `tozero` (acte2b leaves on POSE0, the façade just splitting); leaves at `toverdict` with `ink` 1, `marked` 1,
// `settle` 1 (fin cuts to the counter).
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, STAGED, SLOTS, CTRL, TANK, STACK } from "./world.js";

export default function acte3({ D }) {
  const { st, shot, cut, chip, punch, jolt } = D;
  const t = D.times({
    tozero: "tozero", houssen: "houssen", bFacade: "bFacade", part: "zero:part", et: "zero:Et",
    detecte: "zero:détecte", attaque: "zero:l'attaque", trigger: "trigger", jaillit: "reponse:jaillit",
    elle: "reponse:Elle", dernier: "reponse:dernier", avant: "reponse:Avant", butin: "reponse:butin",
    marque: "reponse:marqué", toverdict: "toverdict",
  });
  setAct(D.tl, 3, t.tozero);
  const [, SY, SZ] = SLOTS[0]; // the hero's centre in the safe (x 0)
  const P = { fov: 30, side: 0, roll: 0, drift: 0.3, dof: 0 };

  // « Comme à Houssen, en Alsace, l'an dernier. » — the whole station from across the road, the façade small but
  // lit, whole; the camera already closing in. The carton holds the top slot.
  const toBurst = t.bFacade - 0.08;
  cut(t.tozero, SET.STATION, VIEW.wide, { ...STAGED, smoke: 0, marked: 0 });
  shot(t.tozero, toBurst - t.tozero, { ...VIEW.wide, d: 4100, az: -24, el: 12 }, "sine.inOut", VIEW.wide.d);
  chip("chip-houssen", null, 96, 470, t.houssen - 0.1, toBurst - 0.14);

  // « La façade part. » — the result alone, the façade large: its plates fly, the flash dies into the smoke.
  cut(toBurst, SET.STATION, VIEW.hookWide, { ...STAGED, burst: 0, smoke: 0.1, marked: 0 });
  shot(toBurst, t.et - 0.12 - toBurst, { ...VIEW.hookWide, d: 600, az: -32, el: -1 }, "sine.out");
  st(t.bFacade, 1.9, { burst: 1 }, "power2.out");
  st(t.bFacade, 0.1, { flash: 1 }, "power2.out");
  st(t.bFacade + 0.1, 1.3, { flash: 0.15 }, "sine.out");
  st(t.bFacade, 1.4, { smoke: 1 }, "sine.out");
  jolt(t.bFacade + 0.04, 0.6);

  // « Et ici, dans le noir, le boîtier détecte l'attaque. » — in the safe, dark: the hero cassette, its box barely
  // breathing; the camera slides to the box; on « détecte » the veille jumps.
  const toSafe = t.et - 0.12;
  const BOX = [0, SY + CTRL.at[1], SZ + CTRL.at[2]];
  // the shell half-ghosted (`core` 0.45): the box's flank and its lens, the reservoir above it, seen through
  cut(toSafe, SET.STATION, VIEW.climax, { ...STAGED, burst: 1, smoke: 1, flash: 0, shell: 0.4, watch: 0.3, core: 0.45, marked: 0 });
  const ONBOX = { ...VIEW.climax, tx: BOX[0], ty: BOX[1], tz: BOX[2] + 2.5, d: 76, az: -66, el: 14, shift: 40 };
  const offBox = t.attaque + 0.4;
  shot(toSafe, t.detecte - 0.1 - toSafe, ONBOX, "sine.in");
  shot(t.detecte - 0.1, offBox - (t.detecte - 0.1), { ...ONBOX, d: 68, az: -72, el: 16 }, "sine.out");
  st(t.detecte - 0.04, 0.3, { sense: 1, watch: 1 }, "power2.out");
  chip("chip-boitier", null, 96, 470, t.detecte - 0.1, t.trigger - 0.2);
  punch(t.attaque, 0.06);

  // « L'encre jaillit dans la cassette. » — back along the top: the reservoir lets go over the bundle.
  const TOP = { ...P, tx: 0, ty: SY + TANK.at[1] - 3, tz: SZ - 8, d: 72, az: -62, el: 22, shift: 40 };
  shot(offBox, t.elle - 0.2 - offBox, TOP, "sine.inOut");
  st(t.trigger, 1.0, { jet: 1 }, "power1.out");
  st(t.trigger - 0.1, 0.3, { core: 0.7 }, "sine.out"); // the spray seen over the bundle
  st(t.elle - 0.3, 0.5, { core: 0.45 }, "sine.inOut");
  punch(t.jaillit, 0.06);

  // « Elle traverse la liasse. Billet après billet. Jusqu'au dernier. » — the camera runs along the tranche with the
  // ink front, back (−z) to front (+z); the header counts the bundle marked.
  const RUN = { ...P, tx: 0, ty: SY - 1, tz: SZ + STACK.z0 + 4, d: 72, az: -60, el: 14, shift: 50 };
  // retouche 01/12: a clean cut onto the tranche (the 0.5 s swing TOP → RUN was jerky), then the run with the front
  cut(t.elle - 0.2, null, RUN);
  shot(t.elle - 0.2, t.dernier - t.elle + 0.1, { ...RUN, tz: SZ + STACK.z1 - 2, az: -52 }, "none");
  st(t.elle, t.dernier - t.elle, { ink: 1, marked: 1 }, "none");
  st(t.dernier, 0.8, { settle: 0.25 }, "sine.inOut");

  // « Avant que la fumée retombe… le butin est marqué. » — pull back out of the safe, through the burst opening: the
  // smoke comes down onto the pavement and the four cassettes are seen marked, the alarm's red gone.
  // retouche 01/12: a cut out of the safe on « Avant » (the pull-back d 72 → 300 was jerky), framed tight so the safe's
  // top glass stays under the header; the pull to the exit pose only at the very end
  const OUT0 = { ...VIEW.vault, d: 250, az: -45, el: 13, shift: -5 };
  cut(t.avant - 0.1, null, OUT0);
  shot(t.avant - 0.1, t.butin - t.avant, { ...OUT0, az: -43 }, "sine.inOut");
  shot(t.butin - 0.1, t.toverdict - 0.05 - (t.butin - 0.1), { ...VIEW.vault, d: 300, az: -40, el: 12, shift: 40 }, "sine.in");
  st(t.dernier + 0.2, 0.9, { core: 0 }, "sine.inOut"); // the cassettes solid again, marked
  st(t.avant, t.toverdict - 0.15 - t.avant, { settle: 1 }, "sine.inOut");
  st(t.butin - 0.1, 0.4, { mood: 0 }, "sine.inOut");
  punch(t.marque, 0.06);
}
