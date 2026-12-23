// c06-fortaleza-capteurs — fort → sism4. A placeholder of the architect (one cut per beat, on the poses of VIEW): its chapter agent writes it (docs/L09-actes.md › c06-fortaleza-capteurs.js).
import { SET, HABIT, VIEW, etat } from "./world.js";
export default function ({ D }) {
  const { cut, st, at } = D;
  cut(at("fort") - 0.9, SET.FORT, VIEW.fortMaison, etat({ fGazon: 1 })); cut(at("fort2"), SET.FORT, VIEW.fortCoupe, etat({ fGazon: 1, fVent: 1, fGens: 1, fBillets: 1 })); st(at("fort2"), 8, { fTunnel: 1 });
  cut(at("sism") - 0.9, SET.HANGAR, VIEW.mur, etat({ couche: 4 })); st(at("sism"), 3, { onde: 1 }); cut(at("infra"), SET.HANGAR, VIEW.coin, etat({ couche: 5, infra: 1 })); cut(at("seuil"), SET.HANGAR, VIEW.carte, etat({ couche: 5, coupe: 1, fil: 1 }));
  void st; void HABIT;
}
