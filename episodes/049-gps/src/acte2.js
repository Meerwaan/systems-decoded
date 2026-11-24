// 02 · AUTOPSIE — from « Alors… on l'ouvre » to the cut of act 3 (tobench → tozero).
//
// Act 1 leaves the phone in its holder, three quarters. The cut lands on the SAME phone, whole on its pool of light
// on the bench, the thread of light climbing to THE satellite above. Nothing moves until « on »: the phone comes
// apart in a row across the camera, which pulls back to the whole row. « une puce et son antenne »: the camera
// closes on the board, the chip and its antenna light up, each named. « Elle écoute à vingt mille kilomètres »: the
// camera climbs the thread to the satellite, whole on « satellite » (the phone closes up behind, out of frame).
// « Son oscillateur… »: the satellite opens, the oscillator glows; « au cœur »: everything fades but its atomic
// clock, alone on its light, beating. PRINCIPE, on the parts themselves: the satellite closes, the camera pulls back
// to the whole thread; on « dit l'heure » the clock flashes and a ring leaves its antennas; the ruler comes up
// along the thread (a mark per « 300 mètres ») and the ring travels down it — linear: the speed of light — lighting
// each mark, the camera following it down; it reaches the phone on « trajet » and the marks melt into one stroke on
// « distance ». REPOS: a cut to the sky, high over the car: THE satellite, then four (« quatre »), then the rest
// (« ou plus »); the four spheres come one by one on « trace ». « Mais… » : a cut into the car, the phone gone
// glass: its quartz beats green, trembles, and turns signal on « fausse ». Act 3 cuts to the road at `tozero`.
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, BENCHED, STAGED } from "./world.js";

/* ── on the bench ── */
// the phone whole on its pool, the satellite above (the cut of « Alors… »): VIEW.bench
const BENCH = { ...VIEW.bench, tx: 0, ty: 12, tz: 0, d: 66, az: -34, el: 9, shift: 150 };
const ROW = VIEW.exploded; // the whole row (d 100)
const CHIP = { ...VIEW.chip, shift: 220 }; // the chip and its antenna (d 24)
const SAT = VIEW.satBench; // the satellite, whole then exploded (d 230)
const HEART = { ...VIEW.heart, d: 84, az: -48, shift: 0, dof: 0 }; // the atomic clock alone, wide enough to read as a clock (retouche: d 60 dof 8 was blown out)
// the whole thread, the satellite at the top, the phone at the bottom; then the camera follows the ring down it
const THREAD = VIEW.thread;
const THREAD_HI = { ...THREAD, ty: 68, tz: -12, d: 125, az: -64, el: 8, shift: -110 }; // shift −140: the satellite in the subject zone, clear of the header // the satellite, the ring leaving it
const THREAD_LO = { ...THREAD, ty: 18, tz: -2, d: 150, az: -74, el: 6, shift: 60 }; // …down with it (both linear: the ring holds its place)
const THREAD_END = { ...THREAD, ty: 30, tz: -4, d: 190, az: -80, el: 6, shift: 150 };

/* ── in the sky, and in the car ── */
const HIGH = { ...VIEW.high, tx: 0, ty: 1500, tz: 0, d: 10500, az: -36, el: 20, fov: 45, shift: -150 }; // the satellites clear of the header
const HIGH_TURN = { ...HIGH, d: 10000, az: -44, el: 23 };
const HIGH_SPHERES = { ...HIGH, ty: 0, tz: -500, d: 9000, az: -30, el: 50, fov: 40, shift: 100 }; // the car, the circles round it
const QUARTZ = VIEW.quartzCar;
const QUARTZ_IN = { ...QUARTZ, d: 15, az: 40, el: 12 }; // retouche: tighter, the beige battery pad pushed out on the right

export default function acte2({ D, world, co }) {
  const { tl, st, shot, cut, chip, punch } = D;
  const PA = world.phone.A;
  const SA = world.sky.A;
  const t = D.times({
    tobench: "tobench", ouvre: "ouvre", explode: "explode", ouvreEnd: "ouvre$",
    dans: "eclate:Dans", puce: "puce", antenne: "antenne", elle: "eclate:Elle", ecoute: "ecoute", unsat: "unsat",
    oscillateur: "oscillateur", coeur: "coeur", atomique: "atomique", eclateEnd: "eclate$",
    pourquoi: "pourquoi", dit: "dit", signal: "principe:Son", lumiere: "lumiere", metres: "metres",
    trajet: "trajet", donne: "donne", distance: "distance",
    audessus: "audessus", quatre: "quatre", plus: "repos:plus", trace: "trace", mais: "repos:Mais", quartz: "quartz",
    fausse: "fausse", tozero: "tozero",
  });
  setAct(tl, 2, t.ouvre);

  /* ───────────── « Alors… » — the same phone, whole on its light; the thread up to the satellite ───────────── */
  // eta and err are the story's: BENCHED keeps them (the header goes on reading the story, frozen on the bench)
  cut(t.tobench, SET.BENCH, BENCH, { ...BENCHED, beatSat: 0, beatGnd: 0, qBeat: 0 });
  // the satellite's clock beats all along the act, about once a second (a counter: linear)
  st(t.tobench, t.tozero - t.tobench, { beatSat: Math.round(t.tozero - t.tobench) }, "none");

  /* ───────────── « …on l'ouvre. » — the phone comes apart ON « on », the camera pulls back to the whole row ───────────── */
  st(t.explode, 1.3, { explode: 1 }, "power2.out");
  shot(t.explode, t.dans - t.explode + 0.2, ROW, "sine.inOut", BENCH.d);

  /* ───────────── « Dans ton téléphone, une puce et son antenne. » — the board, the chip and its antenna, named ───────────── */
  // a clean cut in the axis a few frames before « puce » (a 0.8 s push from d 100 to 24 read as a jolt), then a slow push
  const toChip = t.puce - 0.15;
  cut(toChip, null, { ...CHIP, d: 27.5 }, {});
  shot(toChip, t.elle + 0.1 - toChip, CHIP, "sine.out");
  st(t.puce - 0.05, 0.3, { litChip: 1 }, "sine.out");
  const cChip = co.add({ title: "Puce de réception", x: 120, y: 520, align: "start", tone: "system", anchor: PA.chip });
  cChip.show(tl, t.puce - 0.1);
  const cAnt = co.add({ title: "Antenne", x: 120, y: 640, align: "start", tone: "system", anchor: PA.antenna });
  cAnt.show(tl, t.antenne - 0.1);
  cChip.hide(tl, t.elle - 0.15);
  cAnt.hide(tl, t.elle - 0.15);

  /* ───────────── « Elle écoute à vingt mille kilomètres : un satellite. » — up the thread to the satellite ───────────── */
  const climb = t.elle + 0.1;
  shot(climb, t.unsat + 0.1 - climb, SAT, "sine.inOut", CHIP.d);
  st(climb, 0.4, { litChip: 0 }, "sine.inOut");
  st(climb + 0.4, 1.4, { explode: 0 }, "sine.inOut"); // the phone closes up behind, out of frame: the ring will land in it whole

  /* ───────────── « Son oscillateur… et au cœur, une horloge atomique. » ───────────── */
  st(t.oscillateur - 0.05, 0.9, { satExplode: 1 }, "power2.out");
  st(t.oscillateur + 0.05, 0.3, { litOsc: 1 }, "sine.out");
  const cOsc = co.add({ title: "Oscillateur", x: 120, y: 540, align: "start", tone: "system", anchor: SA.osc });
  cOsc.show(tl, t.oscillateur);
  cOsc.hide(tl, t.coeur - 0.3);
  shot(t.coeur - 0.45, 1.4, HEART, "sine.inOut", SAT.d);
  st(t.coeur - 0.2, 0.3, { litOsc: 0 }, "sine.inOut");
  st(t.coeur, 0.7, { core: 1, litClock: 0.25 }, "sine.inOut");
  const cClock = co.add({ title: "Horloge atomique", x: 880, y: 480, align: "end", tone: "system", anchor: SA.clock });
  cClock.show(tl, t.coeur + 0.45);
  cClock.hide(tl, t.pourquoi - 0.35);
  punch(t.atomique, 0.06);

  /* ───────────── « Pourquoi ça marche ? Chaque satellite dit l'heure. » — on the part itself ───────────── */
  // the clock leaves its light, the satellite closes, the camera pulls back to the whole thread
  const back = t.eclateEnd; // retouche: a longer, gentler pull-back (it jolted at 30.8)
  st(back, 1.4, { core: 0, satExplode: 0 }, "sine.inOut");
  shot(back - 0.2, t.dit - 0.1 - (back - 0.2), THREAD_HI, "sine.inOut", HEART.d);
  // « dit l'heure »: the clock flashes, and a ring leaves its antennas
  st(t.dit - 0.1, 0.15, { litClock: 1.6 }, "power2.out");
  st(t.dit + 0.1, 0.6, { litClock: 0.4 }, "sine.inOut");
  const leave = t.dit + 0.12;

  /* ───────────── « Son signal file à la vitesse de la lumière : trois cents mètres par millionième de seconde. » ───────────── */
  // the ruler comes up along the thread, a mark per 300 m; the ring travels down it at one speed (light), lighting each
  st(t.signal - 0.1, 0.8, { ruler: 1 }, "sine.inOut");
  st(leave, t.trajet - leave, { travel: 1 }, "none");
  shot(leave, t.trajet - leave, THREAD_LO, "sine.inOut"); // the camera goes down with the ring (eased: the ring drifts ≈ 100 px, the satellite leaves the frame instead of sitting under the header)
  chip("chip-300", null, 96, 470, t.metres - 0.1, t.trajet - 0.2);

  /* ───────────── « Le temps du trajet… donne la distance. » ───────────── */
  chip("chip-trajet", null, 96, 470, t.trajet + 0.05, t.audessus - 0.4);
  shot(t.trajet, t.audessus - 0.12 - t.trajet, THREAD_END, "sine.inOut");
  st(t.distance - 0.05, 0.45, { distance: 1 }, "sine.inOut");
  st(t.distance - 0.05, 0.6, { litClock: 0 }, "sine.inOut");
  punch(t.distance, 0.06);

  /* ───────────── « Au-dessus de toi, presque toujours quatre satellites, ou plus. » — a cut to the sky ───────────── */
  const toSky = t.audessus - 0.12;
  cut(toSky, SET.ROAD, HIGH, { ...STAGED, err: 1, sats: 1, rings: 0, spheres: 0 });
  shot(toSky, t.trace - 0.3 - toSky, HIGH_TURN, "sine.inOut");
  st(t.quatre - 0.1, 0.6, { sats: 4 }, "sine.inOut");
  st(t.plus - 0.05, 0.8, { others: 1 }, "sine.inOut");

  /* ───────────── « Chaque distance trace une sphère. » — four spheres, one by one ───────────── */
  // err stays 1: from this high the shrink does not read; act 3 needs it at 1
  st(t.trace - 0.25, t.mais - 0.45 - (t.trace - 0.25), { spheres: 4 }, "none");
  shot(t.trace - 0.3, t.mais - 0.12 - (t.trace - 0.3), HIGH_SPHERES, "sine.inOut");

  /* ───────────── « Mais ton téléphone n'a qu'une horloge à quartz… et elle est fausse. » — into the car ───────────── */
  const toCar = t.mais - 0.12;
  cut(toCar, SET.ROAD, { ...QUARTZ, d: 18.5, az: 34 }, { ...STAGED, err: 1, peek: 1, qBeat: 0, quartz: 0, tremble: 0 });
  shot(toCar, t.tozero - toCar, QUARTZ_IN, "sine.inOut");
  st(toCar, t.tozero - toCar, { qBeat: Math.round(t.tozero - toCar) }, "none");
  st(t.quartz - 0.05, 0.3, { litQuartz: 1 }, "sine.out");
  const cQ = co.add({ title: "Quartz", x: 120, y: 540, align: "start", anchor: PA.quartz });
  cQ.show(tl, t.quartz - 0.1);
  cQ.hide(tl, t.tozero - 0.3);
  st(t.quartz + 0.45, t.fausse - t.quartz - 0.45, { tremble: 0.6 }, "sine.in");
  st(t.fausse - 0.04, 0.2, { quartz: 1, tremble: 1 }, "power2.out");
  punch(t.fausse, 0.06, { hold: 0.14, down: 0.36 }); // relaxed before the cut of act 3
}
