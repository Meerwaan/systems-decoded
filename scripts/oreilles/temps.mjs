// Les instants (s) des sons ponctuels d'un episode.json donné : [{i, t, file}]
import fs from "node:fs";
import { loadEpisode, resolveEpisode, schedule } from "../lib/episode.mjs";
import { resolveMoment } from "../../kit/lib/ref.mjs";
const dir = resolveEpisode(process.argv[2]);
const ep = loadEpisode(dir);
const alt = JSON.parse(fs.readFileSync(process.argv[3], "utf8"));
const sched = schedule(ep);
const out = alt.sfx.map((s, i) => (s.at == null ? null : { i, t: typeof s.at === "number" ? s.at : resolveMoment(sched.beats, sched.cues, s.at), file: s.file, offset: s.offset ?? 0, dur: s.dur ?? null, gain: s.gain ?? 0 })).filter(Boolean);
console.log(JSON.stringify(out));
