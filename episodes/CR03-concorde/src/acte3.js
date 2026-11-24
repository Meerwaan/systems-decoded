// CR03 — acte3.js · 02 LE DÉFAUT — defaut → preuve (todefaut → todepuis). Reprise 15/11 (docs/CR03-actes-maj.md): the subject fills
// the frame — the wing section in matter (spars, stringers, the pierced rib, the kerosene in volume), its burst wheel below; no flat
// amber slab, no empty frame.
//   1. the tank in section, ONE move (D.path) — « Alors, ce réservoir ? »: the whole bay; « Le morceau de pneu »: down to the wheel, the
//      piece tears out of the tread and flies up, the camera following it in onto the intrados (« frappe »: dent 0.4, a knock);
//      « Derrière la paroi… plein »: up into the kerosene, which lights up; « un liquide… presque pas »: a slow glide along the full
//      tank; « s'enfonce »: dent 1; « repoussé… »: the front sweeps the liquid toward the panel, the camera travelling with it;
//      « cède »: the panel domes, red; « ailleurs »: it tears off and drops, the jet; the red circle round the hole.
//   2. the runway (raccord: the panel that falls → the same panel lying on the asphalt), low and close on its own small pool of
//      light (fs ≈ panel size: the asphalt's grain, the runway receding behind it — never an amber slab): « bombé »: at its level,
//      the dome in profile; « sans trace d'impact »: over its smooth face.
//   3. « Le titane n'a jamais touché le réservoir »: a cut back to the section (raccord: a piece lying on the ground → another), low:
//      the strip on the floor, red, the burst wheel above it, the torn tank above that — ONE frame for the whole chain; the arrow
//      from the strip to the tyre. « Et ça, personne ne l'avait prévu »: the camera rises from the strip to the hole, the strip goes
//      grey and the tank lights red on « personne » — fin.js cuts from it to the whole bay as it failed (BENCHED).
// Starts with a complete cut at `todefaut`; hands over at `todepuis`. Never writes the header (main.js). No sound written here.
import { feutre } from "@kit/reconstitution.js";
import { FIRST, STAGED, BENCHED, SET, LOOK, W, lit } from "./world.js";
import { FOUND } from "./plan.js";

export default function acte3({ D, world }) {
  const { st, now, cut, path, punch, jolt } = D;
  const t = D.times({
    todefaut: "todefaut", reservoir: "defaut:réservoir", le: "defaut:Le", frappe: "frappe2", aile: "defaut:l'aile",
    derriere: "defaut:Derrière", plein: "defaut:plein", et: "defaut:Et", comprime: "comprime", pas: "defaut:pas",
    enfonce: "enfonce", trigger: "trigger", cede: "cede", ailleurs: "defaut:ailleurs", interieur: "defaut:l'intérieur",
    topreuve: "topreuve", panneau: "panneau", bombe: "bombe", trace: "preuve:trace",
    le2: "preuve:Le", titane: "preuve:titane", jamais: "verdict", res2: "preuve:réservoir",
    et2: "preuve:Et", personne: "preuve:personne", todepuis: "todepuis",
  });
  const base = { side: 0, roll: 0, drift: 0.25, fov: 30, shift: 0, dof: 0 };
  const CLOSE = { dof: LOOK.dof };
  const R = (local, o) => {
    const [tx, ty, tz] = W("reservoir", local);
    return { tx, ty, tz, ...o };
  };
  const TANK = { ...FIRST, ...STAGED.reservoir, culprit: 0, fault: 0, ok: 0, depuis: 0, gauge: 0, debit: 0, mark: 0 };

  /* ── 1 · the tank in section (raccord: the red strip → the part it never touched) ── */
  const T0 = { ...base, ...R([8, 76, -8], { d: 330, az: -58, el: 20 }) };
  cut(t.todefaut, SET.RESERVOIR, T0, { ...TANK, hit: 0, dent: 0, wave: 0, bulge: 0, tear: 0, gush: 0, kevlar: 0, kero: 0.5 });
  path([
    [t.todefaut, T0],
    // (retouche 15/11) no key at « réservoir + 0.3 »: a 0.66 s leg there jerked (99.1); one glide from the bay down to the wheel
    // « Le morceau de pneu »: the wheel low, the intrados high, the piece between them (the chain in one vertical frame)
    [t.le + 0.1, R([-16, 50, -30], { d: 260, az: -54, el: 6 })],
    // (retouche 15/11 b) « …frappe »: the WHOLE wheel big (≈ 70 % of the width), the piece striking the intrados above it — no
    // close-up on a blurred slice; then one glide up into the kerosene (no key at « Derrière »: 2 s instead of 1)
    [t.frappe + 0.2, R([-40, 44, -40], { d: 280, az: -50, el: 6 })],
    // « …plein de kérosène »: up into the liquid
    [t.plein, R([4, 82, -6], { d: 240, az: -56, el: 10 })],
    // « Et un liquide, ça ne se comprime presque pas »: a slow glide along the full tank, toward the dent
    [t.comprime, R([4, 80, -2], { d: 252, az: -64, el: 12 })],
    [t.enfonce - 0.1, R([0, 74, -18], { d: 228, az: -54, el: 8 })],
    // « le kérosène est repoussé… »: along z with the front
    [t.trigger + 0.15, R([4, 74, -6], { d: 250, az: -58, el: 12 })],
    [t.cede, R([4, 72, 14], { d: 230, az: -62, el: 13 })],
    // « …ailleurs, de l'intérieur »: down onto the panel that goes
    [t.interieur, R([0, 68, 24], { d: 185, az: -66, el: 4, shift: 20, ...CLOSE })], // (retouche 15/11) halfway: an even descent cede → topreuve
    // (retouche 15/11) the camera no longer chases the panel 42 units down in 0.9 s (jerk at 111.0): it sinks a little and lets the
    // panel drop through the lower frame — the cut picks it up lying on the asphalt
    [t.topreuve - 0.02, R([-8, 50, 30], { d: 175, az: -70, el: 0, shift: 0 })],
  ]);
  // « Le morceau de pneu frappe le dessous de l'aile »: it tears out of the tread and lands flat on the intrados, the skin gives a little
  st(t.frappe - 0.45, 0.45, { hit: 1 }, "power1.in");
  st(t.frappe - 0.03, 0.1, { dent: 0.4 }, "power2.out");
  punch(t.frappe, 0.06);
  jolt(t.frappe, 0.35, 0.4);
  // « …plein de kérosène »: the liquid lights up
  st(t.plein, 0.5, { kero: 1 }, "sine.inOut");
  // « la paroi s'enfonce »
  st(t.enfonce - 0.04, 0.3, { dent: 1 }, "power2.out");
  punch(t.enfonce, 0.05);
  // « le kérosène est repoussé… »: the front crosses the liquid, from the dent to the panel
  st(t.trigger, t.cede - t.trigger + 0.04, { wave: 1 }, "sine.inOut");
  // « …et la paroi cède »: the panel domes, red; « ailleurs »: it tears off and drops, the kerosene gushes out
  now(t.cede - 0.02, { culprit: 2 });
  st(t.cede, 0.2, { fault: 1 }, "power2.out");
  st(t.cede, 0.25, { bulge: 1 }, "power2.out");
  punch(t.cede, 0.06);
  st(t.ailleurs, t.topreuve - t.ailleurs - 0.06, { tear: 1 }, "power1.in");
  st(t.ailleurs + 0.12, 0.35, { gush: 1 }, "power2.out");
  feutre(D, { id: "feutre-panneau", anchor: world.reservoir.A.panel, w: 300, h: 190, from: t.ailleurs + 0.3, to: t.topreuve - 0.5, seed: 7 });

  /* ── 2 · the proof on the runway (raccord: the panel that falls → the same panel lying on the asphalt) ── */
  const PANEL = { tx: FOUND.panel[0], ty: 0.3, tz: FOUND.panel[2] };
  const PLIT = lit([FOUND.panel[0], 0, FOUND.panel[2]], PFS);
  // (retouche 15/11) dof 0 and low: the panel ≈ 80 % of the width at y ≈ 940–1 200, the runway's horizon (edge lights, the chunk)
  // just above the dome instead of a blurred brown slab
  // (retouche 15/11 b) closer and at its level: the dome ≈ 90 % of the width at y ≈ 900–1 200, the runway's horizon and its lights
  // just above it (y ≈ 650), the near asphalt lit below (PFS 12) — never the panel alone in the middle of a flat
  // (retouche 15/11 c) the lower half was an empty dark flat: now the dome itself fills it (y ≈ 900–1 450, under the captions as
  // on CR04), seen almost at ground level (d 3.6, el 4) so its crest sits on the runway's horizon, its lights and the tyre piece converging behind
  const P0 = { ...base, ...PANEL, d: 3.6, az: -70, el: 4, shift: -170, side: 40, dof: 0 };
  const RUNWAY = {
    ...FIRST, alt: -100, run: 0, pitch: 0, bank: 0, n1: 0, n2: 0, n3: 0, n4: 0, fire: 0, leak: 0, surge: 0,
    culprit: 0, fault: 0, ok: 0, depuis: 0, gauge: 0, debit: 0, mark: 0,
    stop: 0, v1: 0, ruler: 0, found: 1, soot: 0, traj: 0, bourget: 0, inspect: 0,
  };
  cut(t.topreuve, SET.PISTE, P0, { ...RUNWAY, ...PLIT });
  // a slow orbit round to the runway's axis (az −90: the camera looks back up the runway, the sun behind it — the edge and centre
  // lights run to the vanishing point behind the panel)
  path([
    [t.topreuve, P0],
    [t.panneau, { az: -74, el: 4, d: 3.6, shift: -170, side: 40 }],
    // « bombé vers l'extérieur »: at its level, the dome in profile against the horizon
    [t.bombe, { ty: 0.2, az: -80, el: 3.5, d: 3.5, shift: -170, side: 40 }],
    // « sans trace d'impact »: a little over its smooth face, which fills the lower frame; el ≤ 8 keeps the horizon and its lights
    // just above the crest (at el 12 the top half was a flat of asphalt)
    [t.trace, { ty: 0.3, az: -86, el: 7, d: 3.4, shift: -200, side: 40 }],
    [t.le2 - 0.14, { az: -88, el: 7.5, d: 3.4, shift: -200, side: 40 }],
  ]);

  /* ── 3 · « Le titane n'a jamais touché le réservoir » (raccord: a piece lying on the ground → another): the chain in one frame ── */
  const PROOF = {
    ...TANK, ...BENCHED, culprit: 1, fault: 0, gush: 0, depuis: 0, ok: 0,
    ...lit(W("reservoir", [-36, 30, -26]), 100),
  };
  const S0 = { ...base, ...R(STRIP_AIM, { d: 340, az: -48, el: 18 }) }; // strip y ≈ 1 180, the gash y ≈ 540, the hub ≈ (416, 770)
  cut(t.le2 - 0.12, SET.RESERVOIR, S0, PROOF);
  st(t.titane, 0.2, { fault: 1 }, "power2.out");
  punch(t.jamais, 0.06);
  feutre(D, { id: "feutre-titane", kind: "arrow", anchor: world.reservoir.A.strip, ...ARROW, from: t.titane + 0.15, to: t.et2 - 0.3, seed: 3 });
  // « Et ça, personne ne l'avait prévu »: the strip goes grey, the camera rises to the hole; the tank lights red on « personne »
  st(t.et2 - 0.12, 0.2, { fault: 0 }, "power2.out");
  now(t.et2 + 0.1, { culprit: 2 });
  st(t.personne - 0.05, 0.25, { fault: 1 }, "power2.out");
  st(t.et2, t.todepuis - t.et2, { fx: W("reservoir", [0, 70, 20])[0], fy: W("reservoir", [0, 70, 20])[1], fz: W("reservoir", [0, 70, 20])[2] }, "sine.inOut");
  path([
    [t.le2 - 0.12, S0],
    // (retouche 15/11 b) still while the arrow is drawn, then ONE 2 s rise to the hole (the 0.6 s leg to « personne » jerked at
    // 120.2); the torn tank ends big, from above enough to read in volume (el 22), pushed down to fill 460–1 180
    [t.et2 - 0.3, R(STRIP_AIM, { d: 334, az: -46, el: 19 })],
    [t.todepuis - 0.02, R([-2, 70, 24], { d: 210, az: -50, el: 22, shift: -240 })],
  ]);
}

const PFS = 12; // the runway's pool of light round the panel (fs 40 painted the whole frame ocre)
const STRIP_AIM = [-40, 14, -26]; // the strip on the floor low, the wheel, its gash high (reservoir.js: STRIP_AT, WC, GPHI)
const ARROW = { w: 120, h: 590, dx: 10, dy: -323 }; // from just left of the strip (≈ 455, 1 150) up to the gash (≈ 575, 560)
