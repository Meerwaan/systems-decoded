// DOSSIER L09 — THE FACTORY: the workshop that welds the door (ATELIER), the hall that casts the walls (BETON). docs/L09-decors.md › usine.js. (A STUB of the architect: the API and the numbers are final.)
//   buildUsine({ makePersonne, POSES, travail, marche }) → { places: { [SET.ATELIER], [SET.BETON] }, A, update(N, time, px), lumiere(N, time) }
//   reads    ATELIER: uTole 0 → 1 the sheet is cut · uPli it folds · uSoude 0 → 1 the shell is welded, the arc runs along its edge · uCoeur 0 → 1 the core is poured in the shell
//            BETON: uFers · uGrains · uVerse 0 → 1 the concrete fills the mould · uVibre 0 → 1 it shakes, the bubbles rise · uDemoule 0 → 1 the panel lifts out · uEpais 0 (8 cm) → 1 (28 cm) · uVoiture 0 → 1 the small car on its square metre · uCamion 0 → 1 the lorry leaves
import * as THREE from "three";
import { SET, PORTE, DEG, mix } from "./plan.js";
import { beton, betonCoupe, acier, acierSombre, peint, platre, lueur, mesh, bloc, barre, anchor } from "./matieres.js";

const L = {
  ciel: { haut: 0x5f6a6b, milieu: 0xa7aca6, bas: 0xcfcbbf, sol: 0x8b867c }, brume: { color: 0xc4c2b8, density: 0.00016 },
  soleil: { az: 52, el: 50, color: 0xffeccd, force: 3.4, doux: 2.4, ombre: { at: [0, 100, 0], r: 620 } }, ambiance: { ciel: 0xe6ecec, sol: 0x8d7f6c, force: 1 }, contre: { az: -140, el: 30, color: 0xdcebf4, force: 1.2 }, appoint: { az: -30, el: 14, color: 0xffe2c0, force: 0.3 },
  reflets: { force: 0.9, panneaux: [[50, 52, 60, 24, 0xffffff, 5], [-50, 55, 50, 16, 0xf2f7ff, 3]] }, lampes: [{ at: [0, 120, 60], color: 0xbfe0ff, force: 0, portee: 900 }], expo: 1, contraste: 1.12, vignette: 0.16, bloom: 0.5,
};
export function buildUsine({ makePersonne, POSES }) {
  const M = { sol: beton(0x9f9b91, { cell: 6, pore: 0 }), mur: platre(0xb8b2a4), fer: acierSombre(), tole: acier(), beton: beton(0xb8b4aa), coupe: betonCoupe(), moule: peint(0x8a5a2e), camion: peint(0xd8d5cc) };
  const places = {}; for (const s of [SET.ATELIER, SET.BETON]) { const g = (places[s] = new THREE.Group()); mesh(g, new THREE.PlaneGeometry(8000, 8000), M.sol, 0, 0, 0, -90 * DEG); bloc(g, M.mur, [-2200, 2200], [0, 700], [-1100, -1080]); for (let i = -5; i <= 5; i++) bloc(g, lueur(0xfbf6ea, 0.95), [i * 380 + 30, i * 380 + 350], [420, 660], [-1079, -1076]); }
  const at = places[SET.ATELIER], be = places[SET.BETON], { w, h, t } = PORTE;
  // ATELIER: the shell of the door lying open on trestles, its long axis along x
  const coque = new THREE.Group(); at.add(coque); coque.position.y = 86; bloc(coque, M.tole, [-h / 2, h / 2], [0, 1.4], [-w / 2, w / 2]); for (const z of [-w / 2, w / 2 - 1.4]) bloc(coque, M.tole, [-h / 2, h / 2], [0, t], [z, z + 1.4]); for (const x of [-h / 2, h / 2 - 1.4]) bloc(coque, M.tole, [x, x + 1.4], [0, t], [-w / 2, w / 2]);
  const coeur = bloc(coque, M.coupe, [-h / 2 + 2, h / 2 - 2], [0, 1], [-w / 2 + 2, w / 2 - 2]); for (const x of [-80, 80]) bloc(at, M.fer, [x - 8, x + 8], [0, 86], [-70, 70]);
  const arc = mesh(at, new THREE.SphereGeometry(2, 12, 10), lueur(0xcfe8ff, 6), 0, 86 + t, w / 2), soudeur = makePersonne({ habit: "soudeur" }); at.add(soudeur.group); soudeur.group.position.set(-150, 0, 150); soudeur.group.rotation.y = 150 * DEG; soudeur.pose(POSES.penche);
  // BETON: the mould, 300 × 200, the panel in it
  const moule = new THREE.Group(); be.add(moule); moule.position.y = 80; bloc(moule, M.moule, [-160, 160], [-8, 0], [-110, 110]); for (const z of [-110, 104]) bloc(moule, M.moule, [-160, 160], [0, 32], [z, z + 6]); for (const x of [-160, 154]) bloc(moule, M.moule, [x, x + 6], [0, 32], [-110, 110]);
  const panneau = bloc(be, M.beton, [-153, 153], [0, 1], [-103, 103]), fers = new THREE.Group(); moule.add(fers); for (let x = -140; x <= 140; x += 28) barre(fers, M.fer, [x, 10, -100], [x, 10, 100], 1); for (let z = -90; z <= 90; z += 26) barre(fers, M.fer, [-150, 12, z], [150, 12, z], 1);
  const camion = new THREE.Group(); be.add(camion); bloc(camion, M.camion, [-400, 260], [110, 128], [-120, 120]); bloc(camion, M.camion, [280, 440], [70, 330], [-120, 120], 8); for (let i = 0; i < 5; i++) bloc(camion, M.beton, [-360 + i * 34, -334 + i * 34], [128, 380], [-110, 110], 1);
  const A = { arc, coque: anchor(coque, 0, t, w / 2), coeur: anchor(coque, 40, t, 0), moule: anchor(moule, -150, 32, 100), fers: anchor(moule, 40, 14, 60), panneau: anchor(panneau, 0, 1, 90), camion: anchor(camion, 0, 330, 120), bulles: anchor(moule, 60, 32, 30) };
  return { places, A,
    update(N, time) {
      coeur.scale.y = Math.max(0.01, N.uCoeur * (t - 4)); coeur.position.y = 1.4 + coeur.scale.y / 2; arc.visible = N.uSoude > 0.01 && N.uSoude < 0.99; arc.position.x = mix(-h / 2, h / 2, N.uSoude); L.lampes[0].force = N.set === SET.ATELIER && arc.visible ? 2 + 0.6 * Math.sin(time * 91) : 0; L.lampes[0].at[0] = arc.position.x;
      const e = mix(8, 28, N.uEpais); panneau.visible = N.uVerse > 0.01; panneau.scale.y = Math.max(0.1, e * N.uVerse); panneau.position.y = 80 + panneau.scale.y / 2 + 170 * N.uDemoule; fers.visible = N.uFers > 0.01; moule.position.x = N.uVibre * 0.35 * Math.sin(time * 110);
      camion.visible = N.uCamion > 0.001; camion.position.set(-900 + 1800 * N.uCamion, 0, -520);
    },
    lumiere() { return L; } };
}
