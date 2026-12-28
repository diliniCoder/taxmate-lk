# TaxMate LK

**Do I need to file a tax return, and how much tax do I owe?** TaxMate LK answers this in plain
Sinhala or English for salaried people in Sri Lanka whose income is a salary, bank interest and,
optionally, solar panel relief, and shows **which cage of the IRD return each number goes in**.

**Case study (simulation):** [Business analysis of this project](docs/case-study.md)

- Asks only about the income you have, step by step (main job, second job, interest, solar).
- Decides whether you must file, need not file, or should file to get a refund, with the reason
  and the rule behind it (including the 2026 rule that APIT-only employees with interest under
  Rs 5,000 need not file).
- Estimates tax by band, subtracts APIT and AIT already paid, and shows the balance or refund.
- Builds a printable **filing sheet** with cage and schedule numbers from the IRD guide.
- Checks whether your employer's APIT looks right and whether the bank's AIT is the standard 10%.
- Flags income it does not handle (rent, business, dividends, foreign, terminal benefits,
  capital gains) instead of guessing.
- **Private by design:** all calculation runs in your browser; there is no server or database, and
  the production Content Security Policy blocks the page from sending data anywhere except the
  optional feedback form, which sends only the rating and comment you type (see [docs/FEEDBACK.md](docs/FEEDBACK.md)).

> TaxMate gives guidance and an estimate, not tax advice. Rules and sources: see
> [docs/RULES.md](docs/RULES.md) (checked 4 December 2026).

![Result screen](docs/tm-5-result.png)

## Tech stack

- **Language:** TypeScript (Node.js 20 or later)
- **Frontend:** React 19, Vite 7, Tailwind CSS 4
- **Rules engine:** plain TypeScript package (`packages/tax-rules`), no runtime dependencies
- **Testing:** Vitest (unit), Playwright (end-to-end)
- **Quality:** ESLint, `tsc` type checking, GitHub Actions CI
- **Deployment:** Vercel (static hosting, settings in `vercel.json`), or Docker (static build served by nginx)

## Structure

```
packages/tax-rules   TypeScript: versioned rule sets per year of assessment + calculator (no dependencies)
apps/web             React 19 + Vite + Tailwind CSS 4 wizard, Sinhala/English
```

Rule sets are data (`rules.ts`), separate from the calculation (`calculate.ts`). Adding a new year
means adding one dated rule set with its sources; proposals are marked `status: "proposal"`.

## Run

```bash
npm install          # also builds the rules package
npm run dev          # http://localhost:5174
```

Docker: `docker compose up --build`, then http://localhost:8081.

## Test

```bash
npm test             # rules engine + web unit tests (Vitest)
npm run typecheck && npm run lint
npx playwright install chromium && npm run test:e2e   # browser tests, desktop + mobile
```

The rules tests include the IRD band boundaries, a published worked example (income Rs 3.5m ->
tax Rs 198,000), the APIT Table 01 formulas, refunds, solar caps, who must file, and the
Budget 2027 proposal. A browser test checks that no network request is made while you use it.

## Deploy on Vercel

`vercel.json` holds every setting, so importing the repo on Vercel needs no changes: keep the Root Directory as the repo root (the web app needs the `tax-rules` package next to it). It installs with `npm ci`, builds `apps/web`, copies the result to `dist` at the repo root and serves that, and sends the same privacy headers as `nginx.conf`. Add `VITE_FEEDBACK_URL` under Settings > Environment Variables, then redeploy, because Vite bakes it in at build time.

## Feedback

The "Send feedback" button saves each rating and comment as a new row in your own Google Sheet.
Only the rating, the comment and the language are sent, never anyone's tax answers. Setup takes
about 5 minutes: see [docs/FEEDBACK.md](docs/FEEDBACK.md). Until it's set up, people can copy their
feedback instead.

## License

[MIT](LICENSE) © 2026 DILINI
