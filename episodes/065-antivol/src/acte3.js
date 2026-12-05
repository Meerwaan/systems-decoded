// 03 · RÉPONSE — zero, reponse: from tozero (« Tu passes. ») to toverdict (« …sonne. »). The climax, IN CUTS: one shot
// per breath of the voice, each cut laid a few frames before its sentence, every pose complete and every state built
// on STAGED (nothing inherited from act 2b nor from the shot before).
//
// THE REPLAY. The header's clock has jumped back to T−2,0 and runs in slow motion to T+0,0 on « sonne » (`trigger`):
// the gate is SILENT until then (`alarm` 0 on every cut — which also keeps the alarm's lamp from washing the bag pink in
// the close-ups). The voice tells the exchange and the picture follows it, piece by piece, in the voice's order:
//   you pass (the hook's low frame again, at walking pace slowed down) → the LEFT borne calls (its loop lights) → ONE
//   salvo crosses the passage, the camera rides it to the bag → in the bag the lamelle starts to sing (the salvo swept
//   over the tag at its own scale) → the left borne goes quiet (its loop dies) → the lamelle alone, huge, still singing
//   (the climax: what the gate listens for is the after-ring) → its green echo leaves the bag for the RIGHT borne → the
//   right borne, close: « note », « rythme » → the whole store from the door, and the gate turns red IN the shot.
// The alarm is never heard under the voice (docs/recette-son.md, rule 6): at the picture the lantern lights on
// `trigger`, the sound goes in the breath after « sonne ».
import { setAct } from "@kit/overlay.js";
import { SET, POSE0, VIEW, STAGED, BAGX, TAGY, EMIT, RECV } from "./world.js";

/* ── the poses ── */
// the hook's low frame, held still while the bag walks away from it into the passage (slow motion)
const HOOK0 = { ...POSE0, drift: 0 };
const HOOK1 = { ...POSE0, tz: 84, drift: 0 };
// the left borne, close (its loop and the ring that leaves it) — and the same, once more, a step to the side for « se tait »
const EMIT0 = { ...VIEW.emitClose, ty: 86, d: 360 };
const EMIT1 = { ...VIEW.emitClose, ty: 86, d: 320 };
const QUIET0 = { ...VIEW.emitClose, d: 360, az: -50 };
const QUIET1 = { ...QUIET0, d: 330, az: -46 };
// the salvo reaches the bag: the camera rides it across the passage, to the bag at walk −8
const RIDE = { ...VIEW.emitClose, tx: -6, ty: 52, tz: -6, d: 330, az: -40, el: 2, dof: 0 };
const RIDE0 = { ...RIDE, d: 430, az: -33 }; // far enough that the salvo's rings cross a small part of the frame
const EMIT2 = { ...VIEW.emitClose, ty: 86, d: 300, az: -42 };
// the tag in the bag, from below through its floor (walk −8)
const TAG0 = { ...VIEW.tagBag };
const TAG1 = { ...VIEW.tagBag, d: VIEW.tagBag.d * 0.85, az: VIEW.tagBag.az - 6 };
// THE CLIMAX: the lamelle alone, huge
// (d 8 and the lamelle lit on top of singing: a green streak with no shape — d 11, unlit, it reads as a bar in its cavity)
const LAM0 = { ...VIEW.tagBag, d: 11.5, az: VIEW.tagBag.az + 5 };
const LAM1 = { ...LAM0, d: 10.5, az: VIEW.tagBag.az - 5 };
// the bag and the right borne in one frame (low, three-quarter): the echo leaves one for the other
const ECHO0 = { tx: 28, ty: 62, tz: -4, d: 300, az: -32, el: -6, fov: 36, shift: 0, side: 0, roll: 0, drift: 0.3, dof: 0 };
// the right borne, close: « Bonne note. Bon rythme. »
const RECV0 = { ...VIEW.recvClose, d: 340 };
const ECHO1 = { tx: 36, ty: 66, d: 300, az: -38, el: -4, fov: 35 }; // on the echo's way, toward the right borne
const RECV1 = { ...VIEW.recvClose, d: 320, az: -44 };
// the gate from outside, face on: you between the two bornes, the bag, the queue behind you — the gate turns red in the shot
// (VIEW.faceIn at d 1900 keeps the gate at ≈ 8 % of the width among the X-ray lines: too small for the climax)
const FACE0 = { tx: 0, ty: 90, tz: 0, d: 700, az: 165, el: 5, fov: 34, shift: 150, side: 0, roll: 0, drift: 0.3, dof: 0 };
const FACE1 = { ...FACE0, d: 640, az: 168 };

/* ── the light: what it stands around ── */
const L_HOOK = { fx: BAGX, fy: 48, fz: 30, fs: 180 };
// the borne that calls, lit (veille: the system alive) — at mood 1, fs 120 the bornes stayed dark 50.6–53
const L_EMIT = { fx: EMIT[0], fy: 100, fz: 0, fs: 200, mood: 0 };
const L_TAG = { fx: BAGX - 3.45, fy: TAGY, fz: -7.8, fs: 40 };
const L_GATE = { fx: (BAGX + RECV[0]) / 2, fy: 70, fz: 0, fs: 160 };
const L_RECV = { fx: RECV[0], fy: 80, fz: 0, fs: 120 };

/** A length of time between two instants, whatever the voice does to them. */
const span = (a, b) => Math.max(0.05, b - a);

export default function acte3({ D, world }) {
  const { tl, st, shot, cut, chip, punch } = D;
  const { portique, magasin } = world;
  const t = D.times({
    tozero: "tozero",
    toemit: "zero:La-0.12", appelle: "appelle", salveword: "salveword", toride: "zero:brève-0.1",
    totag: "zero:Dans-0.12", vibre: "vibre", sing: "zero$",
    toreponse: "toreponse", tait: "tait",
    tolam: "reponse:Mais-0.12", encore: "encore",
    toecho: "reponse:autre-0.12", entend: "entend", echoword: "echoword",
    torecv: "bonne-0.3", bonne: "bonne", rythme: "rythme",
    toface: "reponse:Et-0.12", trigger: "trigger",
    toverdict: "toverdict",
  });
  setAct(tl, 3, t.tozero);

  // the walk, slowed down: 60 cm before the gate line → standing between the bornes (−8), easing out; the salvo
  // crosses the passage while the bag is in it
  const W0 = 60;
  const WEND = t.totag - 0.15;
  const walkAt = (time) => {
    const u = Math.min(1, Math.max(0, (time - t.tozero) / (WEND - t.tozero)));
    return W0 + (-8 - W0) * (1 - (1 - u) * (1 - u));
  };

  /* ───────────── « Tu passes. » ───────────── */
  // the hook's frame again, the gate silent: same place, same bag — the story runs back to just before the ring
  cut(t.tozero, SET.STORE, HOOK0, { ...STAGED, walk: W0, peek: 0.65, emit: 0.45, vib: 0, ...L_HOOK });
  st(t.tozero, span(t.tozero, WEND), { walk: -8 }, "power1.out");
  shot(t.tozero, span(t.tozero, t.toemit), HOOK1, "none");

  /* ───────────── « La borne appelle. » ───────────── */
  // the left borne: its loop lights on « appelle », a ring leaves it
  cut(t.toemit, SET.STORE, EMIT0, { ...STAGED, walk: walkAt(t.toemit), peek: 0.65, emit: 0.45, vib: 0, ...L_EMIT });
  st(t.appelle - 0.15, 0.3, { emit: 1 }, "power2.out");
  D.path([[t.toemit, EMIT0], [t.salveword, EMIT1], [t.toride, EMIT2]], { from: "go", to: "go" });

  /* ───────────── « Une salve brève, sur sa note. » ───────────── */
  // ONE salvo leaves the loop; a cut on « brève » to the passage and the bag, which it crosses (the ride from the
  // borne to the bag in 1.7 s gave a parasite frame at 52.20 and a heurté at 52.8: retouche 04/12)
  st(t.salveword, 1.3, { salve: 1 }, "none"); // even pace: in sine.inOut its rings crossed the frame at 1.4× speed (heurté 52.7)
  cut(t.toride, SET.STORE, RIDE0, { ...STAGED, walk: walkAt(t.toride), peek: 0.65, emit: 1, vib: 0, ...L_GATE });
  D.path([[t.toride, RIDE0], [t.totag, RIDE]], { from: "go", to: "go" });
  chip("chip-salve", null, 96, 470, t.salveword + 0.1, t.totag - 0.3);

  /* ───────────── « Dans ton sac, la lamelle vibre. » ───────────── */
  // the tag under the box, from below: the call sweeps over it at its own scale, and the lamelle answers, louder and
  // louder, up to « vibre »
  cut(t.totag, SET.STORE, TAG0, { ...STAGED, walk: -8, peek: 1, emit: 1, vib: 0, ...L_TAG });
  st(t.totag + 0.08, 0.7, { sweep: 1 }, "sine.inOut");
  st(t.totag + 0.3, span(t.totag + 0.3, t.vibre), { vib: 1 }, "power2.in");
  shot(t.totag, span(t.totag, t.toreponse), TAG1, "sine.inOut");
  punch(t.vibre, 0.06, { hold: 0.18, down: 0.45 }); // let go before the cut (55.95)

  /* ───────────── « La borne se tait. » ───────────── */
  // the left borne again, from a step aside: its loop dies, clean, on « tait »
  cut(t.toreponse, SET.STORE, QUIET0, { ...STAGED, walk: -8, peek: 1, emit: 1, vib: 1, sweep: 1, ...L_EMIT });
  st(t.tait, 0.12, { emit: 0 }, "power2.out");
  shot(t.toreponse, span(t.toreponse, t.tolam), QUIET1, "sine.out");

  /* ───────────── « Mais la lamelle, elle, vibre encore. » ───────────── */
  // THE CLIMAX: the lamelle alone, huge, the rest ghosted — still singing after the call has stopped; it fades as it
  // rings out, down to « sonne »
  cut(t.tolam, SET.STORE, LAM0, { ...STAGED, walk: -8, peek: 1, vib: 1, core: 1, ...L_TAG });
  st(t.encore + 0.3, span(t.encore + 0.3, t.trigger), { vib: 0.4 }, "sine.in");
  shot(t.tolam, span(t.tolam, t.toecho), LAM1, "sine.inOut");
  punch(t.encore, 0.06, { hold: 0.12, down: 0.38 }); // let go before the cut (≈ 59.36)

  /* ───────────── « L'autre antenne entend cet écho. » ───────────── */
  // the bag and the right borne: the green echo leaves the tag for the right loop, which lights on « écho »
  cut(t.toecho, SET.STORE, ECHO0, { ...STAGED, walk: -8, peek: 0.65, vib: 0.8, listen: 0.5, ...L_GATE });
  st(t.entend - 0.2, 0.8, { echo: 1 }, "sine.inOut");
  st(t.echoword, 0.3, { listen: 1 }, "power2.out");
  chip("chip-echo", magasin.A.bag, 0, -400, t.entend - 0.1, t.torecv - 0.15);

  /* ───────────── « Bonne note. Bon rythme. » ───────────── */
  // the camera glides from the bag to the right borne along the echo's way, never still (59.4–61.2 sat still, then
  // turned in 0.7 s: retouche 04/12); two boxes ticked, one above the other
  D.path([[t.toecho, ECHO0], [t.entend + 0.4, ECHO1], [t.bonne + 0.45, RECV0], [t.toface, RECV1]], { from: "go", to: "go" });
  st(t.torecv, 0.7, { ...L_RECV }, "sine.inOut");
  chip("chip-note", portique.A.recv, -340, -210, t.bonne - 0.1, t.toface - 0.25);
  chip("chip-rythme", portique.A.recv, -390, -20, t.rythme - 0.1, t.toface - 0.25);

  /* ───────────── « Et le portique… sonne. » ───────────── */
  // the gate from outside: you between the bornes, the queue behind. On « sonne » the gate turns red IN the shot (no
  // cut on it), the lens hits, the heads turn
  cut(t.toface, SET.STORE, FACE0, { ...STAGED, walk: -8, peek: 0, vib: 0.5, listen: 1 });
  shot(t.toface, span(t.toface, t.toverdict), FACE1, "sine.inOut");
  st(t.trigger, 0.15, { alarm: 1 }, "power2.out");
  st(t.trigger + 0.08, 0.7, { crowd: 1 }, "power2.out");
  punch(t.trigger, 0.07, { hold: 0.15, down: 0.45 }); // let go before the cut to the till (64.81)
}
