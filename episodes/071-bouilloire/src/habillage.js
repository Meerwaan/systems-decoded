// DOSSIER 071 — Bouilloire : THE KITCHEN'S LIFE (the decorator's file, docs/recette-decorateur.md).
// cuisine.js is a real kitchen, painted, lit by the low winter sun through the left window (docs/standard-064.md). What it
// lacked is what a kitchen has at teatime. Four touches, each with its reason:
//
//   1. THE MUG, waiting by the kettle, a tea bag's tag over its rim: the water is for it — you set it out, then the phone
//      rang and you left (the scene). In POSE0 it stands left of the kettle, far behind, dark against the window's glow
//      (out of the wide shot: placed for the first frame).
//   2. THE HERBS on the worktop in the window's corner (a pot of basil): the window is lived in; its leaves cut a silhouette
//      in the low sun at the left edge of the first frame — the depth of the place, behind and away from the kettle.
//   3. THE CROCK of wooden spoons past the socket: a kitchen that cooks, at the scale of the wide shot (VIEW.room) only.
//   4. THE TEA TOWEL over the drawer's bar under the kettle: cloth, the softest thing of the room, in the wide shot.
//
// WHERE NOTHING GOES: nothing behind the kettle in any shot (az −38 … −40, az 44 … 64: the strip x −15 … +45 along the
// splashback stands right behind it), nothing near the spout or the lid (the steam), nothing in the tight shots (lid,
// whole, exploded, conduit, sunlit, like: every touch is out of their frame), nothing on the person's walk (x > 80).
// Positions are projected: POSE0 sees the mug at ≈ −0.14 rad left of its aim and the herbs at ≈ −0.19 (the kettle's left
// edge is at −0.07, the frame's at −0.23); the wide shot sees the crock past the socket and the towel under the kettle.
// MATTER: solid and painted like the room (not X-ray glass: the 064 standard, « un vrai lieu »), made with cuisine.js's own
// `roomMat` (passed in): the same sun patch, the same key turned down, the same `room` dimming — always darker than the
// kettle, nothing emits. They live in cuisine.js's roomG: dimmed with `room`, hidden with it. No number of their own.
//
//   dressCuisine(roomMat) → { group, update() }
import * as THREE from "three";
import { box, cyl, lathe } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";

const DEG = Math.PI / 180;

function shadowed(o) {
  o.traverse((m) => {
    if (m.isMesh) m.castShadow = m.receiveShadow = true;
  });
  return o;
}

export function dressCuisine(roomMat) {
  const group = new THREE.Group();
  group.name = "habillage";
  const mesh = (geo, mat, parent = group) => {
    const m = new THREE.Mesh(geo, mat);
    parent.add(m);
    return m;
  };

  /* 1 · the mug (stoneware, slate glaze) and its tea bag's tag, left of the kettle toward the window */
  const mug = new THREE.Group();
  const glaze = roomMat(null, { color: 0x3a4149, key: 0.55, patch: 1.25, rough: 0.3, env: 0.9 });
  mesh(lathe([[0, 0], [3.55, 0], [3.95, 0.35], [4.15, 1.2], [4.3, 9.4], [4.15, 9.6], [3.85, 9.6], [3.75, 9.2], [3.6, 1.1], [0, 1.1]], 64, { bevel: 0.08, round: 2 }), glaze, mug);
  // the handle: a C on the mug's side, toward the room (seen in profile from POSE0)
  const ear = new THREE.TorusGeometry(2.55, 0.52, 12, 28, Math.PI).rotateZ(-Math.PI / 2).scale(1, 1.15, 1).translate(4.05, 5.3, 0);
  const handle = mesh(ear, glaze, mug);
  handle.rotation.y = 71 * DEG; // toward the kettle in POSE0 (on the left, it ran into the herbs' pot)
  // the tag (paper) hanging outside, on its string from inside the mug over the rim, on the side POSE0 sees
  const paper = roomMat(null, { color: 0xb9b09c, key: 0.5, patch: 1.1, rough: 0.9, double: true });
  const tagA = 20 * DEG; // the camera of POSE0 sees the mug's +x side
  const tx = Math.cos(tagA), tz = -Math.sin(tagA);
  const string = new THREE.CatmullRomCurve3([
    [tx * 2.2, 6.0, tz * 2.2], [tx * 3.7, 9.9, tz * 3.7], [tx * 4.45, 9.5, tz * 4.45], [tx * 4.55, 7.6, tz * 4.55], [tx * 4.6, 6.2, tz * 4.6],
  ].map((v) => new THREE.Vector3(...v)), false, "centripetal");
  mesh(new THREE.TubeGeometry(string, 24, 0.075, 6, false), paper, mug);
  const tag = mesh(box(2.3, 2.9, 0.08, 0.03), paper, mug);
  tag.position.set(tx * 4.62, 4.7, tz * 4.62);
  tag.rotation.set(0, tagA + Math.PI / 2, -4 * DEG);
  mug.position.set(-59, 0, -5); // x −32 touched the kettle's left edge in POSE0 (big, dark, merged with the stand): farther back, a clear gap
  group.add(shadowed(mug));

  /* 2 · the herbs: a white ceramic pot of basil on the worktop, in front of the window's back corner */
  const herbs = new THREE.Group();
  const potMat = roomMat(null, { color: 0xc9c2b4, key: 0.5, patch: 1.1, rough: 0.55, env: 0.6 });
  mesh(lathe([[0, 0], [4.6, 0], [5.0, 0.4], [5.9, 10.2], [6.2, 10.4], [6.2, 11.2], [5.5, 11.2], [5.3, 10.6], [0, 10.6]], 48, { bevel: 0.1, round: 2 }), potMat, herbs);
  mesh(cyl(5.35, 0.3, 0, 40).translate(0, 10.2, 0), roomMat(null, { color: 0x2c2620, key: 0.5, rough: 1 }), herbs); // the soil
  const leafMat = roomMat(null, { color: 0x3f5236, key: 0.6, patch: 1.2, rough: 0.6, env: 0.4, double: true });
  const stemMat = roomMat(null, { color: 0x4e6040, key: 0.6, rough: 0.7 });
  const R = rng(7111), leaf = new THREE.SphereGeometry(1, 12, 8).scale(1.25, 0.16, 2.1).translate(0, 0, 1.9);
  const stems = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 2 * Math.PI + R() * 0.6, lean = 0.12 + R() * 0.18, h = 9 + R() * 6;
    const top = new THREE.Vector3(Math.sin(a) * lean * h, 10.4 + h, Math.cos(a) * lean * h);
    stems.push(top);
    const base = new THREE.Vector3(Math.sin(a) * 1.2, 10.4, Math.cos(a) * 1.2);
    const mid = base.clone().lerp(top, 0.5);
    const len = base.distanceTo(top);
    const s = mesh(new THREE.CylinderGeometry(0.16, 0.22, len, 6), stemMat, herbs);
    s.position.copy(mid);
    s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(base).normalize());
    // leaves in pairs along the upper half of the stem, opening outward and up
    for (let k = 0; k < 3; k++) {
      const p = base.clone().lerp(top, 0.45 + k * 0.27);
      for (const side of [-1, 1]) {
        const l = mesh(leaf, leafMat, herbs);
        l.position.copy(p);
        const sc = 0.75 + 0.35 * (1 - k / 3) + R() * 0.15;
        l.scale.setScalar(sc);
        l.rotation.set(-(25 + R() * 25) * DEG, a + side * (70 + R() * 30) * DEG + k * 0.7, (R() - 0.5) * 30 * DEG, "YXZ");
      }
    }
    const cap = mesh(leaf, leafMat, herbs); // the top bud
    cap.position.copy(top);
    cap.scale.setScalar(0.6);
    cap.rotation.set(-60 * DEG, a, 0, "YXZ");
  }
  herbs.position.set(-100, 0, -8);
  group.add(shadowed(herbs));

  /* 3 · the crock of utensils by the socket (glazed stoneware; two wooden spoons, a spatula, a steel ladle) */
  const crock = new THREE.Group();
  const crockMat = roomMat(null, { color: 0x56606a, key: 0.5, patch: 1.2, rough: 0.35, env: 0.8 });
  mesh(lathe([[0, 0], [5.4, 0], [5.8, 0.5], [6.1, 15.2], [6.35, 15.6], [6.35, 16.2], [5.7, 16.2], [5.5, 15.4], [0, 15.4]], 56, { bevel: 0.1, round: 2 }), crockMat, crock);
  const wood = roomMat(null, { color: 0x8f6c4a, key: 0.55, patch: 1.2, rough: 0.7 });
  const steel = roomMat(null, { color: 0x9a9b98, key: 0.55, patch: 1.3, rough: 0.3, metal: 0.5, env: 1 });
  const tool = (mat, len, head, tilt, turn) => {
    const g = new THREE.Group();
    mesh(new THREE.CylinderGeometry(0.5, 0.6, len, 12).translate(0, len / 2, 0), mat, g);
    const h = mesh(head, mat, g);
    h.position.y = len;
    g.position.set(0, 1.5, 0);
    g.rotation.set(tilt * DEG, turn * DEG, 0, "YXZ");
    crock.add(g);
  };
  const spoon = new THREE.SphereGeometry(1, 16, 10).scale(2.3, 3.4, 0.55).translate(0, 3.0, 0);
  tool(wood, 25, spoon, 9, 30);
  tool(wood, 22, spoon.clone().scale(0.9, 0.9, 1), 12, 150);
  tool(wood, 24, box(5.6, 7.5, 0.45, 0.2).translate(0, 3.6, 0), 8, 260);
  tool(steel, 26, new THREE.SphereGeometry(3.4, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).rotateX(Math.PI / 2).translate(0, 1.2, 2.2), 14, 210);
  crock.position.set(72, 0, -21); // x 52 stood at the right edge of « whole », « exploded », « sunlit »: out of every tight frame
  group.add(shadowed(crock));

  /* 4 · the tea towel over the drawer's bar under the kettle (plan: unit 0 … 60, bar at y −12.2, front z 28 … 30.6) */
  const W = 17, L = 36, NX = 14, NY = 30;
  const cloth = new THREE.PlaneGeometry(1, 1, NX, NY);
  const pos = cloth.attributes.position, col = new Float32Array(pos.count * 3);
  const linen = new THREE.Color(0xa29b8d), band = new THREE.Color(0x4c5762);
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5, v = 0.5 - pos.getY(i); // u across, v along from the back of the fold (0) to the hem (1)
    const s = v * (L + 4); // cm along the cloth
    let y, z;
    if (s < 4) { // over the bar: a half-turn around it
      const a = (s / 4) * Math.PI;
      y = -12.2 + Math.sin(a) * 1.0 + 0.6;
      z = 29.3 - Math.cos(a) * 1.75;
    } else {
      const d = s - 4;
      y = -11.6 - d;
      z = 31.05 + 0.5 * Math.sin(u * Math.PI * 3.2 + d * 0.08) * Math.min(1, d / 10) + d * 0.012;
    }
    const x = 21 + u * W + 0.25 * Math.sin(v * 9);
    pos.setXYZ(i, x, y, z);
    const c = s > L - 4 && s < L - 1.6 ? band : linen; // one woven band near the hem
    col.set([c.r, c.g, c.b], i * 3);
  }
  cloth.setAttribute("color", new THREE.BufferAttribute(col, 3));
  cloth.computeVertexNormals();
  const towelMat = roomMat(null, { color: 0xffffff, key: 0.42, patch: 0.9, rough: 0.95, double: true, low: [-91, -10, 0.5] });
  towelMat.vertexColors = true;
  const towel = mesh(cloth, towelMat);
  towel.receiveShadow = true;

  return { group, update() {} };
}
