# Tax Optimizer

Interactive tax optimization and retirement simulator that compares **FIFO vs LIFO** withdrawal strategies under Israeli real vs nominal taxation.

Built with React, TypeScript, Vite, and Tailwind CSS. Bilingual interface (Hebrew / English).

## Features

- **Accumulation simulation** -- models monthly deposits with compound returns over a configurable number of years
- **Withdrawal simulation** -- compares FIFO and LIFO lot-selling strategies during retirement
- **Real vs Nominal tax** -- calculates capital gains tax with inflation-adjusted (real) basis, matching Israeli tax law
- **Interactive charts** -- powered by Recharts, showing portfolio growth and depletion across both phases
- **Detailed lot breakdown** -- expandable rows showing exactly which lots are sold each retirement year
- **Bilingual UI** -- full Hebrew and English support with RTL layout
- **Validation** -- results match the [Lazy Investor calculator](https://lazyinvestor.co.il/realtax/)

## Tech Stack

| Layer      | Technology                  |
|------------|-----------------------------|
| Framework  | React 18                    |
| Language   | TypeScript                  |
| Bundler    | Vite 5                      |
| Styling    | Tailwind CSS 3              |
| Charts     | Recharts                    |
| Icons      | Lucide React                |
| Hosting    | Netlify                     |

## Getting Started

### Prerequisites

- Node.js >= 18
- npm

### Install & Run

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Build for Production

```bash
npm run build
npm run preview   # preview the production build locally
```

The output is written to `dist/`.

## Deployment

The project includes a `netlify.toml` for one-click Netlify deployment. See `deploy-instructions.txt` for detailed steps (Git-based or manual CLI).

## Project Structure

```
tax-optimizer/
├── src/
│   ├── App.tsx              # Main application UI
│   ├── main.tsx             # Entry point
│   ├── index.css            # Global styles (Tailwind)
│   ├── locales.ts           # Hebrew & English translations
│   ├── vite-env.d.ts        # Vite type declarations
│   └── lib/
│       └── calculator.ts    # Core simulation logic (accumulation & withdrawal)
├── real_tax_calculation.py  # Reference Python implementation for validation
├── index.html               # HTML entry
├── vite.config.ts           # Vite configuration
├── tailwind.config.js       # Tailwind configuration
├── postcss.config.js        # PostCSS configuration
├── tsconfig.json            # TypeScript configuration
├── netlify.toml             # Netlify build & redirect config
├── deploy-instructions.txt  # Deployment guide
├── description.json         # Repository metadata
└── package.json
```

## How It Works

1. **Accumulation phase** -- The simulator creates a "lot" for each monthly deposit. Each lot tracks its own principal, inflation-adjusted basis, and growth over time.
2. **Withdrawal phase** -- When retirement begins, the simulator sells lots to fund the desired monthly withdrawal using two strategies:
   - **FIFO** -- sells the oldest lots first (higher accumulated gains, more tax now)
   - **LIFO** -- sells the newest lots first (lower gains, less tax now, defers larger tax to the future)
3. **Tax calculation** -- Nominal tax is applied to total profit. Real (inflation-adjusted) tax is applied only to profit exceeding the CPI-adjusted principal, per Israeli tax law.

## License

This project is provided as-is for educational and personal use.
