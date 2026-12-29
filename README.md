# Drumlight

Type up to six lines, pick one of four looks, and save a vertical video with one scene per line.

**Use it: https://drumlight.iacobvali.workers.dev**

It is free, with no account. Clips are drawn and recorded in your browser, so your words are not sent anywhere. The videos have no sound.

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
npm run dev
```

Before `npm run deploy`, change `PAY_TO` in `wrangler.jsonc` to your own public wallet address, or bots will pay the author.

## License

GPL-3.0, see [LICENSE](LICENSE).
