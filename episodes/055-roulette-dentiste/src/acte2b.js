// 02 · AUTOPSIE (suite) — the principle and the rest (toprincipe 30.31 → tozero 43.99).
//
// « Pourquoi si vite ? » : the head assembled again, seen through (skin 0: the housing is glass), close and from above —
// the turbine in its blur between its two bearings, the header at 400 000. Cut, lower and wider: the wheel at rest,
// the head of the air coming down the neck. « L'air pousse… » it strikes the cups on « pousse », the wheel starts
// (`turn`), melts into its blur and goes on climbing (the header counts up) all through « presque rien ne la freine »:
// nothing brakes it. « roue » lights it (Turbine), « billes » lights its two bearings (Roulements à billes). « Plus de
// vingt fois… » : the camera pulls back under the #f1 panel, the turbine's bar grows from the Formula 1's to 26× on
// « vingt ». « Mais elle n'a presque pas de force » : down the axis, the enamel block rises under the tip and touches on
// « force » — the wheel nearly stalls (its cups come back, turning slowly; the header falls). Punch « force ».
// THE REST: cut to the profile, along the handle seen through — the water still in its conduit (veille, below), the air
// in its own (ink, above): the camera runs down both to the head, they never meet; each label rides its conduit.
// « Et là… » on the head. Cut to the cabinet: the dentist's shoe comes down on the pedal, presses on « appuie », the air
// leaves along the tube; punch « pédale ». Act 3 cuts from there to the mouth.
import { SET, VIEW, BENCHED, CABINED, BENCH_AT, LOOK } from "./world.js";

const [, BY] = BENCH_AT;
const P0 = { fov: 28, side: 0, roll: 0, drift: 0.3, dof: 0 };

/* ── the poses (bench: the bur's tip at BY; assembled, the turbine's centre at BY + 16, the housing BY + 9.5 → BY + 22.5) ── */
// « Pourquoi si vite ? » — the turbine in its blur through the glass housing, close, from above
const WHY = { ...P0, dof: LOOK.dof, tx: 0, ty: BY + 16, tz: 0, d: 70, az: -28, el: 22, shift: 40 };
const WHY_IN = { ...WHY, d: 63, az: -34 };
// lower and wider: the neck coming in from the right, the air in it, the wheel at rest
const RUN = { ...P0, tx: 9, ty: BY + 17, tz: 0, d: 96, az: -56, el: 6, shift: 120 };
// the orbit round the wheel while it spins up: « billes », then « presque rien ne la freine »
const ORB1 = { ...RUN, tx: 3, d: 72, az: -44, el: 14, shift: 130 };
const ORB2 = { ...ORB1, tx: 0, d: 64, az: -32, el: 18 };
// under the #f1 panel (436 → ≈ 690): the head low in the frame
const F1P = { ...ORB2, d: 125, az: -24, el: 10, shift: -80 };
const F1P2 = { ...F1P, az: -18 };
// down the axis: the wheel up top, the bur, the tip on the enamel block at the bottom
const BLK = { ...P0, tx: 0, ty: BY + 7, tz: 0, d: 125, az: -14, el: 6, shift: 100 };
const BLK_IN = { ...BLK, d: 117 };
// the rest: along the handle (mid-handle ≈ x 66, y BY + 29) down to the head
const PROF0 = { ...P0, tx: 54, ty: BY + 25, tz: 0, d: 150, az: -14, el: 6, shift: 40 };
const PROF1 = { ...P0, tx: 4, ty: BY + 18, tz: 0, d: 105, az: -28, el: 6, shift: 110 };
// the cabinet: the pedal, a slow orbit in (VIEW.pedal: the shoe in profile on the plate)
const PED0 = { ...VIEW.pedal, az: -38, d: 245 };
const PED1 = { ...VIEW.pedal, az: -30, d: 228 };

/* ── the light (what it stands around) ── */
const L_HEAD = { fx: 0, fy: BY + 16, fz: 0, fs: 18 };
const L_LOW = { fx: 0, fy: BY + 8, fz: 0, fs: 22 };
const L_PROF = { fx: 40, fy: BY + 22, fz: 0, fs: 48 };

/* ── the conduits seen through, for the labels that ride them (handpiece frame + BY: the neck at y 16 from x 5.5 to 30,
   then the handle rising at 20°; the air 1.9 above the axis, the water 1.9 below) ── */
const COS = Math.cos((20 * Math.PI) / 180);
const SIN = Math.sin((20 * Math.PI) / 180);
const onConduit = (out, x, dn) => {
  if (x <= 30) return out.set(x, BY + 16 + dn, 0);
  const a = (x - 30) / COS;
  return out.set(30 + a * COS - dn * SIN, BY + 16 + a * SIN + dn * COS, 0);
};
const camX = () => (typeof window !== "undefined" && window.SD?.stage?.cam ? window.SD.stage.cam.tx : 40);

export default function acte2b({ D, world }) {
  // index.html's `.bar` (the #f1 bars) inherits the kit's `.bar` (brand.css: absolute, 46 px wide, veille): undone here
  if (typeof document !== "undefined") for (const el of document.querySelectorAll("#f1 .bar")) Object.assign(el.style, { position: "static", width: "auto", bottom: "auto", background: "none" });
  const { tl, st, shot, cut, chip } = D;
  const A = world.hero.A;
  const C = world.cabinet.A;
  const t = D.times({
    toprincipe: "toprincipe", vite: "principe:vite$", lair: "principe:l'air", pousse: "principe:pousse",
    roue: "principe:roue", billes: "principe:billes", billesEnd: "principe:billes$", freine: "principe:freine$",
    plus: "principe:plus", vingt: "principe:vingt", mais: "principe:mais", force: "principe:force",
    repos: "repos", leau: "repos:l'eau", lair2: "repos:l'air", sien: "repos:sien$", et: "repos:et", la: "repos:là$",
    topedalc: "topedalc", dentiste: "repos:dentiste", appuie: "repos:appuie", pedale: "repos:pédale", tozero: "tozero",
  });
  const run = t.lair - 0.12; // the cut to the wheel at rest, in the breath after « vite »
  const toRest = t.repos - 0.12;

  // ONE follow per label for the act: « Air » rides the head of the air in the principle (water 0), its conduit in the
  // rest (water 1); « Eau » rides its conduit — the point under the camera's aim, so the label stays in the frame
  const airTag = {
    isObject3D: true,
    getWorldPosition(out) {
      if ((D.W.water ?? 0) < 0.5) return A.airHead.getWorldPosition(out);
      return onConduit(out, Math.min(110, Math.max(10, camX() - 3)), 1.9);
    },
  };
  const waterTag = { isObject3D: true, getWorldPosition: (out) => onConduit(out, Math.min(110, Math.max(10, camX() + 5)), -1.9) };

  /* ───────────── « Pourquoi si vite ? » — the turbine in its blur, through the glass housing ───────────── */
  cut(t.toprincipe, SET.BENCH, WHY, {
    ...BENCHED, ...L_HEAD,
    explode: 0, skin: 0, spin: 1, turn: 0, air: 1, water: 0, spray: 0, mist: 0, cool: 0, carry: 0, block: 0,
    litRotor: 1, litBur: 0, litNozzles: 0.35, litBearings: 0, mood: 0,
  });
  shot(t.toprincipe, run - t.toprincipe, WHY_IN, "sine.inOut");

  /* ───────────── « L'air pousse une roue légère, sur billes : » — from rest: struck, it starts, it melts into its blur ───────────── */
  cut(run, SET.BENCH, RUN, { ...BENCHED, ...L_HEAD, fs: 22, explode: 0, skin: 0, spin: 0, turn: 0, air: 0.9, water: 0, litRotor: 0, litBearings: 0, litBur: 0 });
  st(run, t.pousse - run, { air: 1 }, "none"); // the head of the air reaches the cups on « pousse »
  st(t.pousse, 1.0, { turn: 2.6 }, "power2.in");
  st(t.pousse + 0.5, 0.4, { spin: 0.16 }, "power1.in"); // the blur takes over while the wheel still accelerates
  st(t.pousse + 0.9, t.freine - t.pousse - 0.9, { spin: 1 }, "power2.out"); // and it climbs on: nothing brakes it
  st(t.roue, 0.25, { litRotor: 1 }, "sine.out");
  st(t.billes, 0.25, { litBearings: 1 }, "sine.out");
  shot(run, t.billesEnd - run, ORB1, "sine.inOut");
  D.follow("chip-air-b", airTag, 40, -80); // above its conduit
  D.show("#chip-air-b", t.lair, 0.2);
  D.hide("#chip-air-b", t.roue - 0.1, 0.12);
  chip("chip-turbine-b", A.cups, 40, -120, t.roue, t.plus - 0.5);
  chip("chip-billes-b", A.bearingTop, -420, -90, t.billes, t.plus - 0.5);

  /* ───────────── « presque rien ne la freine. » — the orbit goes on, the counter climbs ───────────── */
  shot(t.billesEnd, t.plus - 1.06 - t.billesEnd, ORB2, "sine.inOut");

  /* ───────────── « Plus de vingt fois le régime d'une Formule un. » — #f1, the head low under it ───────────── */
  shot(t.plus - 1.06, 0.9, F1P, "sine.inOut", ORB2.d); // settled under the panel before it comes in (35.00)
  shot(t.plus - 0.16, t.mais - 0.1 - (t.plus - 0.16), F1P2, "sine.inOut");
  D.panel("#f1", t.plus - 0.16, t.mais - 0.16);
  tl.fromTo("#bar-turbine i", { scaleX: 0.0375 }, { scaleX: 1, duration: 1.1, ease: "power2.out" }, t.vingt);

  /* ───────────── « Mais elle n'a presque pas de force. » — the enamel block under the tip: the wheel nearly stalls ───────────── */
  shot(t.mais - 0.1, t.force - t.mais + 0.1, BLK, "sine.inOut");
  shot(t.force, toRest - t.force, BLK_IN, "sine.out");
  st(t.mais - 0.1, t.force - t.mais + 0.1, L_LOW, "sine.inOut");
  st(t.mais - 0.06, t.force - t.mais + 0.06, { block: 1 }, "sine.inOut"); // it touches on « force »
  st(t.mais, 0.3, { litBur: 1, litBearings: 0 }, "sine.inOut");
  st(t.force, 0.2, { spin: 0.04 }, "power2.out");
  st(t.force + 0.06, toRest - t.force - 0.06, { turn: 2.95 }, "power2.out"); // its cups come back, turning slowly
  chip("chip-email-b", A.block, 90, -70, t.mais + 0.55, toRest - 0.14); // up-right of the block: clear of the captions
  D.punch(t.force, 0.06, { hold: 0.08, down: 0.24 }); // let go before the cut

  /* ───────────── « L'eau attend dans son tuyau, l'air dans le sien. » — the profile, along both conduits to the head ───────────── */
  cut(toRest, SET.BENCH, PROF0, {
    ...BENCHED, ...L_PROF,
    explode: 0, skin: 0, spin: 0, turn: 0, air: 0, water: 1, spray: 0, mist: 0, cool: 0, carry: 0, block: 0,
    litRotor: 0, litBur: 0, litNozzles: 0.35, litBearings: 0, mood: 0,
  });
  shot(toRest, t.topedalc - toRest, PROF1, "sine.inOut");
  st(toRest, t.topedalc - toRest, { ...L_HEAD, fs: 30 }, "sine.inOut");
  st(t.et, 0.3, { litNozzles: 0.8 }, "sine.inOut"); // « Et là… » : the head, its nozzles
  D.follow("chip-eau-b", waterTag, -20, 60); // below its conduit
  D.show("#chip-eau-b", t.leau, 0.2);
  D.hide("#chip-eau-b", t.et - 0.12, 0.12);
  D.show("#chip-air-b", t.lair2, 0.2);
  D.hide("#chip-air-b", t.et - 0.12, 0.12);

  /* ───────────── « …ton dentiste appuie sur la pédale. » — the shoe comes down, presses, the air leaves ───────────── */
  cut(t.topedalc, SET.CABINET, PED0, { ...CABINED, room: 1, press: 0, foot: 0.35, air: 0, calm: 0.3, mood: 0 });
  shot(t.topedalc, t.tozero - t.topedalc, PED1, "sine.inOut");
  st(t.dentiste, t.appuie - t.dentiste, { foot: 1 }, "sine.inOut");
  st(t.appuie, 0.36, { press: 1 }, "power2.out");
  st(t.appuie + 0.25, t.tozero - t.appuie - 0.25, { air: 0.08 }, "sine.in"); // its head stays low: up the column it would climb under the header
  chip("chip-dentiste-b", C.foot, -330, -140, t.dentiste, t.pedale - 0.16);
  chip("chip-pedale-b", C.pedal, -330, -150, t.pedale, t.tozero - 0.14);
  D.punch(t.pedale, 0.06, { hold: 0.1, down: 0.3 }); // let go before act 3's cut
}
