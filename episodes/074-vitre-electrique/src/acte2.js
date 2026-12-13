// 02 · AUTOPSIE (1/2) — ouvre, eclate (tobench → toprincipe). docs/074-actes.md « acte2.js », docs/074-actes-maj.md (passes 3 et 4).
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, BENCHED } from "./world.js";

// the ECU's « off » for the éclaté: explode a hair above 0 (the cap moves 0.1 mm). With levevitre.js reading
// `1 − clamp01(e / EPS)` for the ECU (À changer ailleurs, docs/journal/074-acte2.md) the ECU is gone from the éclaté's first
// frame and comes back on the cut to the motor (explode 0): no ghost. With the decor as it is, EPS changes nothing.
const EPS = 0.002;

export default function acte2({ D }) {
  const { tl, st, shot, cut, chip } = D;
  const t = D.times({
    ouvre: "ouvre", tobench: "tobench", explode: "explode", eclate: "eclate", moteur: "eclate:moteur", vis: "eclate:vis",
    enroulent: "eclate:enroulent", cable: "eclate:câble", glace: "eclate:glace", coeur: "eclate:cœur", calculateur: "eclate:calculateur",
    ecoute: "eclate:écoute", toprincipe: "toprincipe",
  });
  setAct(tl, 2, t.ouvre);

  /* « Alors… » — the door whole, painted, on its halo; a breath of a push */
  cut(t.tobench, SET.SCENE, VIEW.whole, { ...BENCHED, glass: 0.7, rpm: 0, xray: 0, card: 1, explode: 0, litMotor: 0, litECU: 0, listen: 0, gauge: 0, kg: 0, amps: 0.45, ref: 0.45, gap: 2.5 });
  shot(t.tobench, t.explode - 0.1 - t.tobench, { d: 196 }, "sine.inOut");

  /* « …on l'ouvre. » — cut-in on the bare drive 3 frames before the word, the cascade on the motor's axis from « ouvre ».
   * `kid` 1 (sitting, out of this frame) takes the rear bench's backrest away (habitacle.js: it goes with strip AND kid):
   * it rose from the foot of the frame. The ECU off (EPS). */
  cut(t.explode - 0.1, SET.SCENE, VIEW.exploded, { card: 0, explode: EPS });
  st(t.explode, 1.4, { explode: 1 }, "none");
  st(t.explode, 0.45, { sun: 0.15, cabin: 0.35 }, "sine.inOut"); // the bare door's daylight goes down, the drive stands on its warm rim
  shot(t.explode - 0.08, t.moteur - 0.12 - (t.explode - 0.08), VIEW.explodedClose, "sine.inOut"); // one slow push through the cascade and back
  // « Dans la porte, » — the drive goes back INTO the door, last out first in (drum … cap), a snap home; the frame holds
  st(t.explode + 1.4, t.moteur - 0.22 - (t.explode + 1.4), { explode: EPS }, "sine.inOut"); // retouche brouillon: power2.in hit home at full speed (qa 18.5)

  /* « un moteur et sa vis sans fin… » — passe 4's 28° crane (18.5 → 20.1) is now a CUT on « moteur », the drive home */
  cut(t.moteur - 0.12, SET.SCENE, VIEW.motor, { ...BENCHED, card: 0, xray: 0, explode: 0, kid: 0, glass: 0.4, rpm: 0, litMotor: 0, litECU: 0, listen: 0, gauge: 0, kg: 0, amps: 0.45, ref: 0.45, gap: 2.5 });
  st(t.moteur, 0.35, { litMotor: 1 }, "power2.out"); // the motor lights on its name
  st(t.vis - 0.1, 0.5, { rpm: 0.8, litMotor: 0.35 }, "sine.inOut"); // « vis » : the worm turns the wheel
  st(t.vis, t.cable - t.vis, { glass: 0.55 }, "sine.inOut"); // the drum winds (it follows the glass)
  shot(t.moteur - 0.12, t.enroulent - t.moteur, { d: 47 }, "sine.inOut");

  /* « …enroulent un câble, qui hisse la glace. » — the cable up the rails, the glass rising */
  // retouche brouillon (qa 20.4: the 0.9 s pull from d 47 to d 95 jolted): a CUT on « enroulent », then a breath of a push
  cut(t.enroulent - 0.1, SET.SCENE, { ...VIEW.cable, shift: 240 }, {});
  shot(t.enroulent - 0.1, t.cable + 0.2 - (t.enroulent - 0.1), { ...VIEW.cable, d: 91, shift: 240 }, "sine.inOut"); // the drum and its cable above the captions
  st(t.cable - 0.2, t.glace + 0.25 - (t.cable - 0.2), { glass: 0.95, litMotor: 0 }, "sine.inOut"); // the carriages climb the rails, the glass's foot with them
  st(t.glace + 0.25, 0.3, { rpm: 0 }, "power2.out"); // up: it stops
  shot(t.cable + 0.2, t.coeur - 0.12 - (t.cable + 0.2), { ty: 77 }, "sine.inOut"); // the frame climbs with the carriages ("qui hisse la glace")

  /* « Le cœur… le calculateur : il écoute le moteur. » — cut in the breath 22.16–22.68 */
  cut(t.coeur - 0.12, SET.SCENE, { ...VIEW.ecu, d: 62, shift: -150 }, { ...BENCHED, card: 0, xray: 0, explode: 0, kid: 0, glass: 0.95, rpm: 0, litMotor: 0, litECU: 0, listen: 0, gauge: 0, kg: 0, amps: 0.45, ref: 0.45, gap: 2.5 });
  shot(t.coeur - 0.12, t.ecoute - 0.7 - (t.coeur - 0.12), { d: 55 }, "sine.inOut"); // room above the board for its chip
  st(t.calculateur, 0.4, { litECU: 1 }, "power2.out");
  D.punch(t.calculateur, 0.06);
  chip("chip-coeur", null, 96, 450, t.calculateur, t.toprincipe - 0.15);
  st(t.ecoute - 0.1, 0.4, { listen: 1, rpm: 0.5, litMotor: 0.3 }, "sine.inOut");
  shot(t.ecoute - 0.7, t.toprincipe - (t.ecoute - 0.7), { tx: 72, ty: 65, tz: 61, d: 64, shift: 40 }, "sine.inOut"); // back: the motor AND the ECU (retouche brouillon: 0.45 s longer, qa 25.1)
}

