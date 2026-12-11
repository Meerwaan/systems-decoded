// La chute, ce que le film doit encore, les appels à l'action — et le prochain dossier en tout dernier.
//   chute        « ce feu ne te voit pas… il sent seulement du métal »: from the road, low, the cyclist and the driver turn
//                to glass, the metal over the loop lights (the car's floor huge, the bike's rims tiny) — struck and
//                corrected (retitle); the account name lights up on « pas » (D.verdict)
//   commentaire  what the film owes: the bike alone at the red, the clock running (« pourquoi peut-il t'oublier ? »),
//                then glass, and its few bits of metal light (« trop peu de métal »); then the question put to the
//                viewer AS A DUEL over the lane, the rectangle and the line ahead, the bike still rolling toward them:
//                each answer lights on its word, the film never answers. NOTHING SUGGESTS GOING THROUGH THE RED.
//   like         for your cyclist friend, stuck at the red, foot down
//   prochain     073: your toilets open onto the sewer — over the street, the LAST thing the film says
//   boucle       « Un peu comme quand… »: cut to the hook, the camera riding with your car as on the first frame; the last
//                frame IS the first
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { VIEW, STAGED, FIRST, POSE0, aim } from "./world.js";
import { BIKE, STORY } from "./plan.js";
import { moved } from "@kit/direct.js";

/* ── the poses ── */
// the chute: low, ahead-left past the line, the cyclist in front and the car behind him in glass, what the loop feels lit
// (VIEW.metalView was too close: a glass wheel and a glass door, nothing read at 270 px); shift < 0: under the retitle
// retouche 10/12: the old pose (low, from [-420, 200, -520]) cut the glass cyclist at the left edge and the frame was
// loaded → higher and more frontal: the bike in front, the car behind it, both whole, the floor's metal plate huge
const CHUTE0 = { ...aim([0, 0, 0], [0, 0, 1]), tx: 30, ty: 50, tz: 240, d: 1250, az: -170, el: 32, fov: 36, shift: -40, side: 0 };
const CHUTE1 = { az: CHUTE0.az + 8, el: CHUTE0.el + 2, d: Math.round(CHUTE0.d * 0.92) };
// the bike alone at the red, three-quarters front (vehicules' journal: « vélo aux rayons X »)
// then the camera rises over him while he turns to glass: the bike's thin metal on the big rectangle
// retouche 10/12: his head touched the header at 71.0 → a little further and lower (d × 1.15, shift −85 → −140)
const ALONE0 = aim([40, 70, 120], [-380, 290, -240], { fov: 34, shift: -140 }); // his head under the header, the wheels above the captions
ALONE0.d = Math.round(ALONE0.d * 1.15);
const ALONE1 = aim([40, 30, 110], [-260, 450, -200], { fov: 36, shift: -140 });
ALONE1.d = Math.round(ALONE1.d * 1.15);
// the question: high behind the lane, the rectangle and the stop line ahead, the bike rolling toward them (low in frame,
// under the duel)
const ASK0 = aim([20, 0, 260], [-50, 540, 1370], { fov: 34, shift: -60 });
const ASK1 = { az: ASK0.az + 8, el: ASK0.el - 3, d: Math.round(ASK0.d * 0.92) };
// the like: the cyclist waits at the red, foot down, three-quarters front (architect's pose)
const LIKE0 = { ...VIEW.like, d: Math.round(VIEW.like.d * 1.12), shift: -30 };
const LIKE1 = { az: VIEW.like.az - 8, d: Math.round(VIEW.like.d * 1.04) };
// the next file: over the street, looking AWAY from the junction (no traffic light in the frame any more)
const SKY0 = aim([-175, 200, 3500], [-175, 1100, 200], { fov: 38, shift: 40 });
const SKY1 = { az: SKY0.az + 6, el: SKY0.el + 4 };

export default function fin({ D }) {
  const { tl, st, cut, path, chip, punch } = D;
  const t = D.times({
    toverdict: "toverdict", feu: "chute:feu", pas: "verdict", metal: "metalw", tocta: "tocta",
    souvent: "comment:Souvent", peu: "comment:métal", en: "comment:En", reponseA: "reponseA", reponseB: "reponseB",
    like: "like", likeEnd: "like$", abo: "abo", prochain: "abo:prochain", toilettes: "abo:toilettes", aboEnd: "abo$",
    toloop: "toloop", rewind: "rewind",
  });
  const END = D.tEnd; // the loop lands on the first frame two frames before the end

  /* ───────────── « Voilà le secret : ce feu ne te voit pas. Il ne voit personne. Il sent seulement du métal. » ───────────── */
  // a cut from the green: the same two (the bike, the car behind), now in glass; on « métal » what the loop feels lights up
  cut(t.toverdict, null, CHUTE0, {
    ...STAGED, go: 1, mood: 0, bike: 1, ride: 0.35, foot: 0, car2: 1, drive2: 2.15, car: 0,
    xray: 1, ghost: 1, metal: 0, dig: 1, loop: 1, sense: 1.25, wait: 10.99,
  });
  path([[t.toverdict, CHUTE0], [t.tocta, CHUTE1]], { from: "go" });
  st(t.toverdict, t.tocta - t.toverdict, { ride: 0.2, drive2: 2.05 }, "sine.out"); // both still rolling off the green, a few cm
  st(t.metal - 0.12, 0.35, { metal: 1 }, "power2.out");
  retitle(tl, { showAt: t.feu - 0.1, strikeAt: t.pas, swapAt: t.metal - 0.05, hideAt: t.tocta - 0.42 });
  D.verdict(t.pas);
  punch(t.pas, 0.06);

  /* ───────────── « Alors, pourquoi peut-il t'oublier à vélo ? Souvent, trop peu de métal. » ───────────── */
  // the bike alone at the red: solid, foot down, the clock running again (signal), the detector « rien »; on « Souvent »
  // it turns to glass, on « métal » its few bits of metal light — tiny
  cut(t.tocta, null, ALONE0, {
    ...STAGED, go: 0, mood: 1, bike: 1, ride: BIKE.stop, foot: 1, car2: 0, car: 0, dig: 0.6, loop: 0.3, sense: 0.15, wait: 0,
  });
  path([[t.tocta, ALONE0], [t.en - 0.15, ALONE1]], { from: "go" });
  st(t.tocta, t.abo - t.tocta, { wait: t.abo - t.tocta }, "none"); // forgotten: the clock runs until the next file
  chip("chip-rien", null, 96, 470, t.tocta + 0.5, t.souvent - 0.25);
  st(t.souvent - 0.15, 0.4, { xray: 1, ghost: 1 }, "sine.inOut");
  st(t.peu - 0.12, 0.35, { metal: 1 }, "power2.out");

  /* ───────────── « En commentaire : à ton feu, tu t'arrêtes sur le rectangle… ou juste avant ? » ───────────── */
  // the lane from behind and above: the rectangle, the stop line, the red ahead; the bike still rolling toward them — it
  // never stops on screen: the film does not answer
  cut(t.en - 0.15, null, ASK0, {
    ...STAGED, go: 0, mood: 1, bike: 1, ride: 6.4, foot: 0, car2: 0, car: 0, loop: 0.25, sense: 0,
  });
  path([[t.en - 0.15, ASK0], [t.like - 0.12, ASK1]], { from: "go" });
  st(t.en - 0.15, t.like - 0.12 - (t.en - 0.15), { ride: 4.2 }, "none");
  st(t.reponseA - 0.1, 0.3, { loop: 0.9 }, "power2.out"); // « rectangle »: the wire draws it
  duelCall(tl, { from: t.en - 0.05, aAt: t.reponseA - 0.05, bAt: t.reponseB - 0.05, to: t.like - 0.4, toneA: "veille", toneB: "veille" });

  /* ───────────── « Like : pour ton pote cycliste, bloqué au rouge sans savoir pourquoi. » ───────────── */
  cut(t.like - 0.1, null, LIKE0, {
    ...STAGED, go: 0, mood: 1, bike: 1, ride: BIKE.stop, foot: 1, car2: 0, car: 0, loop: 0.3, sense: 0.15,
  });
  path([[t.like - 0.1, LIKE0], [t.abo - 0.1, LIKE1]], { from: "go" });
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} cycliste${n > 1 ? "s" : ""}` });

  /* ───────────── « Abonne-toi : prochain dossier, tes toilettes donnent sur l'égout… » ───────────── */
  // over the street, the crossroads below: nothing of the light comes back after this
  cut(t.abo - 0.1, null, SKY0, { ...STAGED, bike: 0, car: 0, car2: 0, go: 0, mood: 1, loop: 0, sense: 0 });
  path([[t.abo - 0.1, SKY0], [t.toloop, SKY1]], { from: "go" });
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.toilettes - 0.1, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });

  /* ───────────── « Un peu comme quand… » — back to the first frame ───────────── */
  // the hook as it opens: the camera rides with your car (acte1 moves its aim by the car's travel), the car rolling at
  // the hook's speed and landing on STORY.hook on the last frame
  const v0 = 0.306; // m/s: acte1's roll before « vert » ((STORY.hook − 1.6) / 1.96)
  const driveAt = (x) => STORY.hook + v0 * (END - x);
  const rideAt = (x) => moved(POSE0, [0, 0, 0], [0, 0, 100 * (driveAt(x) - STORY.hook)]);
  cut(t.toloop, null, rideAt(t.toloop), { ...FIRST, drive: driveAt(t.toloop) });
  D.shot(t.toloop, t.rewind - t.toloop, rideAt(t.rewind), "none");
  st(t.toloop, END - t.toloop, { drive: STORY.hook }, "none");
  D.loop({ at: t.toloop, rewindAt: t.rewind, ease: "none" });
}
