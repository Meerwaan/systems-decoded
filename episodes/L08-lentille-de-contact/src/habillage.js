// DOSSIER L08 — habillage.js : the life of the three places (docs/recette-decorateur.md). Never on the lens, the moulds,
// the Merkur's open moulds, nor in front of them; never on the left of the eye (the oxygen comes in from there: image 0).
// Every touch is X-ray (glass and fine lines, ink), follows a number that exists, and says why it is there.
//
// API — buildHabillage() → { banc, usine, update(S, time, px) }
//   (OEIL: nothing. The eye lives in its void: the oxygen must read on black, and the steam tried for the shower of c6
//   came out as round points — snow, dust —, never as steam: taken out.)
//   banc   a Group for places[SET.BANC]  · Christmas 1961 at Wichterle's: the bottle of his liquid and its dropper, on
//                                          the bench beside the machine (S.item MERKUR)
//   usine  a Group for places[SET.USINE] · a person (glass) at the injection press: the scale of the machines
//                                          (a second one, at the far end of the room for VIEW.lineWide, fell out of its frame
//                                          and would stand huge behind pressOut or bath anywhere else: taken out)
//   update sixteen times a frame, no allocation: S and time only.
//
// The scale is the maquette's (×10, plan.js): a person is 17.6 m tall here, a 10 cm bottle 1 m.
import * as THREE from "three";
import { makeDresser } from "@kit/details.js";
import { makeFigure } from "@kit/figure.js";
import { SET, ITEM, ST } from "./plan.js";

const DRESS = { amount: 0, lamp: 1, motes: 1 }; // one object, reused (nothing allocated per call)

export function buildHabillage() {
  /* ── BANC · Merkur ── Christmas night 1961, at home: the machine runs on its bench, and beside it what it needs.
     On the right of the machine, in front of nothing (VIEW.merkur: the machine fills the frame to its right post at
     ≈ 83 % of the width, the bottle stands clear of it at ≈ 88 %, the pool's edge lights it less than the machine). */
  const banc = makeDresser({ order: 26, tone: 0.75, seed: 31 });
  // the bottle of the liquid that becomes lenses (« Dans chaque moule, une goutte de liquide »): half used tonight, its
  // glass dropper standing in it (the tube down into the liquid, the bulb above the neck)
  banc.bottle({ at: [288, 0, 111], r: 22, h: 95, fill: 0.4 });
  banc.cable({ points: [[288, 40, 111], [288, 122, 111]], r: 2.6 });
  banc.cable({ points: [[288, 120, 111], [288, 146, 111]], r: 6.5 });
  banc.done();

  /* ── USINE ── the line runs alone, but a person watches it: one operator, glass from head to hands, standing past
     the downstream end of the press (where its moulds go to the line), facing it. He gives the press and the line
     their size (« une presse » 2.2 m high, him 1.76 m). Seen in the press shots only: every other pose of VIEW leaves
     him out of frame (the far side, the upstream end, outside the clean room). */
  const usine = new THREE.Group();
  usine.name = "habillage-usine";
  const op = makeFigure({ shell: true, glassK: 0.5, order: 24, through: 0.1, spec: 0 });
  op.ghost(true);
  op.reach("R", new THREE.Vector3(-17, 112, 26)); // his right hand on the press's control pendant, at chest height
  op.group.scale.setScalar(10);
  op.group.position.set(ST.press.x + ST.press.len / 2 + 1200, 0, -1000);
  op.group.rotation.y = -Math.PI / 2; // facing −x: the press
  usine.add(op.group);

  return {
    banc: banc.group,
    usine,
    update(S, time, px) {
      const set = Math.round(S.set);
      DRESS.amount = set === SET.BANC && Math.round(S.item) === ITEM.MERKUR ? 1 : 0;
      banc.update(DRESS, time, px);
      usine.visible = set === SET.USINE;
    },
  };
}
