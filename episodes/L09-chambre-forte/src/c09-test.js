// c09-test — note → test10. A placeholder of the architect (one cut per beat, on the poses of VIEW): its chapter agent writes it (docs/L09-actes.md › c09-test.js).
import { SET, HABIT, VIEW, etat } from "./world.js";
export default function ({ D }) {
  const { cut, st, at } = D;
  cut(at("note") - 0.9, SET.HANGAR, VIEW.porteTrois, etat({ couche: 6 })); cut(at("test") - 0.9, SET.HANGAR, VIEW.test, etat({ couche: 6, sombre: 1, pCoupe: 1 })); st(at("test2"), 3, { pChauffe: 1, pPerce: 1 });
  cut(at("test9"), SET.HANGAR, VIEW.porteTrois, etat({ couche: 6, sombre: 1 }));
  void st; void HABIT;
}
