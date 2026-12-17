# RJ19 Bakes — Baked by Khushi

Official storefront and showcase website for **RJ19 Bakes**, a 100% Pure Veg & Eggless home bakery in Palanpur, Surat offering celebration cakes, mini Bento boxes, and small-batch gourmet cookies.

## Features

- **Celebration Cakes & Bento Menu**: Interactive catalog with size selection (`250g Bento`, `0.5 kg`, `1 kg`, `1.5 kg`, `2 kg`), custom cake inscriptions, search, and category filtering.
- **10 Artisan Cookie Varieties (300g Packets)**: Butter, Ajwain, Chocolate, Nankhatai, Ragi, Choco Chips, Kaju Pista, Oats & Berries, Jeera, and Badam cookies (₹160 – ₹260 per 300g packet, plus 500g & 1kg packs).
- **Customer Reviews Gallery**: Verified Hinglish celebration reviews with customer cake photos and lightbox previews.
- **Interactive Order Bag & Automatic Order Alerts**: Live pricing calculation, Home Pickup & Local Delivery options (free delivery over ₹1,200), server-side order verification, and automatic order notifications to Khushi's WhatsApp (`6376660957`) and Email (`rj19bakes@gmail.com`) via `server.ts`.
- **Baker Order Desk & Out-of-Town Control**: Passcode-protected Baker Desk (and private per-order decision links inside order alerts) allowing Khushi to Accept or Reject orders with custom/Out-of-Town reasons and trigger customer updates, plus a global Out-of-Town banner toggle.
- **Founder Story & Baking Classes**: Khushi's baking journey and waitlist signup for women's home baking classes.
- **Interactive Google Map**: Integrated Google Maps view (`@vis.gl/react-google-maps`) pinned to the home kitchen in Palanpur, Surat.

## Location & Contact

- **Address**: B201 Globcon Splendora, Palanpur, Surat, Pincode 395009
- **Email**: `rj19bakes@gmail.com`
- **Phone / WhatsApp**: `6376660957`
- **Instagram**: `@rj19_bakes`

## Tech Stack

- React 19 + TypeScript + Vite
- Express (`server.ts`) + Nodemailer (SMTP) + Meta WhatsApp Cloud API / Twilio / CallMeBot adapters
- Tailwind CSS v4
- `@vis.gl/react-google-maps` (Maps JavaScript API & Places API)
- Lucide React Icons

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and fill in your three core variables:
   ```bash
   cp .env.example .env
   ```
   - `OWNER_EMAIL`: Business owner email for order alerts (defaults to `rj19bakes@gmail.com`).
   - `BAKER_PASSCODE`: Private passcode for signing into the Baker Order Desk and securing Accept/Reject decision links.
   - `WEB3FORMS_ACCESS_KEY`: Web3Forms access key for automatic order alert emails.

3. **Run development server (frontend + `/api/*` backend on port 3000)**:
   ```bash
   npm run dev
   ```

4. **Run unit tests & typecheck**:
   ```bash
   npm test
   npm run lint
   ```

5. **Deploy Full-Stack on Vercel (Recommended)**:
   This project includes `vercel.json` and serverless API routing (`/api/index.ts`) so both the storefront and `/api/*` order notification endpoints run seamlessly on Vercel:
   1. Push this repository to GitHub.
   2. Import the repository in **Vercel → Add New → Project** (Framework Preset: **Vite**).
   3. Add your three Environment Variables in **Vercel → Settings → Environment Variables**:
      - `OWNER_EMAIL`
      - `BAKER_PASSCODE`
      - `WEB3FORMS_ACCESS_KEY`
      (Optional overrides like `PUBLIC_SITE_URL`, `SESSION_SECRET`, `SMTP_*`, or `VITE_GOOGLE_MAPS_API_KEY` are only needed if you want custom domains or extra channels.)
   4. Click **Deploy**.

6. **Host on GitHub Pages (Static Frontend Only)**:
   This repository includes `.github/workflows/deploy.yml`:
   1. Push this project to a GitHub repository on the `main` branch.
   2. In your GitHub repo, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
   3. In **Settings → Secrets and variables → Actions**, add `VITE_WEB3FORMS_ACCESS_KEY`, `VITE_PUBLIC_SITE_URL`, and `VITE_GOOGLE_MAPS_API_KEY`.

7. **Build & run locally in production (Node server)**:
   ```bash
   npm run build
   npm start
   ```

