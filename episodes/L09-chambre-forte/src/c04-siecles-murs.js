// c04-siecles-murs — chubb → murs7. A placeholder of the architect (one cut per beat, on the poses of VIEW): its chapter agent writes it (docs/L09-actes.md › c04-siecles-murs.js).
import { SET, HABIT, VIEW, etat } from "./world.js";
export default function ({ D }) {
  const { cut, st, at } = D;
  cut(at("chubb") - 0.9, SET.CHUBB, VIEW.chubb, etat({})); cut(at("siecle"), SET.COFFRES, VIEW.coffres, etat({ hFenetre: 0.2 })); cut(at("siecle2"), SET.COFFRES, VIEW.coffrePres, etat({ hLourd: 1, hLevier: 1 }));
  cut(at("gonds"), SET.HANGAR, VIEW.porteDos, etat({ couche: 3 })); cut(at("acote"), SET.HANGAR, VIEW.mur, etat({ couche: 4 }));
  cut(at("murs") - 0.9, SET.BETON, VIEW.moule, etat({ uFers: 1, uVerse: 0.5 })); cut(at("murs6"), SET.HANGAR, VIEW.carte, etat({ couche: 3, coupe: 0 })); st(at("murs6"), 6, { couche: 4 }); cut(at("murs7"), SET.HANGAR, VIEW.tour, etat({ couche: 4, bGens: 1 }));
  void st; void HABIT;
}
