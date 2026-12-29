"""The same as link.mjs, for computers without Node. Usage: python3 link.py clips.json"""
import json, os, re, sys
from urllib.parse import quote

SITE = os.environ.get("DRUMLIGHT_URL", "https://drumlight.iacobvali.workers.dev/")
DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
ONE_OF = {
    "look": ["Lantern", "Cutouts", "Ledger", "Marquee"],
    "pace": ["Calm", "Steady", "Quick"],
    "narr": ["", "af_heart", "am_michael", "bf_emma", "bm_george", "own"],
    "music": ["", "soft", "bouncy", "own"],
    "who": ["", "Nell", "Otis", "June", "Sol", "Wren", "Tin"],
}
SCENES = ["", "big", "list", "split"]
USUAL = {"look": "Lantern", "pace": "Steady", "narr": "", "music": "", "who": "", "caption": ""}

# Counted as a browser counts, so an emoji is two.
size = lambda text: len(text.encode("utf-16-le")) // 2
try:
    with open(sys.argv[1], encoding="utf-8") as f:
        clips = json.load(f)["clips"]
    assert isinstance(clips, list) and clips
except Exception:
    sys.exit('The file needs {"clips": [...]} with at least one clip.')

wrong, ready = [], []
for n, given in enumerate(clips, 1):
    clip = {**USUAL, **given}
    lines = [l.strip() for l in str(clip.get("script") or "").split("\n") if l.strip()]
    clip["script"] = "\n".join(lines)
    if not lines:
        wrong.append(f"Clip {n}: the script is empty.")
    if len(lines) > 10:
        wrong.append(f"Clip {n}: {len(lines)} lines, at most 10.")
    if size(clip["script"]) > 700:
        wrong.append(f"Clip {n}: {size(clip['script'])} characters, at most 700.")
    if not isinstance(clip["caption"], str) or size(clip["caption"]) > 2200:
        wrong.append(f"Clip {n}: the caption is text of at most 2200 characters.")
    for field, values in ONE_OF.items():
        if clip[field] not in values:
            wrong.append(f"Clip {n}: {field} is one of: " + ", ".join(v or '""' for v in values) + ".")
    scenes = clip.get("scenes") or []
    if not isinstance(scenes, list) or len(scenes) > len(lines) or any(s not in SCENES for s in scenes):
        wrong.append(f'Clip {n}: scenes has at most one of "", big, list, split for each line.')
        scenes = []
    for i, s in enumerate(scenes):
        if s == "list" and not re.search(r"[^,/\s][^,/]*[,/]\s*[^,/\s]", lines[i]):
            wrong.append(f"Clip {n}: line {i + 1} is a list, so it needs commas.")
        if s == "split" and not re.search(r"[^/\s][^/]*/\s*[^/\s]", lines[i]):
            wrong.append(f"Clip {n}: line {i + 1} is before and after, so it needs a / between them.")
    if "day" in clip and clip["day"] not in DAYS:
        wrong.append(f"Clip {n}: day is one of: {', '.join(DAYS)}.")
    ready.append({k: clip[k] for k in ("script", "look", "pace", "narr", "music", "who", "caption", "scenes", "day") if clip.get(k) not in (None, [])})
days = [c["day"] for c in ready if "day" in c]
if len(set(days)) != len(days):
    wrong.append("Two clips have the same day. The planner holds one a day.")
if wrong:
    sys.exit("\n".join(wrong))

link = lambda kind, value: f"{SITE}#{kind}=" + quote(json.dumps(value, ensure_ascii=False, separators=(",", ":")), safe="-_.~")
for clip in ready:
    alone = {k: v for k, v in clip.items() if k != "day"}
    print((f"{clip['day']}: " if "day" in clip else "") + clip["script"].split("\n")[0])
    print(link("clip", alone) + "\n")
if len(days) > 1:
    print("The whole week\n" + link("week", [c for c in ready if "day" in c]))
