// c10-gelsenkirchen-fin — gel → boucle. A placeholder of the architect (one cut per beat, on the poses of VIEW): its chapter agent writes it (docs/L09-actes.md › c10-gelsenkirchen-fin.js).
import { SET, HABIT, VIEW, etat } from "./world.js";
export default function ({ D }) {
  const { cut, st, at } = D;
  const gel = { habit: HABIT.GELSEN, sTrou: 1, sDebris: 1, sLampes: 0.8, sBeam: 0.6 };
  cut(at("gel") - 0.9, SET.PARKING, VIEW.parking, etat({})); cut(at("gel2"), SET.SALLE, VIEW.trouArchives, etat({ ...gel, vague: 0.4 })); cut(at("gel4"), SET.SALLE, VIEW.salle, etat({ ...gel, vague: 1, sGens: 3, grave: 0.6 }));
  cut(at("chute"), SET.HANGAR, VIEW.miniature, etat({ couche: 6, bTrou: 1, grave: 0.4 })); cut(at("du"), SET.TABLE, VIEW.table, etat({ tTable: 2 })); cut(at("comment"), SET.TABLE, VIEW.tableLarge, etat({ tTable: 5 }));
  cut(at("boucle") - 0.1, SET.SALLE, VIEW.tonDehors, etat({ ...gel, sGens: 1, sLampes: 0.35, sBeam: 1, vague: 0.35 })); D.loop({ at: at("boucle"), rewindAt: at("rewind") });
  void st; void HABIT;
}
