// c05-nice — nice → nice7. A placeholder of the architect (one cut per beat, on the poses of VIEW): its chapter agent writes it (docs/L09-actes.md › c05-nice.js).
import { SET, HABIT, VIEW, etat } from "./world.js";
export default function ({ D }) {
  const { cut, st, at } = D;
  cut(at("nice") - 0.9, SET.NICE, VIEW.niceCoupe, etat({ nVie: 1 })); st(at("nice2"), 8, { nTunnel: 1 }); cut(at("spag"), SET.JUGE, VIEW.juge, etat({ nObjets: 1 })); cut(at("nice7"), SET.NICE, VIEW.niceCoupe, etat({ nTunnel: 1, nPerce: 1 }));
  void st; void HABIT;
}
