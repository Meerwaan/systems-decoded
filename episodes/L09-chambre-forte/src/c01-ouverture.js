// c01-ouverture — accroche → principe3. A placeholder of the architect (one cut per beat, on the poses of VIEW): its chapter agent writes it (docs/L09-actes.md › c01-ouverture.js).
import { SET, HABIT, VIEW, etat } from "./world.js";
import { piece, etiquette } from "./panneaux.js";
export default function ({ D, world }) {
  const { cut, st, at } = D;
  cut(at("promesse"), SET.SALLE, VIEW.salle, etat({ habit: HABIT.GELSEN, sTrou: 1, sDebris: 1, sBeam: 1, sLampes: 0.35, vague: 0.2 })); st(at("promesse"), 4, { vague: 1 });
  cut(at("curiosite"), SET.SALLE, VIEW.trouDedans, etat({ habit: HABIT.GELSEN, sTrou: 1, sDebris: 1, sBeam: 1, sLampes: 0.35, vague: 1 }));
  cut(at("defi"), SET.HANGAR, VIEW.carte, etat({ couche: 1, coupe: 1 })); st(at("defi:couche"), 5, { couche: 6 });
  cut(at("explode"), SET.HANGAR, VIEW.boiteEclate, etat({ couche: 6, coupe: 0 })); st(at("explode"), 1.4, { bEclate: 1 }, "power3.out");
  cut(at("eclate2"), SET.HANGAR, VIEW.porteEclate, etat({ couche: 6 })); st(at("eclate2"), 1.4, { pEclate: 1 }, "power3.out");
  cut(at("principe"), SET.HANGAR, VIEW.porteTrois, etat({ couche: 6 }));
  piece(D, { n: 1, fichier: "police-salle.jpg", titre: "La salle des coffres, Gelsenkirchen, 29 décembre 2025", credit: "Photo : Polizei Gelsenkirchen", at: "promesse:trois", to: at("promesse:presque") + 2.2 });
  etiquette(D, { anchor: world.porte.A.penes, text: "Dix pênes", dx: -140, dy: -150, at: "eclate2:barreaux", to: "eclate2:horloge" }); etiquette(D, { anchor: world.porte.A.vitre, text: "Une vitre", dx: 60, dy: -160, at: "eclate2:vitre", to: "eclate2$", tone: "signal" });
  void HABIT;
}
