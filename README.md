# i-love-data-tools

**Four data tools that run in your browser, so your data stays with you.**

[Open the app](https://ilovedatatools.pxblx.com) · [Portfolio](https://www.pxblx.com) · [Leer en español](README.es.md)

![The Privacy Scrubber hides an email, a phone, a card and an IP address in example data](docs/images/privacy-scrubber.png)

## The problem

Online JSON and CSV tools are handy, but you often can't tell what happens to the text you paste. That matters when it holds customer emails, phone numbers or cards.

These tools work inside the browser. The app has no API, no analytics, no ads and no accounts, and its security policy blocks connections to other sites.

## The tools

| Tool | What it does |
|---|---|
| **JSON Editor** | Marks errors as you type, formats or minifies, and shows a tree view |
| **CSV to JSON, and back** | Detects the separator and previews the first 100 rows |
| **JSON Flattener** | Turns nested JSON into flat columns for Excel, and back |
| **Privacy Scrubber** | Hides emails, cards, US and Mexican phones, and IPv4 addresses, or only highlights them |

## Decisions worth reading

**Hide too much rather than too little.** A plain 10-digit number may be an order number or a phone, so the scrubber hides it. Card numbers need more care, so they must pass the Luhn check, the formula that real card numbers follow.

**Long texts are read in full.** An earlier version stopped after 500,000 characters without saying so, and a card next to its expiry date could stay visible. The patterns now do a limited amount of work per character, so the scrubber can read everything without freezing the page. Tests cover both cases. See [`lib/pii.ts`](lib/pii.ts).

**Exact versions for every package.** Installing the project next year gives the same code as today.

## Tests

```bash
pnpm test:unit   # 72 unit tests (Vitest)
pnpm test:e2e    # 28 browser tests (Playwright)
```

There is also a [manual test guide](docs/manual-tests.md) with example data.

## How it is built

Next.js 16, React 19 and TypeScript in strict mode. The interface uses Tailwind CSS 4 and shadcn/ui, the editor is CodeMirror 6, and PapaParse reads the CSV files. It runs on Vercel.

I build with AI coding tools, and I check the result with tests.

## Run it

```bash
git clone https://github.com/Pxblx7/i-love-data-tools.git
cd i-love-data-tools
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Limits

- The scrubber finds patterns. It does not find names or street addresses, so read the result before you share it.
- If your JSON keys contain the separator (for example `user_id` with `_`), flattening and going back changes them. Choose another separator.

## About me

I'm Pablo Arroyo, Forward Deployed / Solutions Engineer. I work remotely from Mexico.

[Portfolio](https://www.pxblx.com) · [Buy me a coffee](https://ko-fi.com/pabloarroyo) · [MIT license](LICENSE)
