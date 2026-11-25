// 01 · MENACE — from the first frame to « Alors… » (0 → tobench). Two cuts (topedal, tobur), as the plan asks.
//
// THE HOOK. The first frame (POSE0 / FIRST) is already in the cut: the molar opened, the bur biting on a slant (the
// wrist's `lean`), dust, the first drops at the nozzles, the pulp reddening. It moves by its subject from frame 1: the
// bur sinks (`bite`), the wrist sways (`lean` ± 3°), the pulp goes on reddening; the camera only drifts.
//   « Ton nerf chauffe »            the pulp named on « nerf », red, under the bur — punch on « chauffe »
//   « Et la roulette ne le touche   the roulette named on its word; the camera glides down into the cut: between the
//     même pas »                    bur's tip and the red pulp, the whole thickness of enamel and dentin
//   « À vide… 400 000 tours »       the handpiece leaves the tooth (`lift` on « vide »), the camera rises with it and
//                                   pulls back; the turbine climbs to full speed from « jusqu'à » to « minute », #rpm
// A CUT (topedal): the dentist's shoe on the pedal, named on its words; on « lâche » the shoe lifts — and the air goes
//   on running (the film does not answer).
// A CUT (tobur): the bur in its cavity, close; the camera pushes and stops dead on « s'arrête », the dust settles: the
//   picture freezes on « quand ? ». (The mouth's heat was reset while the cabinet was on screen: the wave starts again.)
// THE SCENE. The camera opens on the cut molar: the heat front crosses the enamel, the dentin, reaches the pulp, each
//   layer lit and named on its word; the pulp goes signal on « nerf » (punch). The gauge comes on « Quelques degrés »
//   and touches its red line on « il peut ne pas s'en remettre » while the camera closes on the pulp. On « Son
//   rempart » the camera climbs the bur to the head, full on its halo: the nozzles light on « roulette » (punch), and
//   the camera keeps closing slowly on the head into « Alors… ». Act 2 cuts to the bench at tobench.
import { setAct } from "@kit/overlay.js";
import { glide } from "@kit/direct.js";
import { SET, POSE0, VIEW, STAGED, CABINED, LOOK } from "./world.js";

/* ── the poses (lean ≈ 23–26: the head stands up and to the right of the bite, +x) ── */
const P = { fov: 28, side: 0, roll: 0, drift: 0.3, dof: 0 };
// the hook, a breath later: the same frame, pushed in and a few degrees round — moving from frame 1 (retouche 21/11)
const HOOK1 = { ...POSE0, az: -19, d: 48, el: -8, shift: 30 }; // shift 30: the head's label (1.88) stays under the header
// down into the cut: the bur's tip on top, the red pulp below, the enamel and dentin between
// az −9 (was −15, retouche 21/11): the dive keeps turning
const GAP = { ...POSE0, tx: 2.2, ty: 2.6, tz: 0.6, d: 50, az: -9, el: -5, fov: 40, shift: 0, side: -20 }; // shift 0: the head's label stays under the header's last row
// the handpiece off the tooth (lift 9), spinning free: the head under the #rpm panel, the bur toward the tooth below
const FREE = { ...P, tx: 12, ty: 25, tz: 3.2, d: 122, az: -30, el: 4, fov: 32, shift: 100 };
// the cabinet: the dentist's shoe on the pedal (VIEW.pedal, a few degrees round while the foot lifts)
// closer and lower than VIEW.pedal (retouche 21/11): the glass shoe stands bigger, its upper against the dark room
const PEDAL0 = { ...VIEW.pedal, tx: -48, az: -25, d: 180, el: 5, shift: 160 }; // tx −48: the pedal's label clear of TikTok's buttons // lower than VIEW.pedal: only the shin's label in the top slot
const PEDAL1 = { az: -34, d: 168 };
// the bur's end in its cavity, close (VIEW.bur re-aimed on the lean), then a push that stops dead
const BUR0 = { ...P, tx: 2.3, ty: 7.0, tz: 0.8, d: 40, az: -24, el: 3, fov: 30, shift: 120, dof: LOOK.dof };
const BUR1 = { d: 33, az: -21 };
// the molar cut open, the crown and the pulp chamber: the heat front reads best this close (bouche journal)
const SEC = { ...P, tx: 0.8, ty: 2.5, tz: 0.5, d: 64, az: -18, el: 6, fov: 32, shift: 60, dof: 0 };
// then the camera goes down a layer with the front on each word (« la dentine », « ta pulpe ») — retouche 21/11
const SEC2 = { tx: 0.75, ty: 2.35, d: 62, az: -15, el: 5 };
const SEC3 = { tx: 0.7, ty: 1.85, d: 56, az: -10, el: 4 };
const SEC4 = { tx: 0.6, ty: 1.35, d: 50, az: -4, el: 4 };
// the pulp and its nerve, close, under the #gauge panel
const PULP = { ...P, tx: 0.5, ty: 0.6, tz: 0.5, d: 44, az: 1, el: 3, fov: 30, shift: 30, dof: LOOK.dof };
// up the bur to the head, full on its halo (VIEW.head re-aimed on the lean), then closer into « Alors… »
const HEAD1 = { ...P, tx: 8.4, ty: 16, tz: 2.3, d: 100, az: -30, el: 8, fov: 30, shift: 120, dof: LOOK.dof };
const HEAD2 = { d: 90, az: -32 };

export default function acte1({ D, world }) {
  const { tl, st, now, shot, cut, chip, follow, show, hide, panel, punch } = D;
  const t = D.times({
    nerf: "accroche:nerf", chauffe: "accroche:chauffe", roulette: "accroche:roulette", pas: "accroche:pas", accroche$: "accroche$",
    vide: "promesse:vide", jusqua: "promesse:jusqu", minute: "promesse:minute",
    topedal: "topedal", dentiste: "promesse:dentiste", lache: "promesse:lâche", pedale: "promesse:pédale",
    tobur: "tobur", arrete: "promesse:arrête", quand: "promesse:quand",
    scene: "scene", traverse: "scene:traverse", email: "scene:émail", dentine: "scene:dentine", vers: "scene:vers",
    pulpe: "scene:pulpe", nerf2: "scene:nerf", quelques: "scene:quelques", degres: "scene:degrés", secondes: "scene:secondes",
    il: "scene:il", son: "scene:son", roulette2: "scene:roulette", scene$: "scene$", tobench: "tobench",
  });
  const { hero, mouth, cabinet } = world;
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /* ── the hook: « Ton nerf chauffe. Et la roulette ne le touche même pas. » ── */
  shot(0, 1.7, HOOK1, glide(2.6, 0.8)); // a push, fast from frame 1, handed to the dive into the cut
  shot(1.7, t.accroche$ + 0.3 - 1.7, GAP, glide(0.8, 0.4), HOOK1.d);
  st(0, 1.1, { heat: 0.62 }, "sine.out"); // the pulp goes on reddening…
  st(0, 0.25, { hot: 1, spot: 0.85 }, "power2.out"); // …and beats, from frame 1 (2nd beat on « chauffe »); the spot throbs with it
  st(0.25, 0.35, { hot: 0.6, spot: 0.55 }, "sine.inOut");
  st(0.6, 0.25, { hot: 1, spot: 0.85 }, "power2.out");
  st(0.85, 0.3, { hot: 0.6, spot: 0.55 }, "sine.inOut");
  st(1.15, 0.25, { hot: 1, spot: 0.85 }, "power2.out"); // 3rd beat
  st(1.4, 0.45, { hot: 0.6, spot: 0.55 }, "sine.inOut");
  st(1.85, 0.25, { hot: 1, spot: 0.85 }, "power2.out"); // 4th beat, as the camera dives into the cut
  st(2.1, 0.6, { hot: 0.85, spot: 0.7 }, "sine.inOut");
  st(0, t.vide, { bite: 0.35 }, "power1.out"); // the bur sinks, from frame 1
  st(0, 0.4, { lean: 26.5 }, "sine.out"); // the wrist works the bur: short strokes, moving from frame 1
  st(0.4, 0.45, { lean: 24.2 }, "sine.inOut");
  st(0.85, 0.45, { lean: 26.8 }, "sine.inOut");
  st(1.3, 0.4, { lean: 24.6 }, "sine.inOut");
  st(1.7, 0.4, { lean: 26.2 }, "sine.inOut");
  st(2.1, 0.4, { lean: 24 }, "sine.inOut");
  st(2.5, 0.4, { lean: 25.6 }, "sine.inOut");
  st(2.9, 0.7, { lean: 23 }, "sine.inOut");
  punch(t.chauffe, 0.06);
  follow("chip-pulpe", mouth.A.pulp, -330, -90);
  show("#chip-pulpe", t.nerf + 0.04, 0.2);
  hide("#chip-pulpe", t.vide - 0.2, 0.12);
  follow("chip-roulette", hero.A.nozzles, -250, -24); // on the head (its nozzles), not on the bur: the fraise is named in act 2
  show("#chip-roulette", t.roulette, 0.2);
  hide("#chip-roulette", t.accroche$ + 0.2, 0.12);

  /* ── « À vide, elle tourne jusqu'à quatre cent mille tours par minute. » ── */
  st(t.vide, 1.1, { lift: 9 }, "power2.inOut");
  st(t.vide, 0.45, { dust: 0 }, "power2.out");
  shot(t.vide - 0.15, t.topedal - t.vide + 0.15, FREE, "sine.inOut", GAP.d);
  st(t.jusqua, t.minute - t.jusqua, { spin: 1 }, "power1.inOut");
  panel("#rpm", t.jusqua - 0.12, t.topedal - 0.3);

  /* ── CUT: « Et si ton dentiste lâche la pédale… » ── */
  // the mouth is unseen now: its heat is reset, the bur back in its cavity (the scene's wave starts from the bite)
  cut(t.topedal, SET.CABINET, PEDAL0, { ...CABINED, press: 1, foot: 1, air: 1, mood: 1, lift: 0, dust: 1, heat: 0.08, spot: 0.25, hot: 0 });
  shot(t.topedal, t.tobur - t.topedal, PEDAL1, glide(1.3, 0.6));
  chip("chip-dentiste", cabinet.A.foot, -250, -90, t.dentiste, t.tobur - 0.16);
  chip("chip-pedale-a", cabinet.A.pedal, -40, 330, t.pedale, t.tobur - 0.16); // under the plate: the shin keeps the top slot
  st(t.lache, 0.4, { foot: 0, press: 0 }, "power2.out"); // the shoe lifts — the air goes on (no answer)

  /* ── CUT: « …elle s'arrête quand ? » — the picture freezes ── */
  cut(t.tobur, SET.MOUTH, BUR0, { ...STAGED, lift: 0, spin: 0.5, bite: 0.35, lean: 23, section: 1, dust: 1, spray: 0.3, mood: 1 });
  shot(t.tobur, t.quand - t.tobur, BUR1, "expo.out");
  st(t.quand, 0.6, { dust: 0 }, "power2.out"); // the dust settles

  /* ── the scene: « La chaleur traverse l'émail, la dentine, vers ta pulpe : ton nerf. » ── */
  shot(t.scene - 0.3, t.email + 0.1 - t.scene + 0.3, SEC, glide(0.4, 1.0), BUR1.d); // the cut is framed when « l'émail » is said
  // the camera steps down with the front: a layer on « dentine », the pulp on « pulpe »
  shot(t.email + 0.1, t.dentine - 0.15 - (t.email + 0.1), SEC2, glide(1.0, 0.8));
  shot(t.dentine - 0.15, t.pulpe - t.dentine, SEC3, glide(1.4, 0.6));
  shot(t.pulpe - 0.15, t.quelques - (t.pulpe - 0.15), SEC4, glide(1.4, 0.5));
  // the spot at the bite stays small through the wave: what moves is the front's line, layer by layer, not a stain
  st(t.traverse, t.email + 0.55 - t.traverse, { heat: 0.4, spot: 0.35 }, "sine.inOut");
  st(t.email, 0.25, { litEnamel: 0.7 }, "power2.out");
  st(t.email + 0.55, 0.4, { litEnamel: 0 }, "sine.inOut"); // short: it blooms
  st(t.dentine - 0.2, 0.75, { heat: 0.85 }, "sine.inOut");
  st(t.dentine, 0.25, { litDentin: 1 }, "power2.out");
  st(t.vers, 0.6, { heat: 1 }, "sine.inOut");
  st(t.pulpe, 0.5, { hot: 0.45 }, "sine.inOut"); // the front reaches the pulp: it starts to glow
  st(t.pulpe, 0.25, { litPulp: 1 }, "power2.out");
  st(t.pulpe, 0.4, { litDentin: 0.3 }, "sine.inOut"); // the layer it left dims: the eye goes down with it
  st(t.nerf2 - 0.15, 0.45, { hot: 1 }, "power2.out");
  punch(t.nerf2, 0.06);
  chip("chip-email", mouth.A.enamel, -250, -60, t.email, t.quelques - 0.08);
  chip("chip-dentine", mouth.A.dentin, -260, 10, t.dentine, t.quelques - 0.08);
  show("#chip-pulpe", t.pulpe, 0.2);
  hide("#chip-pulpe", t.quelques - 0.08, 0.12);
  st(t.quelques - 0.06, 0.5, { litDentin: 0, litPulp: 0 }, "sine.inOut");

  /* ── « Quelques degrés de trop, quelques secondes… il peut ne pas s'en remettre. » ── */
  panel("#gauge", t.quelques + 0.05, t.son - 0.4); // after the three labels have left the top slot
  st(t.degres - 0.05, 0.6, { gauge: 0.6, spot: 0.7 }, "power2.out"); // the hot spot grows with the degrees (to 1 at the couture)
  st(t.secondes - 0.1, 0.6, { gauge: 0.78, spot: 1 }, "power2.out");
  st(t.il, 0.35, { gauge: 0.8 }, "power2.out"); // on its red line, and it stays
  shot(t.quelques, t.son - 0.5 - t.quelques, PULP, glide(0.8, 0.5), SEC4.d);

  /* ── « Son rempart sort de la roulette. » — up the bur to the head (slower since the retouche of 21/11: 2.3 s) ── */
  shot(t.son - 0.5, t.scene$ + 0.4 - (t.son - 0.5), HEAD1, glide(0.7, 0.7), PULP.d);
  st(t.roulette2, 0.4, { litNozzles: 0.8 }, "power2.out");
  punch(t.roulette2, 0.06);
  show("#chip-roulette", t.roulette2, 0.2);
  hide("#chip-roulette", t.tobench - 0.75, 0.12); // gone before « Alors… »
  // (souffle) « Alors… » — closer, slowly; only the drops move
  shot(t.scene$ + 0.4, t.tobench - t.scene$ - 0.4, HEAD2, glide(0.8, 1.2), HEAD1.d);

  // the couture: act 3 finds the molar closed (docs/055-actes.md) — set while the bench is on screen
  now(t.tobench, { section: 0 });
}
