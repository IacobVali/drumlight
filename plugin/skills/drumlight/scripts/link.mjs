// Turns approved clips into links that open them in Drumlight. Usage: node link.mjs clips.json
import { readFileSync } from "node:fs";

const SITE = process.env.DRUMLIGHT_URL ?? "https://drumlight.iacobvali.workers.dev/";
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const ONE_OF = {
  look: ["Lantern", "Cutouts", "Ledger", "Marquee"],
  pace: ["Calm", "Steady", "Quick"],
  narr: ["", "af_heart", "am_michael", "bf_emma", "bm_george", "own"],
  music: ["", "soft", "bouncy", "own"],
  who: ["", "Nell", "Otis", "June", "Sol", "Wren", "Tin"],
};
const SCENES = ["", "big", "list", "split"];
const USUAL = { look: "Lantern", pace: "Steady", narr: "", music: "", who: "", caption: "" };

const stop = (why) => { console.error(why); process.exit(1); };
let clips;
try {
  ({ clips } = JSON.parse(readFileSync(process.argv[2], "utf8")));
} catch (e) {
  stop(`Can't read the clips: ${e.message}`);
}
if (!Array.isArray(clips) || !clips.length) stop('The file needs {"clips": [...]} with at least one clip.');

const wrong = [];
const ready = clips.map((given, i) => {
  const say = (what) => wrong.push(`Clip ${i + 1}: ${what}`);
  const clip = { ...USUAL, ...given };
  const lines = String(clip.script ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  if (!lines.length) say("the script is empty.");
  if (lines.length > 10) say(`${lines.length} lines, at most 10.`);
  clip.script = lines.join("\n");
  if (clip.script.length > 700) say(`${clip.script.length} characters, at most 700.`);
  if (typeof clip.caption !== "string" || clip.caption.length > 2200) say("the caption is text of at most 2200 characters.");
  for (const [field, values] of Object.entries(ONE_OF)) {
    if (!values.includes(clip[field])) say(`${field} is one of: ${values.map((v) => v || '""').join(", ")}.`);
  }
  const scenes = clip.scenes ?? [];
  if (!Array.isArray(scenes) || scenes.length > lines.length || !scenes.every((s) => SCENES.includes(s))) {
    say('scenes has at most one of "", big, list, split for each line.');
  } else {
    scenes.forEach((s, n) => {
      if (s === "list" && !/[^,/\s][^,/]*[,/]\s*[^,/\s]/.test(lines[n])) say(`line ${n + 1} is a list, so it needs commas.`);
      if (s === "split" && !/[^/\s][^/]*\/\s*[^/\s]/.test(lines[n])) say(`line ${n + 1} is before and after, so it needs a / between them.`);
    });
  }
  if (clip.day !== undefined && !DAYS.includes(clip.day)) say(`day is one of: ${DAYS.join(", ")}.`);
  const { script, look, pace, narr, music, who, caption, day } = clip;
  return { script, look, pace, narr, music, who, caption, ...(scenes.length ? { scenes } : {}), ...(day ? { day } : {}) };
});
const days = ready.map((c) => c.day).filter(Boolean);
if (new Set(days).size !== days.length) wrong.push("Two clips have the same day. The planner holds one a day.");
if (wrong.length) stop(wrong.join("\n"));

const link = (kind, value) => `${SITE}#${kind}=${encodeURIComponent(JSON.stringify(value)).replace(/[()'*!]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)}`;
for (const { day, ...clip } of ready) console.log(`${day ? `${day}: ` : ""}${clip.script.split("\n")[0]}\n${link("clip", clip)}\n`);
if (days.length > 1) console.log(`The whole week\n${link("week", ready.filter((c) => c.day))}`);
