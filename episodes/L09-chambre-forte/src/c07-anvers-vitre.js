// c07-anvers-vitre — anv → vitre6. A placeholder of the architect (one cut per beat, on the poses of VIEW): its chapter agent writes it (docs/L09-actes.md › c07-anvers-vitre.js).
import { SET, HABIT, VIEW, etat } from "./world.js";
export default function ({ D }) {
  const { cut, st, at } = D;
  cut(at("anv") - 0.9, SET.ANVERS, VIEW.anversCoupe, etat({ aListe: 5 })); cut(at("anv5"), SET.TERRAIN, VIEW.terrain, etat({})); cut(at("anv6"), SET.TERRAIN, VIEW.sandwich, etat({ aSandwich: 1 }));
  cut(at("vitre") - 0.9, SET.HANGAR, VIEW.vitre, etat({ couche: 6, pRayx: 1 })); cut(at("vitre6"), SET.HANGAR, VIEW.carte, etat({ couche: 6, coupe: 1, fil: 1 }));
  void st; void HABIT;
}
