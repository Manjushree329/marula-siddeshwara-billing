# Marula Siddeshwara Shop – Billing Management

A lightweight billing app for recording daily shop sales and creating date-wise PDF invoices. It runs entirely in the browser; no backend or account is required.

## Features

- Date-based sales entries with editable product, quantity, unit, and amount.
- Product defaults, configurable units, and custom names entered through **Other** (remembered in the product list after saving).
- Daily totals and a selected-date sales table.
- Single-day and date-range PDF invoices with one row per date. Products and quantities are listed together for that day, repeated product/unit entries are combined within the day, and the daily sales total is shown. Date-range invoices keep each day separate. PDF amounts are labeled in INR.
- Local browser storage and JSON backup import/export.
- Responsive layout for phones, tablets, and desktops.

## Run locally

Install Node.js 20 or later, then run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create and preview a production build:

```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages

1. Create a GitHub repository and push this project to its `main` or `master` branch.
2. In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
3. Push to `main` or `master` (or run the workflow manually from the **Actions** tab). The included workflow installs dependencies, builds the site, and publishes `dist` to Pages.

Vite reads the repository name from GitHub Actions and sets the project-site base path automatically. Locally it uses `/`.

## Data and backups

Billing entries are stored in this browser's localStorage. GitHub Pages only serves the static website, so data does not sync between different browsers or devices. Use **Export backup** to download JSON, then **Import backup** on another browser to merge its entries and custom products. Import skips entries whose IDs already exist.

## Notes

- Amounts are entered per transaction; the app does not assume product prices.
- Invoices combine identical product and unit entries only within the same date. Different units remain separate.
- The PDF uses a deep-blue table header and alternating pale-blue rows for printing and readability.
