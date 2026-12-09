// DOSSIER 068 — the chute, what the film owes, the calls to action, the loop (`toverdict` → the end).
//   chute     « À environ cinq cents kilomètres-heure, tu crois qu'il faut viser vite. Non : tu ne fonces pas sur le
//             panier. Tu l'approches au pas. » — the two aircraft linked, wide, the cloud sea rushing under them (1.5 ×
//             the true speed, streaks), the camera backing off slowly: between the two, nothing moves. #retitle: « Viser
//             vite » struck on the first « pas », « Approcher au pas » on the second. The account name lights there.
//   comment   « Et pourquoi il te fuyait ? L'onde de proue… repousse le panier. » — the approach replayed in slow motion,
//             from above-left: the nose comes, the ink arcs of the bow wave spread from it on « l'onde » (chip-onde), the
//             basket slides aside on « repousse ». « En commentaire : tu le rates… tu insistes, ou tu recules ? » — the
//             orbit goes on: on « rates » the probe passes beside the basket. duelCall, both answers ink: the film never
//             answers for the viewer.
//   like      the coupling, plugged, the fuel still flowing — a slow move that ends tight on the hose, a diagonal…
//   abo       …that melts into the red cable on the bench (a cut with a 0.24 s mix, the same diagonal): the cable runs out
//             of the pocket booster to the dead battery, the clamp bites the + post on « morte » (the battery stays dead,
//             signal), the camera glides down onto the booster on « boîte » (generic: no brand, no text). nextFile.
//   boucle    a cut back to the sky: the first frame, a little further and lower — the Rafale still closing in (gap) and
//             the sky still sliding (flown) INTO FIRST, in motion: nothing turns back.
import * as THREE from "three";
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, BENCHED, POSE0, flownOver } from "./world.js";

const numbers = (state) => Object.fromEntries(Object.entries(state).filter(([k, v]) => typeof v === "number" && k !== "set"));

/* plugged, the drogue rides on the probe tip: the coupling stands at x = gap × 100 */
const PLUG = -160; // gap −1.6 (acte3's last state)
const PLUGGED = { contact: 1, valve: 1, flow: 1, gap: PLUG / 100, below: 0, abeam: 0, fuel: 3, clock: 300, tank: 0.89, knots: 2, mood: 0 };

/* chute — the Rafale plugged, front-left, lit by the low sun ahead (retouche 07/12: the two aircraft wide left it at
   ≈ 15 % of the width): the hose climbing out of the frame to the pod, the cloud sea rushing under; a slow pull-back */
const LINKED = { ...VIEW.linked, tx: 330, ty: -40, tz: 30, d: 2500, az: -62, el: 6, shift: -60 };
const LINKED_MID = { d: 2620, az: -57, el: 6.5 };
const LINKED_END = { d: 2700, az: -53, el: 7 };
const L_LINKED = { fx: 450, fy: -40, fz: 50, fs: 1300 };

/* comment — from above-left, the nose coming at the basket (VIEW.bow), then a slow orbit */
const BOW = { ...VIEW.bow, tx: 40, d: 1080, az: 40, el: 60, shift: -200 };
const BOW_MID = { az: 30, el: 55, d: 1030 };
const BOW_END = { az: 20, el: 50, d: 1000 };
const L_BOW = { fx: 60, fy: 0, fz: 0, fs: 400 };

/* like — the coupling, plugged (VIEW.contact moved onto the probe tip), then along the hose: a diagonal */
// (from the front-right: VIEW.contact, from the rear-left, has the Rafale's nose in the lens once plugged)
// retouche 2 (81.8: a thick neon bar across the frame and nothing else): back to a medium shot, the whole subject solid —
// the basket on the probe, the probe, the Rafale's nose, the hose pouring — and no lens blur (not a close-up)
const CONTACT = { ...VIEW.contact, tx: PLUG - 40, ty: 0, tz: 0, d: 650, az: -140, el: 14, shift: -60, dof: 0 };
// retouche 2: wider (d 420 was the hose alone, a green bar): the plugged basket low left, the hose climbing to the right
const HOSE_END = { tx: PLUG - 170, ty: 20, tz: 0, d: 700, az: -128, el: -4, shift: -60, dof: 0 };
const L_CONTACT = { fx: PLUG, fy: 0, fz: 0, fs: 120 };

/* abo — the bench. At the cut, the cable in the same diagonal as the hose (VIEW.next, closer); then, before #next comes
   (its box ends at y ≈ 880), the camera comes down and back: the battery and the booster in the band under it (the +
   post at y ≈ 900, the booster's foot over the captions), wide and low */
const NEXT_IN = { ...VIEW.next, tx: -22, ty: 6, tz: 12, d: 150, az: -18, el: 22, shift: 40 };
const NEXT_LOW = { tx: -16, ty: 10, tz: 9, d: 256, az: -30, el: 10, shift: -130 };
const NEXT_MID = { tx: -14, ty: 10, tz: 9, d: 246, az: -36, el: 11, shift: -130 };
// (low: from el ≥ 20 the booster's top catches the key light and blooms white-pink)
// from the front (az −25, retouche 07/12): the booster beside the battery, not in front of it — from az −66 the battery
// stood right behind it, its top under the #next panel at 89 s; a little further and lower in the frame
const BOOSTER = { tx: -20, ty: 4, tz: 12, d: 150, az: -25, el: 12, shift: -150 };
const BOOSTER_END = { d: 140, az: -30, el: 12 };

/* boucle — POSE0, further and lower */
const LOOP_FROM = { ...POSE0, d: POSE0.d * 1.12, el: POSE0.el - 2 };
// m/s: the Rafale closing in at the pace acte1 opens on (retouche 07/12: gap 2.5 → 1.9 over `approche` in sine.out
// leaves at ≈ 0.4 m/s), and the sky at the hook's 3.5 × the true speed
const GAP_RATE = 0.22; // hook 08/12: acte1 opens on gap 1.6 → 1.35 in sine.out (≈ 0.22 m/s at frame 0)
const SKY_K = 4; // hook 08/12: the sky at 4 × the true speed over the first shot

/* the NEXT set is a real place (retouche 07/12, point 3 of the 064: it was the kit's grid in the dark): a garage floor
   of worn concrete, a block wall behind, a warm lamp overhead whose pool the battery stands in. Generic: no brand, no text. */
function concrete(size, seed, { base, spots, joint = null }) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  g.fillStyle = base;
  g.fillRect(0, 0, size, size);
  let r = seed;
  const rand = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 2600; i++) { // grain
    const v = Math.floor(rand() * 40) - 20;
    g.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 245 : 0},${v > 0 ? 230 : 0},${Math.abs(v) / 260})`;
    g.fillRect(rand() * size, rand() * size, 1 + rand() * 3, 1 + rand() * 3);
  }
  for (let i = 0; i < spots; i++) { // oil and water stains
    const x = rand() * size, y = rand() * size, rr = 10 + rand() * 60;
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, "rgba(20,16,12,0.22)");
    gr.addColorStop(1, "rgba(20,16,12,0)");
    g.fillStyle = gr;
    g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  if (joint) { // block courses
    g.strokeStyle = "rgba(25,22,18,0.55)";
    g.lineWidth = 2;
    for (let y = 0; y <= size; y += joint[1]) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(size, y); g.stroke();
      const off = (y / joint[1]) % 2 ? joint[0] / 2 : 0;
      for (let x = off; x <= size; x += joint[0]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + joint[1]); g.stroke(); }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}
function buildGarage(bench) {
  const place = new THREE.Group();
  place.name = "garage";
  const floorTex = concrete(512, 68, { base: "#6c655c", spots: 22 });
  floorTex.repeat.set(6, 6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.92, metalness: 0 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.05;
  floor.receiveShadow = true;
  const wallTex = concrete(512, 680, { base: "#7a7368", spots: 6, joint: [128, 64] });
  wallTex.repeat.set(4, 2);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(800, 400), new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.95, metalness: 0 }));
  // behind the battery, seen from the bench's cameras (az −18 → −72: they stand on the +z / −x side)
  wall.position.set(170, 200, -170);
  wall.rotation.y = -Math.PI / 4;
  // the warm lamp overhead, a little behind: its pool on the floor, its wash on the wall
  const lamp = new THREE.SpotLight(0xffc68a, 2.6, 0, 0.62, 0.85, 0);
  lamp.position.set(60, 230, -60);
  lamp.target.position.set(-8, 0, 6);
  place.add(floor, wall, lamp, lamp.target);
  bench.group.add(place);
  bench.surface.group.visible = false; // the kit's grid floor: replaced by the concrete
}

export default function fin({ D, world }) {
  const { tl, st, cut, shot, path, punch, chip } = D;
  const t = D.times({
    toverdict: "toverdict", chute: "chute", pas: "chute:pas", verdict: "verdict",
    tocta: "tocta", onde: "onde", repousse: "repousse", commentaire: "comment:commentaire", rates: "rates",
    insistes: "insistes", recules: "recules",
    tolike: "tolike", like: "like", arret: "like:l'arrêt", likeEnd: "like$",
    toabo: "toabo", prochain: "abo:prochain", morte: "morte", boite: "boite", aboEnd: "abo$",
    toloop: "toloop",
  });
  const F0 = flownOver(t.toverdict); // where the sky stands when the fin opens (a cut: the clouds may jump)
  buildGarage(world.bench);

  /* ── CHUTE ── */
  cut(t.toverdict, SET.SKY, LINKED, { ...STAGED, ...PLUGGED, ...L_LINKED, flown: F0, streak: 1, turb: 0.4, trail: 1 });
  path([[t.toverdict, LINKED], [t.verdict, LINKED_MID], [t.tocta, LINKED_END]]);
  const F1 = F0 + flownOver(t.tocta - t.toverdict, 1.5);
  st(t.toverdict, t.tocta - t.toverdict, { flown: F1 }, "none"); // the clouds rush under, the two stand still
  retitle(tl, { showAt: t.chute + 0.1, strikeAt: t.pas, swapAt: t.verdict - 0.05, hideAt: t.tocta - 0.42 });
  D.verdict(t.verdict);
  punch(t.pas, 0.05, { hold: 0.18, down: 0.45 });
  punch(t.verdict, 0.06, { hold: 0.18, down: 0.45 });

  /* ── COMMENT: the approach replayed in slow motion — the bow wave pushes the basket aside ── */
  const F2 = F1 + 2000;
  cut(t.tocta, SET.SKY, BOW, { ...STAGED, ...PLUGGED, ...L_BOW, contact: 0, valve: 0, flow: 0, gap: 2, flown: F2, streak: 0.4, turb: 0.6, dodge: 0, bow: 0 });
  path([[t.tocta, BOW], [t.commentaire, BOW_MID], [t.tolike, BOW_END]]);
  st(t.tocta, t.tolike - t.tocta, { flown: F2 + flownOver(t.tolike - t.tocta, 0.25) }, "none"); // slow motion
  st(t.tocta, t.repousse + 0.4 - t.tocta, { gap: 0.35 }, "sine.out");
  st(t.onde - 0.1, 0.9, { bow: 1 }, "sine.out");
  chip("chip-onde", null, 96, 470, t.onde - 0.05, t.commentaire - 0.62);
  st(t.repousse - 0.05, 0.7, { dodge: 1 }, "power2.out");
  // « tu le rates » : the probe goes on, past the basket pushed aside
  st(t.rates - 0.1, 0.8, { gap: -0.6 }, "sine.inOut");
  duelCall(tl, { from: t.commentaire - 0.5, word: t.commentaire, aAt: t.insistes, bAt: t.recules, to: t.tolike - 0.3, toneA: null, toneB: null });
  punch(t.commentaire, 0.05, { hold: 0.18, down: 0.45 });
  punch(t.recules, 0.05, { hold: 0.15, down: 0.4 });

  /* ── LIKE: the coupling plugged, the fuel flowing; the camera slides up the hose ── */
  // flow 0.1 (retouche 2; 0.25 still a neon bar at 81.8): the full hose, this close, bled neon at 1 (81–83.6); the move up the hose starts early, at an even pace
  // (it ran 3 m, 18° of el and 17° of az in the last second: the heurt at 83.1 — retouche 07/12)
  cut(t.tolike, SET.SKY, CONTACT, { ...STAGED, ...PLUGGED, ...L_CONTACT, flow: 0.1, flown: F2 + 3000, streak: 0.6, turb: 0.4 });
  path([[t.tolike, CONTACT], [t.like + 1.6, { tx: PLUG - 110, ty: 8, az: -135, el: 7, d: 630, dof: 0 }], [t.toabo, HOSE_END]]);
  st(t.tolike, t.toabo - t.tolike, { flown: F2 + 3000 + flownOver(t.toabo - t.tolike) }, "none");
  st(t.arret - 0.5, 1.2, { fx: PLUG - 200, fs: 200 }, "sine.inOut");
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} ${n > 1 ? "amis" : "ami"}` });
  punch(t.arret, 0.04, { hold: 0.12, down: 0.35 });

  /* ── ABO: the hose melts into the red cable — the booster, the dead battery, the clamp ── */
  cut(t.toabo, SET.NEXT, NEXT_IN, { ...BENCHED, cable: 0.4, grid: 0, pool: 0.08 }, { fade: 0.24, kind: "mix" });
  path([[t.toabo, NEXT_IN], [t.prochain + 0.1, NEXT_LOW], [t.morte + 0.2, NEXT_MID], [t.boite + 0.55, BOOSTER], [t.toloop, BOOSTER_END]]);
  st(t.toabo + 0.1, t.morte - 0.25 - t.toabo - 0.1, { cable: 1 }, "sine.inOut");
  st(t.morte - 0.08, 0.3, { clamp: 1 }, "power3.out");
  punch(t.morte + 0.05, 0.05, { hold: 0.16, down: 0.45 });
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.boite - 0.25, hideAt: t.toloop - 0.38, railFrom: t.toabo + 0.2, railTo: t.aboEnd + 0.15 });

  /* ── BOUCLE: the first frame, the Rafale still closing in and the sky still sliding INTO FIRST ── */
  const first = D.first;
  const span = D.tEnd - t.toloop;
  cut(t.toloop, first.set, LOOP_FROM, {
    ...numbers(first),
    flown: first.flown - flownOver(span, SKY_K),
    gap: first.gap + GAP_RATE * span,
  });
  st(t.toloop, span, { flown: first.flown, gap: first.gap }, "none");
  shot(t.toloop, span, POSE0, "sine.out", LOOP_FROM.d);
  // D.loop's own glide would bring flown and gap back with an ease that stops them: here they arrive on FIRST at tEnd by
  // themselves, in motion, so the loop is asked at tEnd — nothing is « away » then
  D.loop({ at: t.toloop, rewindAt: D.tEnd - 5e-5, fromD: POSE0.d });
  void world;
}
