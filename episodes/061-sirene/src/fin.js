// DOSSIER 061 — the chute, what the film owes, the like, the next file, the loop (toverdict → the end).
//   chute        the hook's own frame (hookWide), the siren sounding under the plume — calm now (mood 0: you are
//                sheltered). « Son bruit » is struck on « pas », the fronts die on « bruit »: the siren falls silent,
//                and « Son silence » lands on « silence » (the account name lights on « pas »).
//   comment      a cut to the head in profile, silent: the frise (three cycles, the two silences lit veille, the cursor
//                running to the last silence « pour de bon »), then the end tone lit; the frise leaves, the giant 30
//                comes with the steady fronts (steady 1). One slow orbit carries on under the duel.
//   like         the street to the school at dawn, its windows veille: the parent runs, slows, stops.
//   abo          the camera rises over the same street, the school lit at its end: the next file over it — no siren.
//   boucle       a cut back to the hook pulled back (hookWide), every number at FIRST but the siren's (it starts again:
//                spin, fronts) and the pigeons (perched, they take off): D.loop glides them and the camera to POSE0.
import { retitle, likeCall, nextFile, duelCall, keyFigure } from "@kit/blocks.js";
import { SET, VIEW, STAGED, FIRST, HOME } from "./world.js";

const [HX, HY, HZ] = HOME;
const P = { fov: 28, side: 0, roll: 0, drift: 0.3, dof: 0 };

/* chute — the hook's frame, closing a little and turning (the title holds the top slot, the head under it) */
const CHUTE = VIEW.hookWide;
const CHUTE_END = { ...VIEW.hookWide, d: 440, az: -40, el: -13 };
/* comment — the head in profile (sirene journal: « steady de profil »), pushed down under the frise / the 30 / the duel */
const PROFILE = { ...P, tx: HX, ty: HY + 50, tz: HZ, d: 600, az: -96, el: 4, fov: 36, shift: -110 };
/* like — low in the street, from behind the parent's start: the parent runs on your pavement (right), the school at
   the end (ville.js: PARENT runs x −600 → 2600 at z 1560, the school stands at x 6200) */
// retouche 01/12: at d 4200 the parent was a speck — now the camera runs beside him, d 1600, and lands behind him
// at his stop with the school's windows at the end (the parent ≈ a third of the subject band)
const STREET_LOW = { ...P, tx: 500, ty: 120, tz: 1560, d: 1700, az: -108, el: 6, fov: 34, shift: 0, side: -120 };
const STREET_RUN = { tx: 2500, d: 1600, az: -100 }; // reached as he slows (power2.out, like his run)
const STREET_LOW_END = { ...STREET_LOW, tx: 2600, d: 1500, az: -96 };
/* abo — the camera rises over the same street: the parent stopped, the school lit at its end, under the next file */
const STREET_HIGH = { ...P, tx: 2500, ty: 300, tz: 1250, fov: 34, side: 0, d: 4600, az: -86, el: 14, shift: -240 };
const STREET_HIGH_END = { ...STREET_HIGH, d: 4950, az: -90, el: 16 }; // el 19 put the school's windows under the next file

// sheltered: you are in (home 1), the light is veille; the siren sounds its rise-and-fall
const CALM = { ...STAGED, home: 1, you: 1, mood: 0 };

export default function fin({ D }) {
  const { tl, st, shot, cut, path } = D;
  const t = D.times({
    toverdict: "toverdict", chute: "chute", pas: "verdict", bruit: "bruit", silence: "silence",
    tocta: "tocta", bon: "bon", quoi: "quoi2", abri: "abri2", k30: "k30", continu: "continu",
    commentaire: "commentaire", entends: "entends", rien: "rien",
    like: "like", ecole: "ecole", abo: "abo", prochain: "prochain", telephone: "telephone", aboEnd: "abo$",
    toloop: "toloop", rewind: "rewind",
  });

  /* ── CHUTE: « Voilà son secret : la vraie ne se reconnaît pas à son bruit. Mais à ce qui suit son silence. » ── */
  cut(t.toverdict, SET.TOWN, CHUTE, { ...CALM });
  shot(t.toverdict, t.tocta - t.toverdict, CHUTE_END, "sine.inOut", CHUTE.d);
  retitle(tl, { showAt: t.chute + 0.1, strikeAt: t.pas, swapAt: t.silence - 0.05, hideAt: t.tocta - 0.42 });
  D.verdict(t.pas);
  D.punch(t.pas, 0.06);
  // on « bruit » the fronts die and the rotor winds down: the siren falls silent under the title
  st(t.bruit, 0.7, { waves: 0 }, "power2.out");
  st(t.bruit, 1.6, { spin: 0.35, range: 0.35 }, "sine.out");

  /* ── COMMENT 1: « Et quand elle se tait pour de bon… tu fais quoi ? Tu restes à l'abri, la fin, c'est 30 secondes d'un son continu. » ── */
  cut(t.tocta, SET.TOWN, PROFILE, { ...CALM, waves: 0, spin: 0.35, range: 0.35, steady: 1 });
  // one slow orbit around the head, from the profile toward three-quarter, under the frise, the 30 and the duel
  path([
    [t.tocta, PROFILE],
    [t.commentaire, { d: 575, az: -80, el: 8 }],
    [t.like, { d: 550, az: -66, el: 11 }],
  ]);
  // the frise: the three cycles, the two silences lit veille, the cursor running through to the last silence
  const friseIn = t.tocta + 0.12;
  const friseOut = t.k30 - 0.82; // gone 0.25 s later, before the 30 starts to come
  tl.fromTo("#frise", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: "power3.out", immediateRender: false }, friseIn);
  tl.fromTo(["#frise-c1", "#frise-c2", "#frise-c3"], { opacity: 1 }, { opacity: 1, duration: 0.01, immediateRender: false }, friseIn);
  tl.fromTo(["#frise-g1", "#frise-g2"], { opacity: 0 }, { opacity: 0.85, duration: 0.3, ease: "power2.out", immediateRender: false }, friseIn + 0.35);
  tl.fromTo("#frise-end", { opacity: 0 }, { opacity: 0, duration: 0.01, immediateRender: false }, friseIn);
  tl.fromTo("#frise-now", { attr: { x1: 0, x2: 0 } }, { attr: { x1: 690, x2: 690 }, duration: t.bon - friseIn, ease: "sine.inOut", immediateRender: false }, friseIn);
  // « la fin »: the end tone lights, the cursor jumps onto it
  const endAt = t.abri + 0.2;
  tl.fromTo("#frise-end", { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "power2.out", immediateRender: false }, endAt);
  tl.to("#frise-now", { attr: { x1: 800, x2: 800 }, duration: 0.25, ease: "power2.out" }, endAt);
  tl.to("#frise", { opacity: 0, y: -24, duration: 0.25, ease: "power2.in" }, friseOut);
  // the 30: the siren sounds again, one continuous tone — regular fronts, the rotor a blur
  keyFigure(tl, { at: t.k30 - 0.15, hideAt: t.commentaire - 0.2, value: 30, count: 0.3, unit: "secondes", kicker: "La fin d'alerte", tone: "veille" });
  st(t.k30 - 0.5, 1.0, { spin: 1 }, "sine.inOut");
  st(t.k30 - 0.2, 0.6, { waves: 1, range: 0.6 }, "power2.out");
  D.punch(t.k30, 0.05);

  /* ── COMMENT 2: « En commentaire : demain, chez toi, tu l'entends… ou rien ? » — the orbit goes on ── */
  duelCall(tl, { from: t.commentaire - 0.1, aAt: t.entends, bAt: t.rien, to: t.like - 0.4, toneA: "veille", toneB: "signal" });

  /* ── LIKE: « Like : pour le parent qui, ce jour-là, foncerait à l'école. » ── */
  cut(t.like, SET.TOWN, STREET_LOW, { ...CALM, school: 1, parent: 0 });
  const runEnd = t.ecole + 0.25;
  shot(t.like, runEnd - 1.0 - t.like, STREET_RUN, "power2.out", STREET_LOW.d);
  shot(runEnd - 1.0, t.abo - runEnd + 1.0, STREET_LOW_END, "sine.inOut", STREET_RUN.d);
  // `parent` is a word GSAP keeps for itself (the timeline a tween goes in): st / cut never move it — the parent
  // stayed hidden. It is read off the clock instead: 0 → 0.9 (sine.out) from like + 0.05 to ecole + 0.25, held to toloop.
  const runFrom = t.like + 0.05;
  Object.defineProperty(D.S, "parent", {
    enumerable: true,
    configurable: true,
    get() {
      const now = D.tw.time();
      if (now < runFrom || now >= t.toloop) return 0;
      const f = Math.min(1, (now - runFrom) / (runEnd - runFrom));
      return 0.9 * Math.sin((f * Math.PI) / 2);
    },
    set() {},
  });
  likeCall(tl, { from: t.like, to: t.abo - 0.42, count: 5, label: (n) => `${n} parent${n > 1 ? "s" : ""}` });

  /* ── ABO: « Abonne-toi : prochain dossier, l'appel au cent douze. Ton téléphone cherche ta position… et l'envoie seul aux secours. » ── */
  cut(t.abo, SET.TOWN, STREET_HIGH, { ...CALM, school: 1, parent: 0.9 });
  shot(t.abo, t.toloop - t.abo, STREET_HIGH_END, "sine.inOut", STREET_HIGH.d);
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.telephone, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });

  /* ── BOUCLE: « Et pendant qu'il cherche… » — back to the hook: the siren starts again, the pigeons take off ── */
  cut(t.toloop, SET.TOWN, VIEW.hookWide, { ...STAGED, ...FIRST, set: SET.TOWN, spin: 0.45, waves: 0.25, range: 0.2, pigeons: 0.02 });
  D.loop({ at: t.toloop, rewindAt: t.toloop, fromD: VIEW.hookWide.d });
}
