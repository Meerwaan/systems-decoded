// 03 · RÉPONSE — zero, reponse (`tozero` 36.66 → `toverdict` 46.99 s). docs/081-actes.md › acte3.js, docs/journal/081-acte3.md
//   the line, both cars at once → you (signal), him (nothing) → the computer keeps one track → the burst nobody sees
//   → THE CLIMAX: one second seen twice, your eye | the camera, the border runs through your car → the plate → Rennes' screen
import { setAct } from "@kit/overlay.js";
import { VIEW, SET, STAGED, BENCHED } from "./world.js";

export default function acte3({ D }) {
  const { tl, st, cut, path, chip, punch, jolt } = D;
  // the voice sounds a little before some of its marks (docs/081-actes.md): « Zéro » −0.13 · « rien » −0.21 · « La caméra » −0.06
  const t = D.times({
    tozero: "tozero", zero: "zero", toi: "zero:toi", vite: "zero:vite", lui: "zero:lui", rien: "zero:rien", garde: "reponse", trace: "reponse:trace",
    trigger: "trigger", oeil: "reponse:œil", ton: "reponse:ton", camera: "reponse:caméra", si: "reponse:si", rennes: "reponse:rennes", verifie: "reponse:vérifie", toverdict: "toverdict",
  });
  setAct(tl, 3, t.zero);
  const cross = t.zero - 0.13;
  const c1 = t.garde - 0.15, c2 = t.trigger - 0.28, c3 = t.oeil - 0.24, c4 = t.rennes - 0.22, cH = t.lui - 0.1;

  const LINE0 = { ...VIEW.line, tx: -98, ty: 40, tz: 0, d: 980, az: -139, el: 12, fov: 46, shift: -40 };
  // « Zéro. Vous passez ensemble. » — both front axles meet the line on the same frame
  cut(t.tozero, SET.ROAD, LINE0, { ...STAGED, you: 0.6, him: 0.6, traceYou: 1, traceHim: 1, line: 1, lock: 1 });
  st(t.tozero, cross - t.tozero, { you: 0, him: 0 }, "none");
  st(cross, t.toi - 0.1 - cross, { you: -2.6, him: -2.6 }, "power1.out");
  st(t.toi - 0.1, cH - t.toi + 0.09, { you: -3.2, him: -3.2 }, "none");
  jolt(cross, 0.4, 0.4);
  // « Toi : trop vite. Lui : rien. » — you, big, to the end of « vite »; then, in the breath, him, framed the same
  path([
    [t.tozero, LINE0],
    [t.toi - 0.2, { ...LINE0, tx: -122, ty: 60, tz: -130, d: 880, az: -149, el: 7.5 }],
    [t.vite + 0.05, { ...VIEW.line, tx: -165, ty: 80, tz: -250, d: 720, az: -157, el: 3 }],
    [cH, { ...VIEW.line, tx: -165, ty: 80, tz: -255, d: 680, az: -160, el: 3 }],
  ]);
  const HIM = { ...VIEW.line, tx: 175, ty: 80, tz: -260, d: 770, az: -167, el: 4 };
  cut(cH, SET.ROAD, HIM, { ...STAGED, you: -3.2, him: -3.2, traceYou: 1, traceHim: 1, line: 1, lock: 1, guilt: 1, frameHim: 1 });
  st(cH, c1 - cH - 0.02, { you: -3.6, him: -3.6 }, "none");
  path([
    [cH, HIM],
    [c1, { ...VIEW.line, tx: 175, ty: 80, tz: -280, d: 690, az: -176, el: 5 }],
  ]);
  st(t.toi - 0.12, 0.08, { guilt: 1 }, "none");
  st(t.toi - 0.05, 0.12, { frameYou: 1 }, "none");
  punch(t.vite, 0.05, { hold: 0.08, down: 0.18 });
  chip("chip-trop", null, 110, 520, t.toi + 0.02, cH - 0.13);
  chip("chip-lui2", null, 110, 520, cH + 0.03, c1 - 0.14);
  st(t.rien - 0.21, 0.3, { traceHim: 0, frameHim: 0 }, "power2.out");

  // « Il garde ta trace. »
  cut(c1, SET.ROAD, VIEW.brain, { ...BENCHED, explode: 1, hiCpu: 1, feed: 1, guilt: 1, you: 60, him: 57 });
  path([[c1, { ...VIEW.brain, d: VIEW.brain.d * 1.12, az: VIEW.brain.az - 6 }], [c2, { ...VIEW.brain, d: VIEW.brain.d * 0.82, az: VIEW.brain.az + 5 }]]);
  st(c1, c2 - c1, { you: 40, him: 38 }, "none");
  st(t.trace - 0.25, 0.6, { keep: 1 }, "power2.inOut");

  // « Flash infrarouge : » — false colour: the pane fires, the sheet of light goes down to your car
  cut(c2, SET.ROAD, VIEW.window, { ...STAGED, you: 0.3, him: 0, fx: 545, fy: 372, fz: -2370, fs: 90 });
  path([[c2, VIEW.window], [t.trigger, { ...VIEW.window, d: VIEW.window.d * 0.9, az: VIEW.window.az - 5 }], [c3, { ...VIEW.window, az: VIEW.window.az - 24, ty: VIEW.window.ty + 22, d: VIEW.window.d * 1.6 }]]);
  st(c2, c3 - c2 - 0.02, { you: 0, him: -0.3 }, "none");
  st(t.trigger, 0.08, { burst: 1, ir: 1 }, "none");
  chip("chip-infra", null, 96, 440, t.trigger + 0.02, c3 - 0.14);

  // THE CLIMAX. « ton œil ne voit rien. La caméra, si. » — the same second, twice
  const FACE = { ...VIEW.plate, tx: -172, ty: 68, az: 176, el: -3, d: 540, shift: 30 };
  cut(c3, SET.ROAD, FACE, { ...STAGED, follow: 1, you: 0, him: -0.6, split: 0.5, dark: 0.72 });
  path([[c3, FACE], [t.camera - 0.15, { ...FACE, d: 480, az: 181 }], [t.si, { ...FACE, tx: -180, ty: 46, d: 320, az: 184, el: -1 }], [c4, { ...FACE, tx: -184, ty: 40, d: 270, az: 187, el: 1 }]]);
  chip("chip-oeil", null, 96, 450, c3 + 0.02, t.camera - 0.27);
  chip("chip-vue", null, 600, 450, c3 + 0.02, c4 - 0.14);
  st(t.camera - 0.15, 0.62, { split: 1 }, "power3.inOut");
  st(c4 - 0.26, 0.24, { split: 2 }, "sine.inOut");

  // « À Rennes, un agent vérifie. »
  const SHOT = { ...VIEW.desk, tx: 0, ty: 30, d: 58, az: -4, el: 2 };
  cut(c4, SET.DESK, SHOT, { ...STAGED, shot: 0.5, fx: 0, fy: 30, fz: 0, fs: 60 });
  path([[c4, SHOT], [t.verifie - 0.1, { ...VIEW.desk, tx: -6, ty: 35, d: 96, az: -9, el: 5 }], [t.toverdict, { ...VIEW.desk, tx: -7, ty: 36, d: 110, az: -17, el: 7 }]]);
  st(t.verifie - 0.05, 0.45, { shot: 1 });
}
