import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const folder = fileURLToPath(new URL("../plugin/skills/drumlight/scripts/", import.meta.url));
const file = join(mkdtempSync(join(tmpdir(), "drumlight-")), "clips.json");
const run = (program, script, clips) => {
  writeFileSync(file, JSON.stringify({ clips }));
  return spawnSync(program, [folder + script, file], { encoding: "utf8" });
};
const python = spawnSync("python3", ["--version"]).status === 0;
const both = python ? [["node", "link.mjs"], ["python3", "link.py"]] : [["node", "link.mjs"]];
const good = [
  { day: "Monday", script: "Pâine caldă la 7\n\n  50% off (today) 'only' & #1! 🥖 ", caption: "Hai!" },
  { day: "Friday", script: "Two", look: "Ledger", narr: "af_heart", music: "soft", pace: "Quick", scenes: ["big"] },
];

test("links carry the clips whole, the same from Node and Python", () => {
  const outs = both.map((b) => run(...b, good));
  for (const o of outs) {
    assert.equal(o.status, 0, o.stderr);
    assert.equal(o.stdout.trim(), outs[0].stdout.trim());
  }
  const [clip, , week] = outs[0].stdout.match(/https:\S+/g);
  assert.match(clip, /#clip=[\w%.~-]+$/);
  assert.deepEqual(JSON.parse(decodeURIComponent(clip.split("#clip=")[1])), {
    script: "Pâine caldă la 7\n50% off (today) 'only' & #1! 🥖", look: "Lantern", pace: "Steady", narr: "", music: "", who: "", caption: "Hai!",
  });
  assert.deepEqual(JSON.parse(decodeURIComponent(week.split("#week=")[1])).map((c) => [c.day, c.scenes]), [["Monday", undefined], ["Friday", ["big"]]]);
});

test("mistakes are named and give no link", () => {
  for (const b of both) {
    for (const [clips, why] of [
      [[], /at least one clip/],
      [[{ script: " " }], /empty/],
      [[{ script: "a\n".repeat(11) }], /11 lines/],
      [[{ script: "🥖".repeat(351) }], /702 characters/],
      [[{ script: "a", look: "Neon" }], /look is one of/],
      [[{ script: "a", who: "Bob" }], /who is one of/],
      [[{ script: "a", scenes: ["", ""] }], /for each line/],
      [[{ script: "a", scenes: ["huge"] }], /for each line/],
      [[{ script: "a, ", scenes: ["list"] }], /needs commas/],
      [[{ script: "a, b", scenes: ["split"] }], /needs a \//],
      [[{ script: "a", day: "Mon" }], /day is one of/],
      [[{ script: "a", day: "Monday" }, { script: "b", day: "Monday" }], /same day/],
    ]) {
      const o = run(...b, clips);
      assert.equal(o.status, 1);
      assert.match(o.stderr, why);
      assert.equal(o.stdout, "");
    }
  }
});
