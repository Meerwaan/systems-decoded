// c08-londres-tableau — lond → client. A placeholder of the architect (one cut per beat, on the poses of VIEW): its chapter agent writes it (docs/L09-actes.md › c08-londres-tableau.js).
import { SET, HABIT, VIEW, etat } from "./world.js";
export default function ({ D }) {
  const { cut, st, at } = D;
  cut(at("lond") - 0.9, SET.LONDRES, VIEW.londresRue, etat({ lDoyen: 0.5 })); cut(at("lond4"), SET.LONDRES, VIEW.londresCoupe, etat({ lVigile: 0.6, lCave: 1, lGens: 1 }));
  cut(at("tableau") - 0.9, SET.SALLE, VIEW.salle, etat({ habit: HABIT.LONDRES, vague: 1 })); cut(at("jeu3"), SET.TABLE, VIEW.table, etat({ tTable: 1 })); cut(at("prolong"), SET.CAMION, VIEW.camion, etat({ tRoule: 1 }));
  void st; void HABIT;
}
