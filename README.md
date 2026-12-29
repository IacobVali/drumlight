# Drumlight

Type up to ten lines, pick one of four looks, a narrator and music, and save a vertical MP4 with one scene per line. It also makes the cover and a starting caption. Scenes can be a big number, a list, a before and after or your own picture, in your own colours and with your logo. One of six drawn presenters can read it, with a mouth that follows the voice.

The videos have no watermark, and nothing about Drumlight is in them.

**Use it: https://drumlight.iacobvali.workers.dev**

It is free, with no account. Clips are drawn, spoken and saved on your device, so your words are not sent anywhere. The built-in voices speak English; for other languages, record yourself or use an audio file.

## Let Claude write the scripts

The Drumlight skill asks about your business, writes the clips or a week of them, and gives you links that open them in the studio. It uses the Claude plan you already have. In Claude Code:

```
/plugin install drumlight --marketplace IacobVali/drumlight
```

Then ask for "a Drumlight clip about our opening hours". What is in a link stays in your browser: it comes after the `#`, which browsers don't send to the site.

## Who pays

- **Sponsors**, through [GitHub Sponsors](https://github.com/sponsors/IacobVali). Sponsoring adds no features, since everything is already free.
- **Bots and AI agents**, $0.01 a request in USDC on Base, through [x402](https://www.x402.org). Search engines and link previews get in free.

## For bots

```
GET /api/clip?script=First%20line%0ASecond%20line&look=lantern&pace=steady
```

The answer is an animated SVG, 540 by 960.

| Setting | Values |
| --- | --- |
| `script` | 1 to 6 lines, 420 characters at most, `%0A` between lines |
| `look` | `lantern`, `cutouts`, `ledger`, `marquee` |
| `pace` | `calm`, `steady`, `quick` |

Without a payment the answer is 402, with the terms in the `PAYMENT-REQUIRED` header. A request with a mistake in it answers 400 and is not charged.

## Run your own

It is a Cloudflare Worker. The page is `public/index.html`, and the Worker is in `src/`.

```
npm install
npm test
npm run voice
npm run dev
```

`npm run voice` fetches the narrator's files, about 94 MB, into `public/voice/`.

Before `npm run deploy`, change `PAY_TO` in `wrangler.jsonc` to your own public wallet address, or bots will pay the author.

## Made with

- [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) and [kokoro-js](https://www.npmjs.com/package/kokoro-js) for the voices (Apache-2.0)
- [Mediabunny](https://mediabunny.dev) for the MP4 files (MPL-2.0)

## License

GPL-3.0, see [LICENSE](LICENSE).
