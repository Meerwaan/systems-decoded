// Résout des repères d'un dossier en secondes : node refs.mjs <ep> ref1 ref2 …
import { loadEpisode, resolveEpisode, schedule } from "../lib/episode.mjs";
import { resolveMoment } from "../../kit/lib/ref.mjs";
const ep = loadEpisode(resolveEpisode(process.argv[2]));
const s = schedule(ep);
for (const r of process.argv.slice(3)) { try { console.log(r.padEnd(22), resolveMoment(s.beats, s.cues, r)); } catch (e) { console.log(r, "?", e.message); } }
