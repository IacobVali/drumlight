// Fetches the narrator's files into public/voice/ before a deploy. They are too big for the repository.
// Kokoro is Apache-2.0, so the site may host its own copy. The model is cut up: Cloudflare takes 25 MiB a file.
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const from = "https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231/";
const to = new URL("../public/voice/", import.meta.url);
const sums = JSON.parse(readFileSync(new URL("voice-sums.json", import.meta.url)));
const PART = 20 * 1024 * 1024;
const sha = (b) => createHash("sha256").update(b).digest("hex");

mkdirSync(to, { recursive: true });
copyFileSync(new URL("kokoro-LICENSE", import.meta.url), new URL("LICENSE.txt", to));
await Promise.all(Object.entries(sums).map(async ([name, sum]) => {
  const flat = name.split("/").pop();
  const big = flat.endsWith(".onnx");
  const parts = () => Array.from({ length: 5 }, (_, i) => new URL(`${flat}.${i}`, to));
  const here = big ? parts() : [new URL(flat, to)];
  if (here.every((f) => existsSync(f)) && sha(Buffer.concat(here.map((f) => readFileSync(f)))) === sum) return;
  const answer = await fetch(from + name);
  if (!answer.ok) throw Error(`${name}: ${answer.status}`);
  const bytes = Buffer.from(await answer.arrayBuffer());
  if (sha(bytes) !== sum) throw Error(`${name} is not the file expected: ${sha(bytes)}`);
  here.forEach((f, i) => writeFileSync(f, big ? bytes.subarray(i * PART, (i + 1) * PART) : bytes));
}));
console.log("The voice is ready in public/voice/");
