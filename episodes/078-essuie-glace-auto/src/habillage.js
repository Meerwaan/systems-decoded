// DOSSIER 078 — THE DRESSING of the wash bay (décorateur, 15/12; journal docs/journal/078-habillage.md; recette
// docs/recette-decorateur.md). Never on the car, never in front of the windscreen nor the sensor (capteur.js).
//
//   dressLavage(group) → { group, update(p, time, px) }
//     group   lavage.js's group (the plan.js frame, cm, y up, −z the exit); the dressing adds itself to it, and its plain
//             reflection to lavage's mirrored world (the group named "mirror", scale.y −1) so the wet floor carries it
//     update  lavage.update's numbers: only `bay` (the forecourt dims with the baked outside, as lavage.js does it)
//
// The sets are solid and painted (standard 064): so is what is placed here — quieter than the car and the brush, no
// fourth colour (greys, a warm off-white, black rubber), no text, no light of its own. Three touches:
//   1. THE VACUUM POSTS on the forecourt past the exit (pov, skim, the hook's top: the day at the end of the tunnel): two
//      columns with their swing arms and hoses hanging in a loop — in one glance, a car-wash forecourt, not a sunny wall.
//      In contre-jour, they stand to the sides of the exit lane, never in the brush's or the mirror's line.
//   2. THE PRE-WASH HOSE REEL high on the left wall by the exit (the like and the abo look back into the bay over the car):
//      the coiled hose, its loop and the lance on its hook — someone works here.
//   3. THE CHEMICALS on the front wall's inner face, right of the exit (pov: in the door's contre-jour): the dosing cabinet
//      (blank), its conduit, two drums of product and their suction tubes, a bucket — where the foam comes from.
// (The bay's back half and its side walls under 2.5 m are never seen by the film's poses — the car, the gantry and the
// brushes fill them — so nothing is placed there: a cost without an image.)
import * as THREE from "three";
import { mergeGeometries } from "@kit/build3d.js";
import { BAY } from "./plan.js";

const W0 = BAY.x[1]; // 260: the right wall's inner face
const boxAt = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const cylAt = (r0, r1, h, x, y, z, n = 20) => new THREE.CylinderGeometry(r0, r1, h, n).translate(x, y, z);
/** A tube along points (a hose, a suction line): radius r cm, smooth. */
const tubeAt = (pts, r, seg = 48) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, 8, false);
const solid = (color, rough = 0.6, metal = 0, env = 0.8) => {
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, envMapIntensity: env });
  m.userData.finish = false;
  return m;
};
/** A soft contact shadow on the ground (the forecourt objects do not cast: the low sun would lay 8 m streaks in the bay). */
let SHADOW_TEX = null;
function contact(w, d, x, z, k = 0.55) {
  if (!SHADOW_TEX) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(0.5, "rgba(0,0,0,0.6)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    SHADOW_TEX = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, 0.6, z),
    new THREE.MeshBasicMaterial({ color: 0x000000, map: SHADOW_TEX, transparent: true, opacity: k, depthWrite: false, fog: false }));
  m.renderOrder = -1;
  return m;
}

export function dressLavage(set) {
  const group = new THREE.Group();
  group.name = "habillage";
  set.add(group);
  const mirror = set.getObjectByName("mirror");
  const mPlain = new THREE.MeshBasicMaterial({ color: 0x2a2c2e, fog: false }); // their reflection: plain, like lavage's
  const reflect = (geos) => { if (mirror) mirror.add(new THREE.Mesh(mergeGeometries(geos.map((g) => g.clone())), mPlain)); };
  const add = (geos, m, { cast = true } = {}) => {
    const me = new THREE.Mesh(mergeGeometries(geos), m);
    me.castShadow = cast; me.receiveShadow = true;
    group.add(me);
    return me;
  };

  /* ── 1. the vacuum posts on the forecourt, either side of the exit lane (the lane's painted lines are at x ±185) ── */
  const fore = []; // the forecourt's materials: dimmed with the baked outside (lavage: 0.5 + 0.5·bay)
  const postPaint = solid(0xcfcdc6, 0.45, 0.1, 0.9); //  the unit's housing: painted off-white (ink), in the low sun
  const galva = solid(0x8d9195, 0.4, 0.55, 1.1); //       the post and its arm: galvanised
  const rubber = solid(0x161718, 0.55, 0, 0.6); //        the hoses
  const binM = solid(0x3e4144, 0.6, 0.2, 0.7);
  fore.push(postPaint, galva, rubber, binM);
  const fPaint = [], fGalva = [], fRubber = [], fBin = [];
  for (const [x, z, s] of [[-235, -1150, 1], [245, -1250, -1]]) { // s: the arm swings toward the lane (+x for the left one)
    fPaint.push(boxAt(44, 104, 40, x, 52, z), boxAt(50, 8, 46, x, 108, z)); //               the vacuum unit and its lid
    fGalva.push(cylAt(5, 5, 160, x, 186, z, 14)); //                                          the post
    fGalva.push(new THREE.CylinderGeometry(4, 4, 128, 12).rotateZ(Math.PI / 2).translate(x + s * 62, 262, z)); // the swing arm
    fGalva.push(boxAt(14, 10, 14, x, 262, z)); //                                             its swivel
    const tip = x + s * 120;
    // the hose: from the arm's tip, down in a loop to the nozzle parked in its holder on the unit's side
    fRubber.push(tubeAt([[tip, 262, z], [tip + s * 4, 200, z + 4], [tip - s * 6, 128, z + 8], [x + s * 52, 92, z + 6], [x + s * 30, 82, z + 2], [x + s * 23, 70, z]], 2.6, 64));
    fRubber.push(boxAt(4, 24, 6, x + s * 23, 64, z)); //                                       the nozzle in its holder
    fBin.push(cylAt(22, 20, 86, x - s * 62, 43, z + 30)); //                                   the bin beside it
    fBin.push(cylAt(23.5, 23.5, 4, x - s * 62, 88, z + 30));
    group.add(contact(110, 90, x, z), contact(60, 60, x - s * 62, z + 30, 0.45));
  }
  add(fPaint, postPaint, { cast: false }); add(fGalva, galva, { cast: false });
  add(fRubber, rubber, { cast: false }); add(fBin, binM, { cast: false });
  reflect([...fPaint, ...fGalva, ...fBin]);

  /* ── 2. the pre-wash corner, high on the LEFT wall by the exit (the like and the abo look back into the bay there) ── */
  const grey = solid(0x7d8185, 0.45, 0.3, 0.8); // the reel's frame, the cabinet: painted steel, darker than the wall (quieter than the car)
  const dark = solid(0x2b2d30, 0.5, 0.2, 0.8);
  const iPaint = [], iDark = [], iRubber = [];
  const LX = -W0, RZ = -340, RY = 236; //           the left wall's face (+x into the bay), the hose reel's hub
  iPaint.push(boxAt(4, 70, 50, LX + 2, RY, RZ)); //  its wall plate
  iPaint.push(new THREE.CylinderGeometry(30, 30, 2.5, 32).rotateZ(Math.PI / 2).translate(LX + 8, RY, RZ)); //  the inner flange
  iPaint.push(new THREE.CylinderGeometry(30, 30, 2.5, 32).rotateZ(Math.PI / 2).translate(LX + 34, RY, RZ)); // the outer flange
  iDark.push(new THREE.CylinderGeometry(9, 9, 30, 16).rotateZ(Math.PI / 2).translate(LX + 21, RY, RZ)); //    the hub
  for (let k = 0; k < 4; k++) iRubber.push(new THREE.TorusGeometry(15 + k * 3.4, 1.9, 8, 40).rotateY(Math.PI / 2).translate(LX + 13 + k * 5.6, RY, RZ)); // the coiled hose
  // the hose off the reel, down in a long loop, up to the lance hung on its hook; the lance: a gun and its tube
  iRubber.push(tubeAt([[LX + 21, RY - 26, RZ + 6], [LX + 26, 160, RZ + 24], [LX + 30, 96, RZ + 52], [LX + 26, 112, RZ + 92], [LX + 18, 168, RZ + 110]], 1.9, 56));
  iDark.push(boxAt(8, 20, 10, LX + 16, 176, RZ + 112)); //                                    the gun
  iDark.push(new THREE.CylinderGeometry(1.6, 1.6, 86, 10).translate(LX + 15, 226, RZ + 114)); // the lance, nozzle up
  iPaint.push(boxAt(6, 4, 14, LX + 5, 212, RZ + 114)); //                                     its hook
  add(iPaint, grey); add(iDark, dark); add(iRubber, rubber);

  /* ── 3. the chemicals: on the front wall's inner face, right of the exit (z −750), in the exit's contre-jour ── */
  const drumM = solid(0xd8d5cc, 0.62, 0, 0.7); // HDPE drums: off-white (ink), opaque
  const cDrum = [], cDark = [], cTube = [], cPaint = [];
  const FZ = -750, CX = 222; //                     the wall's inner face, the dosing cabinet's middle
  cPaint.push(boxAt(60, 84, 22, CX, 158, FZ + 11)); //                                       the dosing cabinet (blank: no text)
  cDark.push(boxAt(1.2, 78, 2, CX - 2, 158, FZ + 22.4)); //                                   its door's seam
  cDark.push(new THREE.CylinderGeometry(3.4, 3.4, 4, 16).rotateX(Math.PI / 2).translate(CX + 18, 176, FZ + 24)); // a knob
  cDark.push(cylAt(2.2, 2.2, 270, CX + 22, 200 + 135, FZ + 6, 10)); //                        its conduit to the roof
  for (const [x, z] of [[202, FZ + 26], [242, FZ + 30]]) {
    cDrum.push(cylAt(19, 19, 58, x, 29, z, 28), cylAt(17, 19, 4, x, 60, z, 28));
    cDark.push(cylAt(4.5, 4.5, 4, x + 6, 63, z - 4, 12)); //                                    the cap the suction tube goes through
    cTube.push(tubeAt([[x + 6, 64, z - 4], [x + 7, 88, z - 8], [x + 2, 106, FZ + 14], [x + 2, 118, FZ + 11]], 0.9, 36));
  }
  cDark.push(cylAt(14, 11.5, 30, 152, 15, FZ + 30, 24), cylAt(14.5, 14.5, 2, 152, 30, FZ + 30, 24)); // the bucket
  add(cDrum, drumM); add(cDark, dark); add(cTube, solid(0x56595c, 0.5, 0, 0.6)); add(cPaint, grey);
  reflect([...iPaint, ...cDrum, ...cPaint]);

  const foreBase = fore.map((m) => m.color.clone());
  return {
    group,
    update(p) {
      const k = 0.5 + 0.5 * p.bay; // the forecourt dims with the baked outside (lavage.js: out.baked)
      for (let i = 0; i < fore.length; i++) fore[i].color.copy(foreBase[i]).multiplyScalar(k);
    },
  };
}
