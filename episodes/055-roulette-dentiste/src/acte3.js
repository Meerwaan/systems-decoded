// 03 · RÉPONSE — the bite and the jets (tozero → toverdict). The climax, in two shots, both in the mouth, the molar CUT
// OPEN (section 1, the first image's state): the heat is read in the plain section, layer by layer.
//
//   A  43.99 (cut) → 48.95  « La fraise mord l'émail. Elle ralentit de moitié. Elle frotte. Ta dent chauffe. »
//      The hook's own frame (POSE0), then ONE move down and round onto the section while the heat crosses it. The front
//      of the heat is born at the bite on « mord » and stops at each border, its layer lit and named on the word:
//      ÉMAIL (« l'émail »), DENTINE (« frotte »), PULPE · TON NERF (« chauffe ») — the spot at the bite is kept small
//      (≤ 0.6) so that the moving front, not a blot, is the brightest thing that moves (acte1's weakness, 10.2–12.8).
//      #rpm on « ralentit de moitié » (400 000 → 200 000), #gauge on « Ta dent chauffe ».
//   B  48.95 (cut) → 57.53  « Trois jets frappent la fraise. L'eau avale la chaleur… et l'emporte, en brume. En labo,
//      la pulpe prend à peine un degré et demi. Ton nerf est sauf. »
//      Three quarters from a little ABOVE the head (never from below: the dark head is lost and the jets read as
//      sticks, 29.3–30.3), the head dark on its halo, the three nozzles, the bur, the cut tooth under them. NO cut on
//      the jets' hit: the nozzles light on « Trois », the jets hit on « frappent », the mist bursts in the same frame.
//      Then one move pulls back with the droplets that carry the heat away (the front walks BACK to the bite), and
//      settles on the section: #gauge falls far under its red line, the lab's label on the pulp; « sauf » turns the
//      pulp, the whole tooth and the pulp's own label green, mood 1 → 0 there and not before.
import { setAct } from "@kit/overlay.js";
import { SET, POSE0, STAGED, CONTACT } from "./world.js";

/* ── the poses (found with `look`; the head stands at ≈ [9, 19, 2.4] when the bur bites with lean 23–24) ── */
const P = { roll: 0, side: 0, drift: 0.3, dof: 0 };
const HEAD_LEAN = [9, 19, 2.4];
const mix = (a, b, u) => a.map((v, i) => Math.round((v + (b[i] - v) * u) * 10) / 10);
// A: from the hook's frame down and round onto the cut — the bite on top, the pulp under it, the three layers between
const A0 = { ...P, ...POSE0 };
const A1 = { tx: 2.2, ty: 4.2, tz: 0.6, d: 42, az: -18, el: -6, fov: 42, shift: 60, side: -20 };
// retouche: A2 a little wider and to the right (d 35 → 40, side −20 → 15, shift 90 → 110), A3 backs off (34 → 48): the
// path leaves A2 slowly, so the crown only fits whole at 48,2 if A2 is already looser; the pulp stays over the captions
const A2 = { tx: 2.0, ty: 4.6, tz: 0.6, d: 40, az: -11, el: -3, fov: 40, shift: 110, side: 15 };
const A3 = { d: 48, az: -8, el: -2, shift: 130, side: 20 };
// B: the nozzles, the bur and the bite in one frame, a little from above
const JET = mix(CONTACT, HEAD_LEAN, 0.45);
const B0 = { ...P, fov: 30, tx: JET[0], ty: JET[1], tz: JET[2], d: 66, az: -36, el: 7, shift: 150, side: 0 };
const B1 = { d: 60, az: -30, el: 9 };
// …pulled back with the droplets that leave, down onto the section
const B2 = { ty: JET[1] - 1.5, d: 70, az: -25, el: 9, shift: 130 };
// retouche: C0 sits lower (shift 230 → 150) so the settled mist stays under #gauge, then rises back to fin's seam
const C0 = { tx: 0.8, ty: 2.6, tz: 0.3, d: 80, az: -19, el: 6, fov: 32, shift: 150 };
const C1 = { d: 74, az: -13, el: 5, shift: 190 };
const C2 = { d: 72, az: -11, el: 5, shift: 230 }; // the seam fin takes over: unchanged

/* ── the state ── */
// the mouth as this act finds it: the molar cut open, the bur just above its cavity, spinning free, the jets short
const HERE = {
  ...STAGED, section: 1, lean: 24, lift: 0.6, bite: 0.25, air: 1, water: 1, spin: 1,
  spray: 0.25, mist: 0, cool: 0, carry: 0, heat: 0, spot: 0, hot: 0, safe: 0, dust: 0,
  litEnamel: 0, litDentin: 0, litPulp: 0, litNozzles: 0.35, litRotor: 0, litBur: 0, litBearings: 0,
  gauge: 0.3, mood: 1,
};
const SIGNAL = "#FF5B2E";
const VEILLE = "#5CFFB0";

export default function acte3({ D, world }) {
  const { tl, st, cut, path, jolt, punch, chip, panel } = D;
  const { hero, mouth } = world;
  const t = D.times({
    tozero: "tozero", zero: "zero", mord: "zero:mord", email: "zero:émail", ralentit: "zero:ralentit", moitie: "zero:moitié",
    frotte: "zero:frotte", dent: "zero:dent", chauffe: "zero:chauffe", zero$: "zero$",
    tojets: "reponse:trois-0.14", trois: "reponse:trois", frappent: "reponse:frappent", fraise: "reponse:fraise",
    eau: "reponse:eau", chaleur: "reponse:chaleur", emporte: "reponse:emporte", brume: "reponse:brume",
    labo: "reponse:labo", pulpe: "reponse:pulpe", degre: "reponse:degré", nerf: "reponse:nerf", sauf: "reponse:sauf",
    toverdict: "toverdict",
  });
  setAct(tl, 3, t.zero);

  /* ── A · « La fraise mord l'émail. » ── */
  cut(t.tozero, SET.MOUTH, A0, HERE);
  path([[t.tozero, A0], [t.ralentit, A1], [t.dent, A2], [t.tojets - 0.01, A3]]);
  st(t.mord - 0.06, 0.22, { lift: 0 }, "power2.in"); // down into its cavity…
  st(t.mord + 0.12, 0.7, { bite: 0.45 }, "power2.out"); // …and it digs
  st(t.mord + 0.1, 0.25, { dust: 1 }, "power2.out");
  jolt(t.mord + 0.14, 0.25, 0.4);
  st(t.mord + 0.1, t.email + 0.5 - t.mord, { heat: 0.38, spot: 0.08 }, "sine.inOut"); // the front crosses the enamel…
  st(t.email, 0.22, { litEnamel: 0.6 }, "power2.out");
  st(t.email + 0.5, 0.4, { litEnamel: 0 }, "sine.inOut"); // short: it blooms
  chip("chip-email-c", mouth.A.enamel, 40, -90, t.email, t.tojets - 0.15);
  st(t.email + 0.6, t.frotte - t.email - 0.6, { heat: 0.44 }, "sine.inOut"); // …and waits at the border

  /* ── « Elle ralentit de moitié. » ── */
  panel("#rpm", t.ralentit - 0.25, t.frotte - 0.2);
  // not « À vide » any more (acte1's) — and on the LEFT of the header: its right end is where the shank and the head pass
  tl.set("#rpm-t", { textContent: "Tours par minute · dans l'émail" }, t.ralentit - 0.26);
  tl.set("#rpm-k", { textContent: "" }, t.ralentit - 0.26);
  st(t.ralentit, t.moitie + 0.25 - t.ralentit, { spin: 0.5 }, "power2.out"); // 400 000 → 200 000
  st(t.mord, t.dent - t.mord, { lean: 25.2 }, "sine.inOut"); // the wrist, slowly

  /* ── « Elle frotte. » ── */
  st(t.frotte, 0.5, { bite: 0.6, spot: 0.14 }, "power2.out");
  st(t.frotte, t.dent - t.frotte + 0.1, { heat: 0.8 }, "sine.inOut"); // the front crosses the dentin
  st(t.frotte, 0.22, { litDentin: 0.75 }, "power2.out");
  st(t.dent, 0.45, { litDentin: 0 }, "sine.inOut");
  chip("chip-dentine-c", mouth.A.dentin, -120, -80, t.frotte, t.tojets - 0.15);

  /* ── « Ta dent chauffe. » ── */
  st(t.dent, t.chauffe + 0.2 - t.dent, { heat: 0.97 }, "sine.inOut"); // it touches the pulp
  st(t.chauffe - 0.05, 0.5, { hot: 0.9, spot: 0.3 }, "power2.out");
  st(t.chauffe, 0.22, { litPulp: 0.8 }, "power2.out");
  st(t.chauffe + 0.5, 0.35, { litPulp: 0 }, "sine.inOut");
  punch(t.chauffe, 0.06, { up: 0.08, hold: 0.2, down: 0.5 });
  tl.set("#chip-pulpe-c", { color: SIGNAL }, t.chauffe - 0.01);
  // ONE placement for this id (the last follow of an id places it the whole film): on the pulp's roof, under « Dentine »
  chip("chip-pulpe-c", mouth.A.dentin, -60, 60, t.chauffe, t.tojets - 0.15);
  panel("#gauge", t.dent - 0.25, t.tojets - 0.3); // out before the cut
  st(t.dent, t.chauffe + 0.4 - t.dent, { gauge: 0.78 }, "power2.out"); // to its red line

  /* ── B · « Trois jets frappent la fraise. » — the hit is seen whole: no cut on it ── */
  cut(t.tojets, SET.MOUTH, B0, {
    ...HERE, lift: 0, bite: 0.6, spin: 0.5, lean: 23.6, heat: 0.97, spot: 0.45, hot: 0.9, dust: 1, gauge: 0.78,
  });
  path([[t.tojets, B0], [t.eau, B1], [t.brume, B2], [t.labo + 0.5, C0], [t.sauf, C1], [t.toverdict, C2]]);
  st(t.trois, 0.22, { litNozzles: 1 }, "power2.out");
  chip("chip-buses-c", hero.A.nozzles, -330, -70, t.trois, t.eau - 0.1);
  st(t.frappent - 0.05, 0.25, { spray: 1 }, "power2.out"); // the three jets reach the bur's end
  st(t.frappent + 0.05, 0.7, { mist: 1 }, "power2.out"); // the mist bursts in a cone
  st(t.frappent + 0.05, 0.5, { cool: 1 }, "sine.out");
  jolt(t.frappent + 0.12, 0.4, 0.5);
  st(t.frappent + 0.3, 0.9, { dust: 0.3 }, "sine.inOut");
  chip("chip-fraise-c", hero.A.bur, -300, 10, t.fraise, t.chaleur);

  /* ── « L'eau avale la chaleur… » ── */
  chip("chip-eau-c", hero.A.jet, 70, 60, t.eau, t.brume + 0.3);
  st(t.eau, 0.6, { carry: 1 }, "power2.out"); // signal droplets leave the tip
  st(t.eau + 0.2, t.chaleur + 0.45 - t.eau - 0.2, { spot: 0.2, heat: 0.7, hot: 0.6 }, "sine.inOut"); // the front walks back

  /* ── « et l'emporte, en brume. » ── */
  st(t.emporte, t.brume + 0.4 - t.emporte, { spot: 0.04, heat: 0.3, hot: 0.35 }, "sine.inOut");
  st(t.emporte + 0.2, t.brume + 0.5 - t.emporte, { carry: 0 }, "sine.in"); // the last ones fly off with the mist
  st(t.emporte, t.labo - t.emporte, { lean: 24.3 }, "sine.inOut");

  /* ── « En labo, la pulpe prend à peine un degré et demi. » ── */
  st(t.labo - 0.2, 1.0, { heat: 0, spot: 0 }, "sine.inOut");
  st(t.labo, 1.0, { hot: 0.08 }, "sine.inOut"); // « à peine »
  panel("#gauge", t.labo - 0.2, t.nerf - 0.35);
  st(t.pulpe, t.degre - t.pulpe, { gauge: 0.25 }, "sine.inOut"); // far under its red line
  chip("chip-labo-c", mouth.A.pulp, -330, 90, t.labo, t.nerf - 0.35);
  // retouche: the mist settles while #gauge is up (its streaks rose through the panel), back to the full cone for fin
  st(t.labo - 0.35, 0.8, { mist: 0.2 }, "sine.inOut");
  st(t.nerf - 0.35, t.toverdict - t.nerf + 0.35, { mist: 1 }, "sine.inOut");

  /* ── « Ton nerf est sauf. » ── */
  chip("chip-pulpe-c", mouth.A.dentin, -60, 60, t.nerf, t.toverdict - 0.24);
  st(t.sauf, 0.6, { safe: 1, hot: 0 }, "power2.out");
  st(t.sauf, 0.4, { mood: 0 }, "sine.inOut");
  tl.to("#chip-pulpe-c", { color: VEILLE, duration: 0.3, ease: "sine.out" }, t.sauf);
  punch(t.sauf, 0.06, { up: 0.08, hold: 0.2, down: 0.45 });
  st(t.labo, t.toverdict - t.labo, { lean: 24 }, "sine.inOut");
}
