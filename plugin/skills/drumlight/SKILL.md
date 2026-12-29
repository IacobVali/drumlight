---
name: drumlight
description: Writes scripts for short vertical videos and opens them, ready to save, in Drumlight, a free web page. Use when the person mentions Drumlight, wants a short video, reel or clip about their business, wants a week of clips planned, or wants to work out from pasted posts or numbers what to make next.
---

# Drumlight

Drumlight (https://drumlight.iacobvali.workers.dev) turns a script into a vertical video in the person's own browser: one line is one scene, with animated text, an optional narrator and music. You write the scripts and make the links. The person opens a link, watches the clip, saves the MP4 and posts it themselves.

Don't open or fetch the site yourself. It is free for people, but it charges programs. The links are made on this computer, and what is in them is not sent to the site's server.

## Know the business first

Look for `drumlight.md` in the current folder. If it is there, use it. If not, ask, in one message, only for what you can't tell from the conversation or the folder:

- what they sell, to whom, and where
- three questions customers ask before buying, with the true answers
- what they want a viewer to do: visit, call, book, follow
- the language of the videos

Offer to save the answers in `drumlight.md`, so they are asked once.

## Write the script

- 4 to 8 lines, one idea each, 3 to 10 words a line. The limits are 10 lines and 700 characters.
- Line 1 makes the right person stop: a specific fact, a price, a mistake, or a question they have really asked. Never "Did you know" or "Here are 3 tips".
- The middle gives the answer away. The last line is the one thing to do next.
- Write as the person talks, to be read aloud. Write numbers and abbreviations the way they are said if there is a narrator.
- Use only facts the person gave you or that are in their files. Never make up a number, result, customer or quote. If a script needs a fact you don't have, ask for it.
- No emoji in the script: the narrator reads them badly.

The caption adds what the video leaves out, such as the address, the hours or the detail behind the claim. Two or three sentences, then up to three hashtags if they use them.

Show the script and caption, and wait for a yes or changes before you make a link. For a week, show all of them together.

## Settings

| Field | Values |
| --- | --- |
| `look` | `Lantern` calm, dusk · `Cutouts` cheerful, bold · `Ledger` facts, prices, steps · `Marquee` offers, events |
| `pace` | `Calm`, `Steady`, `Quick` |
| `narr` | `""` none · `af_heart` American woman · `am_michael` American man · `bf_emma` British woman · `bm_george` British man · `own` their own recording |
| `music` | `""` none · `soft` · `bouncy` · `own` their own file |
| `who` | A drawn presenter whose mouth follows the voice: `""` nobody · `Nell`, `Otis`, `June`, `Sol` people · `Wren` a bird · `Tin` a robot |
| `scenes` | One style for each line, in order: `""` plain words · `big` first word huge, for a price or number · `list` things between commas, shown one by one · `split` before and after, with a `/` between them |

Use a scene style where the line calls for it, usually on one or two lines of a clip.

A presenter needs a voice, so set `narr` too. Keep one presenter for all of a business's clips, so viewers come to know them. A presenter takes the lower part of the picture, so keep lines short.

The built-in voices speak only English. For any other language use `own`, and tell them to press Record in the studio, or use no voice.

## Make the links

Write the approved clips to a JSON file in a temporary folder, then run the script in this skill's folder:

```
node scripts/link.mjs clips.json
```

```json
{ "clips": [ { "day": "Tuesday", "script": "First line\nSecond line", "look": "Ledger", "pace": "Steady", "narr": "af_heart", "music": "soft", "who": "June", "scenes": ["", "big"], "caption": "The caption" } ] }
```

`day` is only for a plan. It prints a link for each clip and, if they have days, one that puts them all on the week planner. If it reports a mistake, fix the clip and run it again; never build or edit a link by hand. If Node is missing, `python3 scripts/link.py clips.json` does the same.

Give the links as Markdown links named after the first line of the clip. Say that they open in Chrome, Edge, Brave or Safari, and that an AI app's built-in browser is asked to pay. The planner is a reminder in their browser: it doesn't post anything.

Their own colours, logo and pictures are added in the studio: a link can't carry them. The browser remembers the colours and logo. The video has no watermark and nothing about Drumlight in it.

## Plan a week

Three to five clips is enough. Each answers a different customer question, and no two use the same kind of first line. Use one or two looks so that they belong together. Ask which days suit them, or suggest days and say that it is a guess unless their own numbers show it.

## Learn from what was posted

You can't see Instagram. Ask the person to paste the numbers, or a post's text.

- **Their own posts:** compare views, saves and shares between their posts, say what the better ones share, and suggest one thing to change. With fewer than about ten posts, say that it is a hunch.
- **Someone else's post:** work out why it holds attention, such as its first line, its order or what it holds back. Then write something new from this business's own facts. Never reuse the other post's sentences, examples or claims.
