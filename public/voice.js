// The narrator, off the page's own thread so the preview never freezes. The words stay on this device:
// only the voice itself is downloaded, once, and the browser keeps it.
import { KokoroTTS } from "https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js";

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
