// The narrator, off the page's own thread so the preview never freezes. The words stay on this device:
// only the voice itself is downloaded, once, and the browser keeps it.
import { KokoroTTS } from "https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js";

// The library asks Hugging Face for the voice, which doesn't answer this site, so its requests go to
// the copy in /voice/ instead. The model is in parts there: Cloudflare takes 25 MiB a file.
const PARTS = 5, SIZE = 92361116;
const theirs = "https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/";
const web = self.fetch.bind(self);
const ours = async (path) => {
  const answer = await web("/voice/" + path);
  if (!answer.ok) throw Error(`${path}: ${answer.status}`);
  return answer;
};
self.fetch = async (what, how) => {
  const url = String(what?.url ?? what);
  if (!url.startsWith(theirs)) return web(what, how);
  const name = url.split("?")[0].split("/").pop();
  if (!name.endsWith(".onnx")) return web("/voice/" + name);
  let i = 0, reader;
  const body = new ReadableStream({
    async pull(to) {
      for (;;) {
        if (!reader) {
          if (i === PARTS) return to.close();
          reader = (await ours(`${name}.${i++}`)).body.getReader();
        }
        const { done, value } = await reader.read();
        if (!done) return to.enqueue(value);
        reader = undefined;
      }
    },
    cancel: (why) => reader?.cancel(why),
  });
  return new Response(body, { headers: { "content-length": SIZE, "content-type": "application/octet-stream" } });
};

let voice;
const files = new Map();
const load = () => voice ??= KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
  dtype: "q8",
  device: "wasm",
  progress_callback: (p) => {
    if (p.status !== "progress") return;
    files.set(p.file, p.loaded);
    postMessage({ loaded: [...files.values()].reduce((a, b) => a + b, 0) });
  },
}).catch((e) => { voice = undefined; throw e; });

// One line at a time: the model can't speak two at once.
let queue = Promise.resolve();
onmessage = ({ data: { id, text, name } }) => {
  queue = queue.then(async () => {
    try {
      const { audio, sampling_rate: rate } = await (await load()).generate(text, { voice: name });
      postMessage({ id, audio, rate }, [audio.buffer]);
    } catch (e) {
      postMessage({ id, error: String(e?.message ?? e) });
    }
  });
};
