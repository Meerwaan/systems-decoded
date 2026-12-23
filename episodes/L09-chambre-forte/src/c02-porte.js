// c02-porte — etape1 → serrure3. A placeholder of the architect (one cut per beat, on the poses of VIEW): its chapter agent writes it (docs/L09-actes.md › c02-porte.js).
import { SET, HABIT, VIEW, etat } from "./world.js";
export default function ({ D }) {
  const { cut, st, at } = D;
  cut(at("etape1") - 0.9, SET.ATELIER, VIEW.atelier, etat({ uSoude: 0.2 })); st(at("etape1"), 9, { uSoude: 1 });
  cut(at("coeur"), SET.ATELIER, VIEW.atelier, etat({ uSoude: 1 })); st(at("coeur") + 2, 5, { uCoeur: 1 });
  cut(at("penes"), SET.HANGAR, VIEW.porteBord, etat({ couche: 1, pOuvre: 0.5 })); cut(at("poids"), SET.HANGAR, VIEW.elephant, etat({ couche: 1, elephant: 1 }));
  cut(at("serrure") - 0.9, SET.HANGAR, VIEW.serrure, etat({ couche: 2, pRayx: 1 })); st(at("serrure") + 2, 8, { pDisques: 1, pBarre: 1 });
  void st; void HABIT;
}
