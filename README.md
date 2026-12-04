# Albion Market Profit Scanner

A real-time market analysis and profit calculation tool for **Albion Online**. Built with React, TypeScript, and Tailwind CSS, the application fetches live market order data from the [Albion Online Data Project (AODP)](https://www.albion-online-data.com/) across all three game servers and evaluates profitable trading, crafting, refining, and enchanting routes.

## Features

- **Multi-Server Live Data:** Switch between **Americas (West)**, **Europe**, and **Asia (East)** servers with automatic request batching, local caching, and offline demo data fallback.
- **Multiple Profit Strategies:**
  - **City-to-City & Same-City Flipping:** Compare instant buy/sell orders and place-order margins across specific city pairs or scan all routes simultaneously.
  - **Black Market Transport:** Identify high-margin Royal City and Caerleon runs to the Caerleon Black Market, complete with Red Zone transport warnings.
  - **Crafting Calculator:** Accounts for Resource Return Rate (RRR) presets (including Royal City bonuses and Focus), station nutrition usage fees, and material costs.
  - **Enchanting:** Calculates upgrade margins using exact Rune, Soul, and Relic slot requirements (`96`, `192`, `288`, `384`).
  - **Refining:** Evaluates raw-to-refined profit across cities while factoring in regional refining bonuses.
- **Granular Filtering & Risk Controls:** Filter by Tier (`T4`–`T8`), Enchantment (`.0`–`.4`), Quality (`Normal` through `Masterpiece`), Premium vs. Non-Premium tax rates, minimum profit/ROI, and maximum price age to avoid stale listings.
- **Breakdown & Batch Tools:** Inspect step-by-step cost and tax math for any item, copy formatted shopping lists to your clipboard, and calculate total investment, silver profit, and cargo weight for bulk runs.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- `npm` (included with Node.js)

## Installation & Local Setup

1. Clone the repository:

    git clone https://github.com/your-username/albion-market-profit-scanner.git
    cd albion-market-profit-scanner

2. Install dependencies:

    npm install --legacy-peer-deps

3. Start the development server:

    npm run dev

4. Open the local URL shown in your terminal (typically `http://localhost:5173` or `http://localhost:3000`).

## Building for Production

To compile an optimized production bundle into the `dist/` directory:

    npm run build

## Data Source & Disclaimer

Market prices are sourced from the community-maintained **Albion Online Data Project** API. Because in-game market data relies on players running the AODP client, always verify live order book depth and listing timestamps in-game before committing large amounts of silver.
