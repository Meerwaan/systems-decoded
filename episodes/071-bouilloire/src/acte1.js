// 01 · MENACE — 0 → « Alors… » (accroche, promesse, scene). docs/071-actes.md « acte1.js », docs/071-actes-maj.md.
//
// THE HOOK (0 → 3.85). One move, no cut: from the first frame (POSE0, low at the worktop on the handle side, the window
// in contre-jour) the camera pushes in while the kettle boils and trembles; on « s'éteint » the rocker pops and its light
// goes out, the boil settles. On « sans aucun thermomètre » the camera rises and the body turns to glass where it stands:
// the water on the bare plate, no probe anywhere. On « Elle écoute la vapeur » it slides to the handle: the handle turns
// to glass, a head of steam runs down the conduit to the controller. The title card holds the top slot until ≈ 3.56: every
// frame of the hook keeps the kettle UNDER it (negative shift).
// THE PROMISE (3.85 → 9.82). A cut a breath before « Clac »: the disc, very close — it snaps. The camera pulls back up the
// conduit: the disc at the bottom, the water far above it behind the wall (« qui ne touche même pas l'eau »). A cut before
// « Et si » (the lid is on the other side: half a turn away): the lid from the window side, it lifts ajar on « couvercle »
// and the steam pours out of the gap; « qui la coupe ? » pushes in on it.
// THE SCENE (9.82 → 18.40). A cut: the kitchen wide, you leaving with the phone, the kettle steaming by the window. The
// camera flies to the plume in contre-jour (the window behind it) — « fuit » tints it signal. A cut: the conduit as the
// promise showed it, empty now, the disc still (« aucun clac »). A cut: the cuve from the side, in glass, the water going
// down, the plate starting to glow (« à sec »). Act 2 cuts on `tobench`.
//
// The spout is never sealed: the steam leaves by it in every frame (bouilloire.js draws it from `steam`).
import { setAct } from "@kit/overlay.js";
import { glide } from "@kit/direct.js";
import { POSE0, STAGED, VIEW, SET } from "./world.js";

/* ── the poses ── */
const P = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };
const CLOSE = { dof: VIEW.disc.dof };
// the push of the first second: closer, turning a little toward the window (parallax on the plume)
const HOOK_IN = { ...POSE0, d: 84, az: 58, el: 0 };
// « sans aucun thermomètre »: higher, the body in glass, the water on the bare plate — under the title
const CUVE_HOOK = { ...P, ...CLOSE, tx: 0, ty: 11, tz: 0, d: 74, az: 46, el: 20, fov: 36, shift: -150, side: -20, dof: 6 };
// « Elle écoute la vapeur »: the handle side, its column in glass, the conduit top to bottom (low: the title is still there)
const CONDUIT_HOOK = { ...P, tx: 8, ty: 13, tz: 0, d: 84, az: 60, el: 6, shift: -130 };
// « Clac »: the disc, very close, at the end of the conduit
const DISC = { ...VIEW.disc };
// « …qui ne touche même pas l'eau »: back up the conduit, the disc at the bottom, the water above it behind the wall
// (retouche 09/12) d 82 left the disc a dot under the jet's green column: the disc stays the subject, the water beside it
// behind the wall (the cuve is 2.5 cm away, at the disc's height)
const DISC_OUT = { ...P, tx: 8.5, ty: 6, tz: 0, d: 32, az: 60, el: 8, shift: 60 };
// « Et si ton couvercle ferme mal »: the lid from the window side (the bouilloire journal's pose), from a little lower
const LID_IN = { ...VIEW.lid, ty: 22, d: 74, az: -42, el: 12, shift: -40 };
const LID = { ...VIEW.lid, ty: 24, d: 64, az: -38, el: 16, shift: -20 };
const LID_PUSH = { d: 58, az: -34, el: 18 };
// « Tu as quitté la cuisine »: the kitchen wide, you leaving by the right
const ROOM = { ...P, tx: 40, ty: 20, tz: 20, d: 410, az: 38, el: 6, fov: 40, shift: -30 };
// « la vapeur fuit par le couvercle »: the plume in contre-jour, the window behind it on the left
const PLUME = { ...P, tx: -10, ty: 30, tz: 0, d: 110, az: 66, el: 4, fov: 40, shift: -40, side: -60 };
const PLUME_END = { d: 100, az: 61, el: 6 };
// « mais aucun clac »: the conduit as the promise showed it — empty, the disc still
const CONDUIT = { ...P, tx: 9.8, ty: 10, tz: 0, d: 60, az: 62, el: 8, shift: 60 };
const CONDUIT_IN = { tx: 10.3, ty: 6.5, d: 34, az: 56, el: 12, shift: 90 };
// « Donc l'eau baisse… à sec »: the cuve from the side, in glass, a slow orbit
const CUVE_SIDE = { ...P, ...CLOSE, tx: 0, ty: 12, tz: 0, d: 82, az: -26, el: 8, fov: 36, shift: 60, dof: 6 };
const CUVE_SIDE_END = { az: -12, el: 12, d: 72 };

// the header's shade (kit/brand.css #hud-shade) and a darker one for the bright close-ups (the acts row must keep 4.5:1)
const SHADE = "linear-gradient(to bottom, rgba(7, 10, 12, 0.82) 0, rgba(7, 10, 12, 0.72) 72%, rgba(7, 10, 12, 0) 100%)";
const SHADE_DARK = "linear-gradient(to bottom, rgba(7, 10, 12, 0.9) 0, rgba(7, 10, 12, 0.86) 72%, rgba(7, 10, 12, 0) 100%)";

export default function acte1({ D }) {
  const { tl, st, shot, cut, chip, punch, jolt, path } = D;
  const t = D.times({
    off: "off", sans: "accroche:sans", choc: "choc", elle: "accroche:Elle", vapeur: "vapeur", accEnd: "accroche$",
    clac: "clac", un: "promesse:un", eau: "promesse:l'eau$", et: "promesse:Et", couvercle: "couvercle", coupe: "promesse:coupe",
    tu: "scene:Tu", quitte: "quitte", leau: "scene:L'eau", bout: "bout", fuit: "fuit", mais: "scene:mais", noclac: "noclac",
    donc: "scene:Donc", baisse: "scene:baisse", resistance: "scene:résistance", sec: "sec", tobench: "tobench",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /* ═════════════ THE HOOK — one move ═════════════ */
  // the push of the first second (fast at the start: the hook moves from frame 1, the kettle trembles in its boil)
  const toCuve = t.sans - 0.06;
  shot(0, toCuve, HOOK_IN, glide(2.2, 0.7), POSE0.d);
  // « s'éteint »: the rocker pops (its light out), the boil settles, the steam thins (never stops dead)
  st(t.off, 0.05, { rocker: 0 }, "none");
  st(t.off + 0.05, 1.5, { boil: 0.4 }, "sine.out");
  st(t.off + 0.05, 1.2, { steam: 0.6 }, "sine.out");
  // « sans aucun thermomètre »: up over the shoulder, the body in glass — the water on the bare plate, nothing in it
  const atCuve = t.choc + 0.5;
  shot(toCuve, atCuve - toCuve, CUVE_HOOK, glide(0.7, 0.5), HOOK_IN.d);
  st(t.sans, t.choc + 0.03 - t.sans, { see: 1 }, "sine.inOut");
  punch(t.choc, 0.06);
  // « Elle écoute la vapeur »: to the handle; the handle in glass, a head of steam runs down the conduit
  const toConduit = atCuve;
  const clacCut = t.clac - 0.1;
  shot(toConduit, clacCut - toConduit, CONDUIT_HOOK, glide(0.6, 0.8), CUVE_HOOK.d);
  st(t.elle - 0.1, 0.45, { see: 0.35, inside: 1 }, "sine.inOut");
  st(t.elle + 0.2, t.vapeur + 0.4 - (t.elle + 0.2), { jet: 1 }, "sine.inOut");
  st(t.vapeur, 0.4, { litDisc: 0.4 }, "sine.out");

  /* ═════════════ THE PROMISE ═════════════ */
  // « Clac »: a cut to the disc, very close — it snaps; the camera takes the knock
  cut(clacCut, SET.SCENE, DISC, { see: 0.35, inside: 1, jet: 1, litDisc: 0.3, disc: 0, rocker: 0, boil: 0.4, steam: 0.6 });
  shot(clacCut, t.un - 0.15 - clacCut, { d: DISC.d * 0.94 }, "sine.out");
  st(t.clac, 0.05, { disc: 1 }, "none");
  jolt(t.clac, 0.25, 0.35);
  // the header's acts row: a bright background passes behind it in the close-ups of the promise and the scene
  // (#hud-shade, kit/brand.css: held darker and longer from this cut to the hand-over, then given back exactly)
  tl.set("#hud-shade", { background: SHADE_DARK, transformOrigin: "50% 0%" }, clacCut);
  tl.to("#hud-shade", { scaleY: 1.3, duration: 0.2, ease: "none" }, clacCut);
  // « …un disque de métal qui ne touche même pas l'eau »: back up the conduit; the water appears above, behind the wall
  shot(t.un - 0.15, t.eau + 0.25 - (t.un - 0.15), DISC_OUT, "sine.inOut", DISC.d * 0.94);
  st(t.un, 1.2, { see: 0.6 }, "sine.inOut");
  chip("chip-disque", null, 96, 470, t.un, t.eau + 0.2);

  // « Et si ton couvercle ferme mal » — a cut (the lid is on the window side: half a turn away). The lid shut, the
  // kettle boiling; on « couvercle » it lifts ajar and the steam pours out of the gap
  const lidCut = t.et - 0.12;
  cut(lidCut, SET.SCENE, LID_IN, {
    ...STAGED, see: 0, inside: 0, jet: 0, disc: 0, rocker: 1, boil: 1, steam: 0.8, lost: 0, lid: 0, hot: 0, water: 1, you: 0, leave: 0,
  });
  path([[lidCut, LID_IN], [t.couvercle + 0.6, LID], [t.tu - 0.14, LID_PUSH]], { to: "go" }); // (into the cut, still moving)
  st(t.couvercle, 0.3, { lid: 0.12 }, "power2.out");
  st(t.couvercle + 0.1, 0.8, { steam: 1 }, "sine.out");
  chip("chip-couvercle", null, 96, 470, t.couvercle + 0.12, t.tu - 0.4);
  punch(t.coupe, 0.06);

  /* ═════════════ THE SCENE ═════════════ */
  // « Tu as quitté la cuisine » — a cut: the kitchen wide, you leaving by the right with the phone, the kettle steaming
  const roomCut = t.tu - 0.12;
  cut(roomCut, SET.SCENE, ROOM, {
    ...STAGED, see: 0, inside: 0, jet: 0, disc: 0, rocker: 1, boil: 0.8, steam: 1, lost: 0, lid: 0.12, hot: 0, water: 1, you: 1, leave: 0.05,
  });
  st(roomCut, t.leau - 0.12 - roomCut, { leave: 0.17 }, "none"); // ends on the plume's cut
  chip("chip-toi", null, 96, 470, t.quitte + 0.16, t.leau - 0.14); // out before the plume's cut
  // « L'eau bout, la vapeur fuit par le couvercle… »: the camera flies to the plume, the window behind it; « fuit » tints it
  // (retouche 09/12) the flight from the room to the plume turned 24° and closed ×3.5 in 1.2 s (heurté 11.9): a cut a
  // few frames before « L'eau », then the plume pushed in slowly
  const plumeEnd = t.mais - 0.14;
  const plumeCut = t.leau - 0.12;
  path([[roomCut, ROOM], [plumeCut, { d: ROOM.d * 0.95, az: 42 }]], { to: "go" });
  cut(plumeCut, SET.SCENE, PLUME, { you: 0, leave: 0.17 });
  path([[plumeCut, PLUME], [plumeEnd, PLUME_END]], { to: "go" });
  st(t.bout, 0.6, { boil: 1 }, "sine.out");
  st(t.fuit, 0.6, { lost: 0.6 }, "sine.inOut");
  chip("chip-fuite", null, 96, 470, t.fuit + 0.2, plumeEnd - 0.14);

  // « …mais aucun clac » — a cut: the conduit as the promise showed it, empty now; the disc does not move
  cut(plumeEnd, SET.SCENE, CONDUIT, {
    ...STAGED, see: 0.35, inside: 1, jet: 0, disc: 0, litDisc: 0, rocker: 1, boil: 1, steam: 1, lost: 0.6, lid: 0.12, hot: 0, water: 1, you: 0, leave: 1,
  });
  const cuveCut = t.donc - 0.12;
  shot(plumeEnd, cuveCut - plumeEnd, CONDUIT_IN, "sine.inOut", CONDUIT.d);
  punch(t.noclac, 0.06);

  // « Donc l'eau baisse, et la résistance va chauffer à sec » — a cut: the cuve from the side, in glass; the water goes
  // down, the plate starts to glow under it
  cut(cuveCut, SET.SCENE, CUVE_SIDE, {
    ...STAGED, see: 1, inside: 0, jet: 0, disc: 0, litDisc: 0, rocker: 1, boil: 1, steam: 1, lost: 0.6, lid: 0.12, hot: 0, water: 1, you: 0, leave: 1,
  });
  path([[cuveCut, CUVE_SIDE], [t.tobench - 0.02, CUVE_SIDE_END]], { to: "go" });
  st(t.baisse - 0.2, t.sec + 0.3 - (t.baisse - 0.2), { water: 0.45 }, "sine.inOut");
  st(t.resistance, t.sec + 0.4 - t.resistance, { hot: 0.3 }, "sine.in");
  chip("chip-sec", null, 96, 470, t.resistance + 0.5, t.tobench - 0.2);
  tl.to("#hud-shade", { scaleY: 1, duration: 0.15, ease: "none" }, t.tobench - 0.17);
  tl.set("#hud-shade", { background: SHADE }, t.tobench - 0.02);
}
