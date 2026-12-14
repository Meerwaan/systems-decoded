// 02 · AUTOPSIE, suite — principe, repos (27.66 → 39.99 s). docs/076-actes.md « acte2b.js », journal docs/journal/076-acte2b.md.
//
// Act 2 leaves the wax cup, close (VIEW.heart), the cartridge half out of its bar (explode 0.45, in section). « Pourquoi ça
// marche ? »: the same frame, then the parts slide home into the cut chrome bar while the camera pulls back and the bathroom's
// light comes back up round them. THE PRINCIPLE is one held shot: the brass cartridge IN the mixer — the chrome bar cut open
// round it, the temperature handle at its end, the faience soft behind, lit by the window — and the only strong movement in
// it is the wax swelling (`melt` 0.15 → 1 from « fondant » to « gonfle »: pale and matte → amber, glossy, the membrane
// bulging, its lip turning veille); the giant figure ×10 → ×20 stands in the top slot above it, the XL label « Cire » beside
// the cup. Then the camera closes on the spool: on « pousse » the cup recoils off its piston, on « décale » the spool slides
// toward the cold (the hot gap narrows, the cold one opens; the header's « part chaude » falls). « Au repos »: the camera
// glides to the spring, which pushes it all back (spool → 0, the wax cools). « Mais si ton eau froide lâche ? »: a cut to the
// wall in X-ray, the menace back (mood 1), the camera climbing the cold pipe while its stream thins. Act 3 cuts at tozero.
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED, LOOK } from "./world.js";

const CLOSE = { dof: LOOK.dof };
// THE PRINCIPLE: the cartridge in place in its cut bar, the handle at the right, under the top slot (y ≈ 800 → 1160)
// retouche 13/12: closer — the cup and its piston ≈ 40 % of the width (y ≈ 800 → 1160), the cut chrome body round them
const PRINCIPE = { ...VIEW.sectionLow, ...CLOSE, tx: 148.8, ty: 110, tz: -61, d: 38, az: 30, el: 15, fov: 32, shift: -40 };
const PRINCIPE2 = { ...PRINCIPE, tx: 149, d: 34, az: 27, el: 13 }; // the slow push toward the cup while the wax swells (the wax moves, not us)
// the spool between its seats, close: the piston, the two gaps
const SPOOL = { ...VIEW.section, ...CLOSE, tx: 151.5, ty: 110, tz: -61, d: 36, az: 26, el: 18, fov: 32, shift: -60 };
// the spring, innermost, the camera gliding left along the cartridge
const SPRING = { ...SPOOL, tx: 147.5, d: 34, az: 18, el: 20 };
// the wall in X-ray, low on the cold pipe, then up toward the tee and the mixer (« Mais si ton eau froide lâche ? »)
const WALL_LOW = { ...VIEW.wallMix, tx: 135, ty: 62, d: 135, az: -36, el: 4, shift: -40 };
const WALL_UP = { ...WALL_LOW, ty: 80, d: 125, az: -40, el: 3 };

// the light: what it stands around
const L_CART = { fx: 152, fy: 110, fz: -61, fs: 34 };

export default function acte2b({ D, world }) {
  const { tl, st, shot, cut, chip, punch } = D;
  const A = world.mitigeur.A;
  const t = D.times({
    principe: "principe", fondant: "principe:fondant", cire: "principe:cire", gonfle: "principe:gonfle",
    dix: "principe:10", vingt: "principe:20", donc: "principe:Donc", pousse: "principe:pousse", piston: "principe:piston",
    decale: "principe:décale", froid: "principe:froid", repos: "repos", ressort: "repos:ressort", repousse: "repos:repousse",
    mais: "repos:Mais", lache: "repos:lâche", tozero: "tozero",
  });
  const t0 = t.principe - 0.12;

  /* ── « Pourquoi ça marche ? » — act 2's frame, then the parts slide home and the room's light comes back ── */
  cut(t0, SET.SCENE, { tx: 148.4, ty: 110.3, tz: -61, d: 18.5, az: 28, el: 4, fov: 32, shift: 90, side: 0, roll: 0, drift: 0.3, dof: 8 }, {
    ...BENCHED, ...L_CART, explode: 0, section: 1, see: 1, litWax: 1, melt: 0.4, spool: 0, hot: 1, cold: 1, heat: 0.55, calc: 0,
  });
  st(t0 + 0.04, 1.0, { melt: 0.15 }, "sine.inOut");
  st(t0 + 0.1, t.fondant - t0 - 0.1, { room: 0.7, sun: 0.9 }, "sine.inOut");
  shot(t0 + 0.02, t.fondant - t0 - 0.12, PRINCIPE, "sine.inOut", 18.5);

  /* ── « En fondant, la cire gonfle dix à vingt fois plus qu'un liquide ordinaire » — the wax, the only thing that moves ── */
  shot(t.fondant - 0.1, t.donc - t.fondant, PRINCIPE2, "sine.inOut");
  st(t.fondant - 0.2, 0.8, { heat: 0.75 }, "sine.inOut"); // the mix runs hot: the cause
  st(t.fondant, t.gonfle - t.fondant + 0.45, { melt: 1 }, "sine.inOut");
  st(t.fondant + 0.2, t.gonfle - t.fondant + 0.6, { spool: 0.2 }, "sine.inOut"); // the cup starts to recoil off its piston
  chip("chip-cire", A.coupelle, 90, -185, t.cire - 0.1, t.dix - 0.15); // out before the giant ×20 takes the top slot (acte3.js places it)
  keyFigure(tl, {
    at: t.vingt - 0.08, hideAt: t.donc - 0.1, value: 20, from: 10, count: Math.max(0.3, t.vingt - t.dix),
    unit: "fois plus", // retouche v2: no « × » prefix — « × » and « fois » said the same thing twice kicker: "En fondant, la cire gonfle", tone: "veille",
  });

  /* ── « Donc elle pousse un piston, qui décale le tiroir vers le froid » ── */
  shot(t.donc - 0.05, t.decale - t.donc + 0.3, SPOOL, "sine.inOut", PRINCIPE2.d);
  st(t.pousse, 0.7, { spool: 0.4 }, "power2.out"); // the cup recoils off its piston
  st(t.decale, 0.9, { spool: 0.85 }, "sine.inOut"); // the spool toward the cold seat: hot gap shut down, cold wide
  st(t.decale, 1.2, { heat: 0.35 }, "sine.inOut");
  chip("chip-piston", A.piston, 0, -260, t.piston - 0.05, t.repos - 0.2);
  punch(t.froid, 0.06);

  /* ── « Au repos, un ressort repousse le piston » — to the spring ── */
  shot(t.repos - 0.15, t.repousse - t.repos + 0.6, SPRING, "sine.inOut");
  st(t.repos, 1.4, { melt: 0.45, heat: 0.55 }, "sine.inOut");
  st(t.repousse - 0.05, 0.9, { spool: 0 }, "sine.inOut");
  chip("chip-ressort", A.ressort, 0, -260, t.ressort - 0.05, t.mais - 0.3);

  /* ── « Mais si ton eau froide lâche ? » — the wall in X-ray, the menace back ── */
  const tw = t.mais - 0.12;
  cut(tw, SET.SCENE, WALL_LOW, {
    ...STAGED, room: 0.45, sun: 0.7, xwall: 1, flush: 0.55, cold: 0.9, hot: 1, heat: 0.6, flow: 1, steam: 0.5, kid: 0, reach: 0,
    melt: 0.45, spool: 0, litHandle: 0.5, fx: 125, fy: 70, fz: -66, fs: 120,
  });
  shot(tw, t.tozero - tw, WALL_UP, "sine.inOut");
  st(tw + 0.05, t.tozero - tw - 0.05, { flush: 0.75 }, "none"); // the cistern drinks
  st(tw + 0.1, t.lache - tw - 0.1, { cold: 0.65 }, "sine.inOut");
  st(t.lache, 0.3, { cold: 0.45 }, "power2.out");
  st(t.lache + 0.3, t.tozero - t.lache - 0.3, { cold: 0.55 }, "sine.inOut");
}
