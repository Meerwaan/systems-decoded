// c03-horloge — north → barr3. A placeholder of the architect (one cut per beat, on the poses of VIEW): its chapter agent writes it (docs/L09-actes.md › c03-horloge.js).
import { SET, HABIT, VIEW, etat } from "./world.js";
export default function ({ D }) {
  const { cut, st, at } = D;
  cut(at("north") - 0.9, SET.NORTH, VIEW.north, etat({ hEntree: 1, hLies: 1 }));
  cut(at("horloge") - 0.9, SET.HANGAR, VIEW.horloge, etat({ couche: 3, pRayx: 1 })); cut(at("barr"), SET.BARR, VIEW.barr, etat({ hPeur: 1, hPose: 1 })); cut(at("barr3"), SET.HANGAR, VIEW.carte, etat({ couche: 3, coupe: 1 }));
  void st; void HABIT;
}
