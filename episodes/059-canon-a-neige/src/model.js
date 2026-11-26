// DOSSIER 059 — Canon à neige : THE SYSTEM, solid — a fan gun on its tower. Centimetres, y up, in plan.js's frame
// (the tower's foot at the origin, the barrel pointing −x, raised ELEV). The brief: docs/059-decors.md « model.js ».
// Journal: docs/journal/059-model.md.
//
// BOUCHON (the architect's stub): grey volumes at the right places, the FINAL API. The builder rewrites everything
// inside, keeps the signature, the anchors and the numbers read.
//
// buildCanon() → { root, A, update(P, time, px) }
//   root    world.js parents it to the piste's mount or to the bench (both at the origin): never moved by world.js
//   A       anchors (Object3D, they follow the exploded parts): mouth (the ring's centre), ring (its top nozzle),
//           nucl (the lowest nucleator), valves (the middle valve), fan (the propeller's hub), probe, cabinet,
//           lamp (the cabinet's lamp), compressor, head (the barrel's middle), foot (the tower on the pad)
//   update  sixteen times a frame, no allocation; P plain numbers (world.js hands them over):
//     bench     1 on the bench (the hoses to the pit hide), 0 on the piste
//     explode   0 assembled → 1 apart: cowling, fan + motor, ring + nucleators, valves, compressor, probe, mast
//     turns     the fan's cumulative turns (its angle) · fan 0 stopped, blades sharp → 1 full, blades melted into a disc
//     water     0 → 0.5 a veille head climbs the mast to the valves → 1 it runs round the ring, nozzles lit one by one
//     valves    1 open → 0 shut, one after the other (valve k shuts as `valves` passes (k + 0.5) / 3): its ramp goes dark
//     nucl      the compressed air from the compressor to the nucleators' tips, and their short white jets (0–1)
//     sense     slow veille pulses from the probe down its cable to the cabinet (0–1)
//     ready     the cabinet's lamp, veille (0–1)
//     litValves litRing litNucl litFan litProbe   the part the voice names glows faintly veille
//   The near jets (from each lit nozzle to plan.js NEAR, ≈ 60 cm out) are drawn HERE: dark water cones, the nucleators'
//   ones white. gerbe.js draws the plume beyond.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import {
  PAD, TOWER, PIVOT, ELEV, AXIS, barrelPt, BARREL, FAN, RING, NUCL, MOUTH, VALVES, COMPRESSOR, PROBE, CABINET, HYDRANT,
  DEG,
} from "./plan.js";

const grey = (v) => new THREE.MeshStandardMaterial({ color: new THREE.Color(v, v, v), roughness: 0.6, metalness: 0.2 });

export function buildCanon() {
  const root = new THREE.Group();
  const A = {};
  const mk = (geo, mat, pos, parent = root) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    parent.add(m);
    return m;
  };
  const anchor = (name, pos, parent = root) => {
    const o = new THREE.Object3D();
    o.position.set(...pos);
    parent.add(o);
    A[name] = o;
    return o;
  };

  // the pad and the tower
  mk(new THREE.BoxGeometry(PAD.w, PAD.h, PAD.d), grey(0.32), [0, -PAD.h / 2, 0]);
  const mast = new THREE.Group();
  root.add(mast);
  mk(new THREE.CylinderGeometry(TOWER.r, TOWER.r, TOWER.h, 24), grey(0.42), [0, TOWER.h / 2, 0], mast);
  anchor("foot", [0, 20, 0], mast);
  const cab = new THREE.Group();
  root.add(cab);
  mk(new THREE.BoxGeometry(...CABINET.size), grey(0.5), CABINET.at, cab);
  const lampMat = new THREE.MeshBasicMaterial({ color: BRAND.veille });
  mk(new THREE.SphereGeometry(2.4, 12, 8), lampMat, CABINET.lamp, cab);
  anchor("cabinet", CABINET.at, cab);
  anchor("lamp", CABINET.lamp, cab);

  // the barrel's frame: a group at the pivot, its local −x along the axis (rotated by ELEV about z)
  const head = new THREE.Group();
  head.position.set(...PIVOT);
  head.rotation.z = -ELEV * DEG; // local −x → AXIS (−cos, +sin)
  root.add(head);
  const along = (s) => [-s, 0, 0]; // a point on the axis in the head's frame
  const cowl = new THREE.Group();
  head.add(cowl);
  const shell = mk(new THREE.CylinderGeometry(BARREL.rOut, BARREL.rOut, BARREL.len, 40, 1, true), grey(0.36), [0, 0, 0], cowl);
  shell.rotation.z = Math.PI / 2;
  shell.material.side = THREE.DoubleSide;
  anchor("head", [0, 0, 0], cowl);
  const fan = new THREE.Group();
  fan.position.set(...along(FAN.s));
  head.add(fan);
  const hub = mk(new THREE.CylinderGeometry(FAN.hub, FAN.hub, 26, 24), grey(0.55), [0, 0, 0], fan);
  hub.rotation.z = Math.PI / 2;
  const rotor = new THREE.Group();
  fan.add(rotor);
  for (let k = 0; k < FAN.blades; k++) {
    const b = mk(new THREE.BoxGeometry(3, FAN.tip - FAN.hub, 12), grey(0.62), [0, 0, 0], rotor);
    const a = (k / FAN.blades) * Math.PI * 2;
    b.position.set(0, Math.cos(a) * (FAN.hub + FAN.tip) / 2, Math.sin(a) * (FAN.hub + FAN.tip) / 2);
    b.rotation.x = a;
  }
  const disc = mk(new THREE.CircleGeometry(FAN.tip, 40), new THREE.MeshBasicMaterial({ color: 0x5a6066, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }), [0, 0, 0], fan);
  disc.rotation.y = Math.PI / 2;
  anchor("fan", [0, 0, 0], fan);

  const ring = new THREE.Group();
  ring.position.set(...along(RING.s));
  head.add(ring);
  const torus = mk(new THREE.TorusGeometry(RING.r, RING.tube, 12, 64), grey(0.7), [0, 0, 0], ring);
  torus.rotation.y = Math.PI / 2;
  const nozzleMats = [];
  for (let k = 0; k < RING.nozzles; k++) {
    const a = (k / RING.nozzles) * Math.PI * 2;
    const m = new THREE.MeshBasicMaterial({ color: 0x2b3136 });
    nozzleMats.push(m);
    mk(new THREE.SphereGeometry(3.2, 10, 6), m, [-4, Math.cos(a) * RING.r, Math.sin(a) * RING.r], ring);
  }
  const nuclMat = new THREE.MeshBasicMaterial({ color: 0x3a4046 });
  for (let k = 0; k < NUCL.count; k++) {
    const a = (NUCL.from + ((k + 0.5) / NUCL.count) * (NUCL.to - NUCL.from)) * DEG;
    mk(new THREE.CylinderGeometry(2.4, 3.2, 10, 10), nuclMat, [-6, Math.cos(a) * (RING.r - 9), Math.sin(a) * (RING.r - 9)], ring).rotation.z = Math.PI / 2;
  }
  anchor("mouth", [0, 0, 0], ring);
  anchor("ring", [-4, RING.r, 0], ring);
  anchor("nucl", [-6, -(RING.r - 9), 0], ring);

  // the valves under the barrel, the compressor and the probe on the swivel's +z side
  const valves = new THREE.Group();
  root.add(valves);
  const valveMats = [];
  for (let k = 0; k < VALVES.count; k++) {
    const m = grey(0.48);
    valveMats.push(m);
    mk(new THREE.BoxGeometry(12, 16, 12), m, [VALVES.at[0] + (k - 1) * 16, VALVES.at[1], VALVES.at[2]], valves);
  }
  anchor("valves", VALVES.at, valves);
  const comp = new THREE.Group();
  root.add(comp);
  mk(new THREE.BoxGeometry(...COMPRESSOR.size), grey(0.4), COMPRESSOR.at, comp);
  anchor("compressor", COMPRESSOR.at, comp);
  const probe = new THREE.Group();
  root.add(probe);
  mk(new THREE.CylinderGeometry(PROBE.r, PROBE.r, PROBE.h, 16), grey(0.78), PROBE.at, probe);
  anchor("probe", PROBE.at, probe);
  // the pit where the hose comes up (hidden on the bench)
  const pit = mk(new THREE.BoxGeometry(50, 14, 50), grey(0.3), [HYDRANT.at[0], HYDRANT.at[1] + 7, HYDRANT.at[2]]);

  const OFF = { cowl: [0, 120, 0], fan: [70, -10, 0], ring: [-90, 40, 0], valves: [-30, -60, 0], comp: [40, -20, 90], probe: [0, 0, 80], cab: [-40, 0, 0] };
  const VEI = new THREE.Color(BRAND.veille);
  const DARK = new THREE.Color(0x2b3136);

  return {
    root,
    A,
    update(P, time) {
      const e = P.explode;
      cowl.position.set(OFF.cowl[0] * e, OFF.cowl[1] * e, 0);
      fan.position.set(-FAN.s + OFF.fan[0] * e, OFF.fan[1] * e, 0);
      ring.position.set(-RING.s + OFF.ring[0] * e, OFF.ring[1] * e, 0);
      valves.position.set(OFF.valves[0] * e, OFF.valves[1] * e, 0);
      comp.position.set(OFF.comp[0] * e, OFF.comp[1] * e, OFF.comp[2] * e);
      probe.position.set(0, 0, OFF.probe[2] * e);
      cab.position.set(OFF.cab[0] * e, 0, 0);
      rotor.rotation.x = P.turns * Math.PI * 2;
      disc.material.opacity = 0.55 * P.fan;
      pit.visible = P.bench < 0.5;
      for (let k = 0; k < RING.nozzles; k++) {
        const ramp = k % RING.ramps;
        const open = P.valves > (ramp + 0.5) / RING.ramps ? 1 : 0;
        const reached = P.water > 0.5 + (0.5 * k) / RING.nozzles ? 1 : 0;
        nozzleMats[k].color.copy(DARK).lerp(VEI, open * reached);
      }
      for (let k = 0; k < VALVES.count; k++) valveMats[k].emissive.copy(VEI).multiplyScalar(0.4 * P.litValves + (P.valves > (k + 0.5) / VALVES.count ? 0.15 : 0));
      nuclMat.color.copy(DARK).lerp(VEI, P.nucl);
      lampMat.color.copy(DARK).lerp(VEI, P.ready);
    },
  };
}
