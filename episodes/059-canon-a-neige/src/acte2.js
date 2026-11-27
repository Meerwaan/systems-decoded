// 02 · AUTOPSIE — « Alors… on l'ouvre. » to the fog (tobench → tozero). Two places: the bench, then the piste.
//
// Act 1 leaves the cannon's head 3/4 front on its halo (VIEW.head). The bench cuts in at the same place of the
// picture (benchCut, origin [0, 0, 0]) and on « on » the cannon comes apart; the camera pulls back to the whole
// exploded view. The water climbs the mast and lights the three valves on « vannes », then runs round the ring,
// nozzle by nozzle: the camera closes on the ring, which the explode has carried out alone in front — the heart —, then
// under it, on the nucleators; their air runs in on « air comprimé » and their white jets are born on « grains », as the
// camera rises to face the mouth. « Et le reste ? » : the cut to the piste matches on the ring (same angle, same place),
// now with the fan's disc behind it. The camera steps out of the plume beside the mouth (the drops leave into the night), and cuts to
// ONE drop (the hero, a scale model): on « sec » vapour is torn off it, on « refroidit » it opens and its ice grows from
// the skin; on « chaque gramme » eight beads come in a row under it, the first leaves as vapour on « parti », the seven
// others whiten as the big figure counts to ≈ 7. The rest: the cut to the probe, the cannon idle — « Ses sondes
// mesurent le froid » (the thermometer readout pops), « la température humide » (its readout comes, main.js; it pops),
// « Il démarre » : the water climbs, the fan spins up, the plume's front runs out under the −2,5 figure. « Et là… le
// brouillard monte » : the camera turns uphill of the cannon to look down the valley, and the bank rises.
// `turns` follows ONE rule in this act: 0.5 turn a second of film while the fan runs (turns = SPIN × time), so that
// act 3 can carry it on from tozero (SPIN × tozero).
import { setAct } from "@kit/overlay.js";
import { benchCut, keyFigure } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED, DRY, LOOK, AXIS, SYSTEM, PROBE, DROP, plumeAt, barrelPt, FAN } from "./world.js";

const SPIN = 0.5; // turns a second, fan at full speed
const CE = -AXIS[0];
const SE = AXIS[1];
/** A part's way out on the explode (model.js OUT, cm in the barrel's tilted frame) → the world. */
const out = (lx, ly) => [lx * CE + ly * SE, -lx * SE + ly * CE, 0];
const RING_OUT = out(-104, -4); //   the ring (and its nucleators) carried out in front of the mouth
const off = (pose, o) => ({ ...pose, tx: pose.tx + o[0], ty: pose.ty + o[1], tz: pose.tz + o[2] });
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const P = { fov: 30, side: 0, roll: 0, drift: 0.3, dof: 0 };
const CLOSE = { dof: LOOK.dof };
const [CX, CY, CZ] = SYSTEM.centre;

/* ── on the bench (it stands at the origin: the poses of the piste hold) ── */
const EXPL = { ...VIEW.exploded, d: 1200, shift: -40 }; //            the whole exploded view, under the header
const VALVES_OUT = out(-6, -64); //                                   the valves, lowered under the barrel
// the three coils in a row, tight (retouche 26/11: at d 330 the green hoses to the header and the feeds crossed the frame)
const VALVX = { ...P, ...CLOSE, tx: -45 + VALVES_OUT[0], ty: 232 + VALVES_OUT[1], tz: 0, d: 175, az: -14, el: 8, shift: 60 };
const VALV0 = { ...VALVX, d: 200, az: -20 }; //                       the cut-in, a few frames before « L'eau »
const RINGX = { ...off(VIEW.ring, RING_OUT), d: 680, shift: -40 }; //             the ring, alone in front (« une couronne de buses »)
const RINGX0 = { ...RINGX, d: 760, az: -58 }; //                      the cut to it, a few frames before « puis »
const NUCLC0 = add3([-88, 262, 0], RING_OUT);
const NUCLX = { ...P, ...CLOSE, tx: NUCLC0[0], ty: NUCLC0[1] + 10, tz: 0, d: 420, az: -60, el: 4, shift: -10 }; // the ring's lower half, its six nucleators
// …turning while their air runs in, until their white jets stream left in profile, the water's thin jets behind them
const NUCLX_B = { ...NUCLX, ty: NUCLC0[1] + 4, d: 440, az: -40, el: 4, shift: -20 };
const RINGC = add3(barrelPt(74), RING_OUT);
const NUCLC = add3([-88, 262, 20], RING_OUT);
const L_EXPL = { fx: -50, fy: 280, fz: 20, fs: 300 };
const L_RING = { fx: RINGC[0], fy: RINGC[1], fz: RINGC[2], fs: 160 };
const L_NUCL = { fx: NUCLC[0], fy: NUCLC[1], fz: NUCLC[2], fs: 130 };

/* ── on the piste ── */
const FANAT = barrelPt(FAN.s);
// one slow pull-back from the mouth (retouche 26/11: the close-up was a blurred disc): the cowling, the ring round it,
// the disc and its hub inside, the drops leaving to the left into the night
const FANW = { ...P, tx: -40, ty: 313, tz: 0, d: 950, az: -60, el: 14, shift: 40, side: 40 };
const FLY = 0.3; //                                                   where the hero drop is held along the plume
const DR = add3(plumeAt(FLY), DROP.off);
const DROPC = { ...P, ...CLOSE, tx: DR[0], ty: DR[1], tz: DR[2], d: 72, az: -8, el: 4, shift: 50 };
const DROPC0 = { ...DROPC, d: 86, az: -1 }; //                       the cut: one drop, flying with us
const DROPV = { ...DROPC, d: 60, az: -18, el: 7, shift: 40 }; //    the vapour leaves it
const DROPI = { ...DROPC, d: 56, az: -4, el: 3, shift: 40 }; //     it opens, the ice grows
const BEADV = { ...DROPC, ty: DR[1] - 11, d: 250, shift: -50 }; //  the drop over its eight beads, under the big figure
const BEADV_B = { ...BEADV, az: -15, el: 6, d: 236 };
const PROBE_B = { ...VIEW.probe, az: -18, el: 10, d: 136 };
const PROBE_C = { ...PROBE_B, d: 165, az: -24 }; //                  « Il en tire la température humide » : still on it
// « Il démarre » : the cut behind the cannon, under the figure — then ONE slow pull-back to FOGV (retouche 26/11: the
// two moves probe → head → uphill were jerky)
const RUN = { ...P, tx: -110, ty: 280, tz: 0, d: 1400, az: 55, el: 5, fov: 36, side: 60, shift: -80 };
// uphill behind it, down the valley: the cannon right of centre, its plume going away, the bank low on the left
const FOGV = { ...P, tx: -300, ty: 250, tz: 0, d: 2600, az: 70, el: 4, fov: 40, side: -100, shift: 60 };
const L_FAN = { fx: FANAT[0], fy: FANAT[1], fz: FANAT[2], fs: 400 };
const L_DROP = { fx: DR[0], fy: DR[1], fz: DR[2], fs: 120 };
const L_PROBE = { fx: PROBE.at[0], fy: PROBE.at[1], fz: PROBE.at[2], fs: 140 };
const L_HEAD = { fx: CX, fy: CY, fz: CZ, fs: 900 };
const L_FOG = { fx: -900, fy: 120, fz: 0, fs: 3000 };

export default function acte2({ D, world, co }) {
  const { tl, st, shot, cut, punch } = D;
  const A = world.canon.A;
  const t = D.times({
    tobench: "tobench", on: "explode", leau: "eclate", vannes: "vannes", puis: "eclate:puis", couronne: "couronne",
    buses: "buses", et: "eclate:Et", cette: "cette", nucleation: "nucleation", leur: "eclate:leur", comprime: "comprime",
    grains: "grains", topiste: "topiste", reste: "reste", helice: "helice", nuit: "nuit", un: "principe:Un", sec: "sec",
    arrache: "arrache", evapore: "evapore", refroidit: "refroidit", gramme: "gramme", parti: "principe:parti",
    gele: "principe:gèle", sept: "sept", torepos: "torepos", sondes: "sondes", froid: "froid", humide: "humide",
    demarre: "demarre", seuil: "seuil", la: "repos:là", brouillard: "brouillard", monte: "monte", tozero: "tozero",
  });
  setAct(tl, 2, t.tobench);

  /* ───────────── « Alors… on l'ouvre. » — the same head, on the bench; on « on » it comes apart ───────────── */
  const bench = benchCut(D, { at: t.tobench, set: SET.BENCH, view: VIEW.head, origin: [0, 0, 0], state: { ...BENCHED, turns: SPIN * t.tobench } });
  st(t.on, 1.2, { explode: 1 }, "none");
  const wide = t.leau - 0.1 - (t.tobench + 0.02);
  shot(t.tobench + 0.02, wide, EXPL, "sine.inOut", bench.d);
  st(t.tobench + 0.02, wide, L_EXPL, "sine.inOut");

  /* ───────────── « L'eau passe ses vannes, » — the head of light climbs the mast, the three valves light on their word ───────────── */
  cut(t.leau - 0.08, null, VALV0); // a cut-in, not a dive (retouche 26/11)
  shot(t.leau - 0.06, t.puis - 0.1 - (t.leau - 0.06), VALVX, "sine.inOut");
  st(t.leau, t.vannes + 0.1 - t.leau, { water: 0.5 }, "sine.in"); // (the valves light from water 0.44: on « vannes »)
  st(t.vannes - 0.08, 0.25, { litValves: 1 }, "sine.out");
  const cValves = name(co, { title: "Vannes", x: 96, y: 480, align: "start", tone: "system", anchor: A.valves });
  cValves.show(tl, t.vannes - 0.26);
  cValves.hide(tl, t.puis - 0.16);

  /* ───────────── « puis une couronne de buses. » — it runs round the ring, nozzle by nozzle; the camera closes on it ───────────── */
  st(t.puis + 0.1, 0.3, { litValves: 0 }, "sine.inOut");
  st(t.puis, t.buses + 0.2 - t.puis, { water: 1 }, "none");
  // the cut to the ring, a few frames before « puis », then a slow push (retouche 26/11: the move valves → ring was jerky)
  cut(t.puis - 0.08, null, RINGX0, { ...L_RING });
  shot(t.puis - 0.06, t.et - 0.04 - (t.puis - 0.06), RINGX, "sine.inOut");
  st(t.couronne - 0.06, 0.3, { litRing: 1 }, "sine.out");
  const cRing = name(co, { title: "Couronne", x: 96, y: 480, align: "start", tone: "system", anchor: A.ring });
  cRing.show(tl, t.couronne - 0.26);
  cRing.hide(tl, t.cette + 0.1);

  /* ───────────── « Et sur cette couronne… des buses de nucléation : » — under the ring, the nucleators ───────────── */
  const toNucl = t.nucleation - 0.1 - t.et;
  shot(t.et, toNucl, NUCLX, "sine.inOut", RINGX.d);
  st(t.et, toNucl, L_NUCL, "sine.inOut");
  st(t.cette, 0.4, { litRing: 0 }, "sine.inOut");
  st(t.nucleation - 0.1, 0.3, { litNucl: 1 }, "sine.out");
  const cNucl = name(co, { title: "Nucléation", x: 96, y: 480, align: "start", tone: "system", anchor: A.nucl });
  cNucl.show(tl, t.nucleation - 0.26);
  cNucl.hide(tl, t.grains - 0.3);
  punch(t.nucleation, 0.06);

  /* ───────────── « leur air comprimé gèle les premiers grains. » — the air runs in, the white jets are born ───────────── */
  // the air runs in on « air comprimé », the white jets are born on « gèle » and stream on « grains » (retouche 26/11:
  // born on « grains » they lasted 0.6 s); the nucleators stay lit to the cut (STAGED puts litNucl back to 0)
  st(t.leur, t.comprime + 0.75 - t.leur, { nucl: 1 }, "none");
  shot(t.leur - 0.4, t.topiste - 0.1 - (t.leur - 0.4), NUCLX_B, "sine.inOut");

  /* ───────────── « Et le reste ? » — the piste: the same ring, the fan's disc behind it ───────────── */
  cut(t.topiste, SET.PISTE, VIEW.fan, { ...STAGED, ...DRY, mood: 0, turns: SPIN * t.topiste, ...L_FAN });
  st(t.topiste, t.torepos - t.topiste, { turns: SPIN * t.torepos }, "none");
  const toDrop = t.un - 0.08; // the cut, a few frames before its sentence: from the drops leaving to ONE of them
  shot(t.topiste + 0.02, toDrop - 0.05 - (t.topiste + 0.02), FANW, "sine.inOut", VIEW.fan.d);

  /* ───────────── « L'hélice lance les gouttes dans la nuit. » — the disc lights; the camera follows the plume out ───────────── */
  st(t.helice - 0.06, 0.3, { litFan: 1 }, "sine.out");
  const cFan = name(co, { title: "Hélice", x: 96, y: 480, align: "start", tone: "system", anchor: A.fan });
  cFan.show(tl, t.helice - 0.26);
  cFan.hide(tl, t.nuit - 0.5);
  st(t.nuit, 0.4, { litFan: 0 }, "sine.inOut");

  /* ───────────── « Un air sec leur arrache de l'eau. » — into the plume, to one drop: vapour torn off it ───────────── */
  cut(toDrop, SET.PISTE, DROPC0, { hero: 1, flight: FLY, vapor: 0, ice: 0, beads: 0, litFan: 0, ...L_DROP });
  shot(toDrop + 0.02, t.sec + 0.1 - toDrop, DROPC, "sine.inOut");
  punch(t.sec + 0.02, 0.05);
  st(t.sec + 0.1, t.arrache + 0.55 - (t.sec + 0.1), { vapor: 1 }, "sine.inOut");
  shot(t.sec + 0.12, t.evapore + 0.8 - (t.sec + 0.12), DROPV, "sine.inOut");

  /* ───────────── « En s'évaporant, cette eau refroidit la goutte : » — it opens, its ice grows from the skin ───────────── */
  st(t.refroidit - 0.28, 0.3, { ice: 0.15 }, "sine.inOut");
  st(t.refroidit + 0.04, 1.0, { ice: 0.8 }, "sine.inOut");
  shot(t.evapore + 0.82, t.refroidit + 0.5 - (t.evapore + 0.82), DROPI, "sine.inOut");

  /* ───────────── « chaque gramme parti en gèle environ sept. » — eight beads; one leaves, seven whiten: ≈ 7 ───────────── */
  const back = t.refroidit + 0.52;
  shot(back, t.gramme + 0.2 - back, BEADV, "sine.inOut", DROPI.d);
  st(t.gramme - 0.3, t.parti - (t.gramme - 0.3), { beads: 0.5 }, "sine.inOut");
  st(t.parti, t.gele - 0.1 - t.parti, { beads: 0.66 }, "sine.inOut");
  st(t.gele - 0.1, t.sept + 0.05 - (t.gele - 0.1), { beads: 1 }, "none");
  shot(t.gramme + 0.22, t.torepos - 0.02 - (t.gramme + 0.22), BEADV_B, "sine.inOut");
  keyFigure(tl, { at: t.sept - 0.1, hideAt: t.torepos - 0.02, value: 7, from: 0, count: 0.85, prefix: "≈ ", unit: "grammes gelés", kicker: "Pour 1 gramme évaporé", tone: "veille" });

  /* ───────────── « Ses sondes mesurent le froid et l'eau dans l'air. » — the cannon idle; the probe ───────────── */
  // idle: the water off, the fan stopped, no plume — it waits for its number (turns: see SPIN, the spin-up below)
  const spunAt = t.seuil + 0.55;
  const spinUp = spunAt - t.demarre;
  const T0 = SPIN * spunAt - SPIN * spinUp * 0.5;
  cut(t.torepos, SET.PISTE, VIEW.probe, { ...STAGED, ...DRY, mood: 0, spray: 0, water: 0, fan: 0, nucl: 0, turns: T0, ...L_PROBE });
  shot(t.torepos + 0.02, t.humide - 0.9 - t.torepos, PROBE_B, "sine.inOut");
  st(t.sondes - 0.08, 0.3, { litProbe: 0.55 }, "sine.out");
  const cProbe = name(co, { title: "Sonde", x: 96, y: 480, align: "start", tone: "system", anchor: A.probe });
  cProbe.show(tl, t.sondes - 0.26);
  cProbe.hide(tl, t.humide - 0.95);
  pop(tl, "#hud-clock", t.froid + 0.02, "100% 50%");

  /* ───────────── « Il en tire la température humide. » — its readout comes (main.js); the camera pulls back ───────────── */
  pop(tl, "#hud-count", t.humide + 0.04, "100% 50%");
  punch(t.humide, 0.05);
  st(t.humide - 0.9, 0.5, { litProbe: 0 }, "sine.inOut");
  const go = t.demarre - 0.1; // the cut to the cannon, a few frames before « Il démarre »
  shot(t.humide - 0.88, go - 0.02 - (t.humide - 0.88), PROBE_C, "sine.inOut");
  cut(go, null, RUN, { ...L_HEAD });

  /* ───────────── « Il démarre vers moins deux et demi. » — the water climbs, the fan spins up, the front runs out ───────────── */
  st(t.demarre - 0.05, t.seuil + 0.1 - (t.demarre - 0.05), { water: 1 }, "sine.in");
  st(t.demarre, spinUp, { fan: 1 }, "sine.in");
  st(t.demarre, spinUp, { turns: SPIN * spunAt }, "power2.in");
  st(spunAt, t.tozero - spunAt, { turns: SPIN * t.tozero }, "none");
  st(t.seuil - 0.1, 0.8, { spray: 1 }, "none");
  st(t.seuil - 0.2, 0.8, { nucl: 1 }, "sine.inOut");
  keyFigure(tl, { at: t.seuil - 0.15, hideAt: t.brouillard - 0.05, value: 2.5, decimals: 1, prefix: "−", unit: "degrés", kicker: "Démarrage · en humide", tone: "veille", count: 0 });

  /* ───────────── « Et là… le brouillard monte. » — uphill of the cannon, down the valley: the bank rises ───────────── */
  const turn = t.la - 0.1;
  shot(go + 0.02, t.tozero - (go + 0.02), FOGV, "sine.inOut", RUN.d); // from the cut on « Il démarre », one slow pull-back
  st(turn, t.tozero - turn, L_FOG, "sine.inOut");
  st(t.la, t.tozero - 0.05 - t.la, { fog: 0.45 }, "sine.inOut");
  punch(t.brouillard + 0.02, 0.05);
}

/** A readout of the header swells and settles (the voice names it): scale only, the text stays main.js's. */
function pop(tl, sel, at, origin) {
  tl.fromTo(sel, { scale: 1 }, { scale: 1.16, duration: 0.14, ease: "power2.out", transformOrigin: origin, immediateRender: false }, at);
  tl.to(sel, { scale: 1, duration: 0.36, ease: "power2.out" }, at + 0.14);
}

/** A part named on the scene: the callout, its title at the XL labels' size (kit/brand.css sizes only the chips). */
function name(co, opts) {
  const c = co.add(opts);
  const box = document.getElementById("callouts")?.lastElementChild;
  const title = box?.querySelector(".co__t");
  if (title) title.style.font = "700 62px/0.92 var(--display)";
  return c;
}
