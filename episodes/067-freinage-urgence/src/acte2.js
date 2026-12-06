// 02 · AUTOPSIE — « Alors… on l'ouvre. » to the principle (ouvre → principe − 0.12). The plan: docs/067-actes.md ›
// acte2.js, recaled by docs/067-actes-maj.md (the parts grow as they come out, the cables pull taut).
//
// Act 1 leaves your car stopped, whole and painted, on the halo of the wet road (VIEW.front, HOME): this act cuts on the
// same picture and says the whole state. « Alors… » holds it, almost still. On « on » the car opens in the street — the
// bumper forward, the bonnet up, the radar, the block, the camera and the control unit out, growing, their cables pulling
// taut — and the camera pulls back and up to the whole exploded car. « Dans ta calandre, un radar » dives on the radar;
// « la distance » cuts behind and above it: its fan unrolls down the street toward the sun (« la distance », « la
// vitesse »). « Derrière le pare-brise » cuts to the camera above the windscreen, the camera closes in on « caméra », its
// cone opens; « elle trie » sends the first pulses down its cable. « Au milieu… » follows them to the control unit, which
// lights on « cœur »; « calculateur » hits, and the camera turns slowly round the lit unit to the cut. acte2b cuts at principe − 0.12.
import { setAct } from "@kit/overlay.js";
import { VIEW, HOME } from "./world.js";

/* ── the poses (complete; the close-ups carry the lens blur of world.js) ── */
// the whole exploded car, low enough that the radar (bottom left) stays in the frame
const WIDE = { ...VIEW.exploded, ty: 90, tz: 400, d: 900, shift: 40 };
// the radar out of the grille, its face alive, the bumper behind it
const RADAR = { ...VIEW.radar, ty: 80, d: 150, el: 14 };
const RADAR_ORBIT = { ...RADAR, az: -120, d: 140 };
// retouche 07/12: from in front and above, the radar at the top and its fan on the road coming toward us (planche
// retouche/a2b « FAN4 », a3 « FAN6 »; the former RADAR_FAN, d 280 az −150 el 24, did not show the fan; behind and above it, the
// fan filled the frame and the radar was out of it)
// retouche 3 (07/12): RADAR_ROAD left the radar tiny at the top right, in the HUD (24.5 s). Now from behind and above
// it: the radar big on its bracket (≈ 70 % of the width), its fan opening on the road ahead (planche retouche3/p2b « RB1 »)
const RADAR_ROAD = { ...VIEW.radar, tx: 0, ty: 80, tz: VIEW.radar.tz, d: 160, az: -20, el: 42, fov: 34, shift: -60, side: 40, dof: 0 };
// the windscreen's top, the camera lifted out of it…
// retouche 3 (07/12): higher and bigger — at 26.8 s the camera sat low and small, the lens under the captions
// (planche retouche3/p2 « EYE »: d 118, shift 230)
const EYE_WIDE = { ...VIEW.eye, d: 220, az: -150, el: 10, shift: 170, dof: 0 };
// …and close: the barrel, the lens, the sunshade
const EYE = { ...VIEW.eye, d: 118, az: -150, el: 4, shift: 200 };
const EYE_ORBIT = { ...EYE, d: 122, az: -140, el: 6 }; // chef 07/12 : 22° en ≈ 1 s faisait filer la rue (heurté 17,7 à 27,3 s)
// the control unit above the roof: fins, connectors, the lit bead, the cables coming in
const ECU = { ...VIEW.ecu, shift: -150 }; // retouche 3: the shift it inherited from RADAR_ROAD across the cuts, now written
const ECU_ORBIT = { ...ECU, az: -150, d: 100 };
// retouche 07/12: from the left, low: the camera on the right, the control unit on the left, its cable between them,
// where the pulses run (planche retouche/a2b « MIDb »)
// retouche 3 (07/12): wider and pushed 170 px left — the camera was cut at the right edge (28 s; planche retouche3/p2b « CAB2 »)
const CABLE = { ...VIEW.ecu, tx: VIEW.ecu.tx - 41, ty: VIEW.ecu.ty + 6, tz: VIEW.ecu.tz + 10, d: 285, az: -110, el: 10, shift: 0, side: 170, dof: 0 };

export default function acte2({ D }) {
  const { tl, st, cut, shot, chip } = D;
  const t = D.times({
    ouvre: "ouvre", explode: "explode", eclate: "eclate",
    radar: "eclate:radar", distance: "eclate:distance", vitesse: "eclate:vitesse",
    behind: "eclate:Derrière", camera: "eclate:caméra", trie: "eclate:trie",
    middle: "eclate:Au", coeur: "eclate:cœur", calc: "eclate:calculateur",
    principe: "principe",
  });
  const out = t.principe - 0.12; // acte2b cuts here
  setAct(tl, 2, t.ouvre);

  /* ───────────── « Alors… » — your car whole on its halo, almost still ───────────── */
  cut(t.ouvre - 0.1, null, VIEW.front, { ...HOME, ttc: -1 });
  shot(t.ouvre - 0.1, t.explode - t.ouvre + 0.1, { ...VIEW.front, d: VIEW.front.d * 0.97 }, "sine.inOut");

  /* ───────────── « …on l'ouvre. » — it opens ON « on »; the camera pulls back and up to the whole of it ───────────── */
  st(t.explode, 1.2, { explode: 1 }, "power2.out");
  st(t.explode + 0.25, 0.9, { wires: 1 }, "sine.inOut");
  // retouche 07/12: the dive WIDE → RADAR in 1 s jolted (22.5 s): a clean cut a few frames before « Dans », then a push
  const diveAt = t.eclate - 0.12;
  shot(t.explode, diveAt - t.explode, WIDE, "sine.inOut", VIEW.front.d * 0.97);

  /* ───────────── « Dans ta calandre, un radar : » — a cut onto the radar ───────────── */
  cut(diveAt, null, { ...RADAR, d: RADAR.d * 1.25 });
  shot(diveAt, t.radar - 0.1 - diveAt, RADAR, "sine.out", RADAR.d * 1.25);
  shot(t.radar - 0.1, t.distance - 0.1 - (t.radar - 0.1), RADAR_ORBIT, "sine.inOut");
  chip("chip-radar", null, 96, 470, t.radar - 0.05, t.distance - 0.26);

  /* ───────────── « la distance, la vitesse. » — the camera backs off the radar: its fan opens on the road ───────────── */
  // retouche 07/12: a cut on the radar from in front and above, its fan unrolling on the road toward us
  st(t.distance - 0.05, 0.6, { beam: 0.8 }, "power2.out");
  cut(t.distance - 0.12, null, RADAR_ROAD);
  shot(t.distance - 0.12, t.behind - t.distance + 0.02, { ...RADAR_ROAD, d: RADAR_ROAD.d * 0.94, az: RADAR_ROAD.az + 4 }, "none");
  chip("chip-distance", null, 96, 470, t.distance, t.behind - 0.28);
  chip("chip-vitesse", null, 560, 470, t.vitesse - 0.05, t.behind - 0.28);

  /* ───────────── « Derrière le pare-brise, une caméra : » — the camera lifted out of the windscreen ───────────── */
  cut(t.behind - 0.1, null, EYE_WIDE, { beam: 0 });
  shot(t.behind - 0.1, t.camera - 0.05 - (t.behind - 0.1), EYE, "sine.inOut", EYE_WIDE.d);
  chip("chip-camera", null, 96, 470, t.camera - 0.05, t.middle - 0.2);
  st(t.camera, 0.5, { cone: 0.7 }, "power2.out");

  /* ───────────── « elle trie ce qu'elle voit. » — what it sees leaves down its cable ───────────── */
  // retouche 07/12: a cut on « trie » to the cable between the camera and the unit — the pulses run down it
  const cCable = t.trie - 0.12, cUnit = t.middle - 0.12;
  shot(t.camera - 0.05, cCable - (t.camera - 0.05), EYE_ORBIT, "sine.inOut");
  cut(cCable, null, CABLE, { cone: 0.3 });
  shot(cCable, cUnit - cCable, { ...CABLE, d: CABLE.d * 0.93, az: CABLE.az - 4 }, "none");
  st(t.trie - 0.05, 0.5, { flow: 1 }, "sine.out");

  /* ───────────── « Au milieu… le cœur : un calculateur. » — a cut on the control unit (the swing jolted, 29.3 s) ───────────── */
  cut(cUnit, null, { ...ECU, d: ECU.d * 1.15 }, { cone: 0 });
  shot(cUnit, t.coeur - 0.15 - cUnit, ECU, "sine.out", ECU.d * 1.15);
  st(t.coeur - 0.05, 0.4, { ecu: 1 }, "power2.out");
  // one slow orbit round the lit unit to the cut (a pull-back over the whole system was tried: the lifted bonnet
  // filled the frame, the unit small at the top — docs/journal/067-acte2.md)
  shot(t.coeur - 0.15, out - (t.coeur - 0.15), ECU_ORBIT, "sine.inOut");
  D.punch(t.calc, 0.05, { hold: 0.18, down: 0.4 });
  chip("chip-coeur", null, 96, 470, t.calc - 0.1, out - 0.16);
}
