// 03 · RÉPONSE — « Sept bars » (tozero 37.10) → « La pression retombe » (toverdict 45.38). The climax.
//
// ONE move, from the valve down the hose to the drop, then ONE cut back to the valve:
//   · « Sept bars. L'eau pousse la soupape. » — a cut into the room (from the dry hose's end, act 2) onto the valve cut
//     open, very big, the room gone signal (mood 1), the header red: the pressure arrow under the disc, the disc and the
//     spring trembling (model: bar > 6.8). The camera pushes onto the disc and the arrow, turning (never still).
//   · « Le ressort cède. » — on « cède » the spring gives: the disc snaps half open (power3.out), the camera takes the
//     knock (jolt) and the punch; the veille ring lights in the gap (the one néon: what changes state).
//   · « La soupape se soulève. » — the disc lifts all the way, the water passes the seat (the sheet, the nozzle) and the
//     camera starts down with it.
//   · « L'eau en trop file. » — the camera rides down the hose with the pearl of water (`bead` 0 → 1), all the way.
//   · « Une goutte. » — THE CLIMAX, no cut on it: the camera dives on the hose's end as the pearl arrives, the drop swells
//     (big: ≥ 25 px at 270), lets go on « goutte », falls and hits the funnel's water above the caption cards — the crown
//     and its beads, lit warm by the bulb; the camera rides down with it and takes the hit.
//   · « La pression retombe. » — a cut back to the valve, wider: the disc sits back down, the flow stops, the valve glows
//     veille, the room turns back from signal (mood 0 on « retombe »), the header falls to 6,6.
import { setAct } from "@kit/overlay.js";
import { SET, STAGED, CLOCK, HM } from "./world.js";

/* ── the poses (found with `look`, zones drawn) ── */
const P = { roll: 0, side: 0, drift: 0, dof: 8 }; // all close-ups: the lens blurs what is far behind
// the valve cut open, very big: spring, disc, the pressure arrow under it, the seat — from a little to the left
const VALVE0 = { ...P, tx: 93, ty: 61, tz: 31, d: 40, az: -38, el: 8, fov: 32, shift: -50 }; // the cap's top under the header
// down the hose, following the pearl (the hose runs from x 93 / z 31 at the nozzle to x 96 / z 35 at its end)
const HOSE_MID = { tx: 94.6, ty: 42.5, tz: 33.2, d: 34, az: -22, el: 16, shift: 0 };
const HOSE_END = { tx: 96, ty: 27.6, tz: 35, d: 21, az: -22, el: 28, fov: 27, shift: 0, dof: 3 }; // the drop sharp
// retouche 15/12 — the climax in two shots and no white blur: UNDER, the drop swelling on the hose's end and letting go on
// « goutte », the hose rising to the lit brass group and the white heater behind (the funnel, below the camera, is hidden by
// world.js); then a cut on the fall, BESIDE the funnel: the drop comes down and hits the water at the end of « goutte »
// retouche 2: from under at el −60 the hose's open mouth made a black ring round the drop — now from just below its
// level: the mouth is a thin lip, the drop hangs clear against the dark wall (the funnel, this close, is hidden: world.js)
const UNDER0 = { ...P, tx: 96, ty: 26.9, tz: 35, d: 9.5, az: -14, el: -9, fov: 50, shift: -40, dof: 1.5 };
const UNDER1 = { d: 8.8, az: -8, el: -10 };
const FALL0 = { ...P, tx: 96, ty: 21.2, tz: 35, d: 22, az: -30, el: 16, fov: 34, shift: -70, dof: 2 }; // the hose's end above the frame: no floating ring
const FALL1 = { d: 21, az: -27, el: 17 };
// « La pression retombe » : the valve again, wider, pushed right and down (the label stands top left)
const BACK0 = { ...P, tx: 91.5, ty: 59, tz: 31, d: 52, az: -36, el: 10, fov: 32, shift: -60, side: -60 };
const BACK1 = { az: -26, d: 47 };

/* ── the state ── */
// the room as act 3 finds it: the tank painted and hot, the valve cut open and shut, 7 bars, the room gone signal
const HERE = {
  ...STAGED, machine: 1, skin: 1, heat: 1, warm: 1, swell: 0, push: 0, press: 0, bottle: 0, litres: 0, shut: 0, hand: 0,
  plug: 0, section: 1, lever: 0, lift: 0, bar: 7, flow: 0, back: 0, jet: 0, drop: 0, drip: 0, bead: 0, tartre: 0, lit: 0,
  litRobinet: 0, litClapet: 0, litSoupape: 0, mood: 1,
  fx: 94, fy: 46, fz: 33, fs: 60, // the lights stand round the group AND the funnel (36 cm apart): nothing moves them
};
const JET = 0.58; // the valve lets the excess go: the sheet and the nozzle full, the hose barely (≥ 0.6 it would gush: no drop)

export default function acte3({ D, world }) {
  const { tl, st, cut, path, punch, jolt, chip } = D;
  const t = D.times({
    tozero: "tozero", pousse: "pousse", trigger: "trigger", cede: "reponse:cède", apres: "apres", souleve: "souleve",
    file: "file", une: "reponse:Une", goutte: "goutte", pression: "reponse:pression", retombe: "retombe", toverdict: "toverdict",
  });
  setAct(tl, 3, t.tozero);

  /* ───────────── « Sept bars. L'eau pousse la soupape. » ───────────── */
  cut(t.tozero, SET.SCENE, VALVE0, { ...HERE, clock: CLOCK.zero });
  // the story clock: 03:12:00 on « Sept bars », 03:12:04 on « goutte » (the hook's drop), 03:12:06 out — an hour never brakes
  st(t.tozero, t.goutte - t.tozero, { clock: HM(3, 12, 4) }, "none");
  st(t.goutte, t.toverdict - t.goutte, { clock: HM(3, 12, 6) }, "none");

  /* ───────────── « Le ressort cède. » ───────────── */
  st(t.trigger, 0.32, { lift: 0.55 }, "power3.out"); // the spring gives: the disc snaps off its seat
  jolt(t.trigger + 0.02, 0.45);
  punch(t.cede, 0.06);
  st(t.trigger + 0.15, 0.45, { jet: 0.3 }, "sine.out"); // the water starts past the seat
  chip("chip-cede", null, 96, 470, t.apres, t.souleve + 0.5);

  /* ───────────── « La soupape se soulève. » ───────────── */
  st(t.souleve - 0.6, 0.8, { lift: 1 }, "sine.out");
  st(t.souleve - 0.6, 0.7, { jet: JET }, "sine.inOut");

  /* ───────────── « L'eau en trop file. » — the pearl runs down the hose, the camera with it ───────────── */
  const arrive = t.une - 0.25; // the pearl reaches the hose's end
  st(t.souleve - 0.05, arrive - (t.souleve - 0.05), { bead: 1 }, "none");

  /* ───────────── « Une goutte. » — the climax ───────────── */
  const land = t.goutte + 0.58; // the drop hits the water at the end of « goutte » (43.94: the sound is there)
  const under = t.une - 0.1; // cut under the drop, a few frames before « Une »
  const fall = t.goutte + 0.28; // cut on the fall (an action match), after the punch has let go
  const back = land + 0.22; // the cut back to the valve, on the crown, before « pression »
  st(arrive - 0.1, t.goutte - (arrive - 0.1), { drop: 0.6 }, "sine.out"); // it swells on the lip
  st(t.goutte, land - t.goutte, { drop: 0.85 }, "none"); // it lets go on « goutte » (the model makes it fall u²)
  st(land, 0.25, { drop: 1 }, "none"); // the crown, its beads
  punch(t.goutte, 0.06, { hold: 0.08, down: 0.12 }); // let go before the cut on the fall
  jolt(land, 0.3, 0.2);

  // ONE move: the valve, the push onto the disc, the spring, down with the water, the hose — then the drop from under
  path([
    [t.tozero, VALVE0],
    [t.pousse + 0.15, { ty: 60.5, d: 33, az: -30, el: 10 }],
    [t.cede - 0.45, { ty: 61.8, d: 31, az: -25, el: 12 }],
    [t.cede + 0.45, { ty: 61, d: 33, az: -21, el: 12 }],
    [t.souleve, { ty: 57, d: 34, az: -20, el: 14, shift: 0 }],
    [t.file - 0.45, HOSE_MID],
    [under, HOSE_END],
  ], { from: "go", to: "go" });
  cut(under, null, UNDER0, {});
  path([[under, UNDER0], [fall, UNDER1]], { from: "go", to: "go" });
  cut(fall, null, FALL0, {});
  path([[fall, FALL0], [back, FALL1]], { from: "go", to: "go" });

  /* ───────────── « La pression retombe. » ───────────── */
  cut(back, SET.SCENE, BACK0, { ...HERE, lift: 1, jet: JET, drop: 0, bead: 0 });
  path([[back, BACK0], [t.toverdict, BACK1]], { from: "go", to: "go" });
  st(back, 0.7, { lift: 0, jet: 0 }, "sine.inOut"); // the disc sits back down, the flow stops
  st(t.pression - 0.2, t.retombe + 0.5 - (t.pression - 0.2), { bar: 6.6 }, "none"); // red goes off on « retombe »
  st(t.retombe - 0.15, 0.45, { mood: 0, litSoupape: 0.4 }, "sine.inOut"); // retouche: a lighter néon over the whole valve // the system has won: veille, frank
  chip("chip-retombe", null, 96, 470, t.retombe - 0.1, t.toverdict - 0.15);
}
