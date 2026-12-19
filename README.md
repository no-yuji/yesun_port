# Yesun's Portfolio

Personal portfolio built from your Figma design using **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**, configured for zero-config deployment on **Vercel**.

## Features

- Full-length, scrollable 1440 × 2796 mountain composition using `public/hero-poster.jpg` and the original proportional layout; no sliced layers or WebGL required
- Optional live **YOU FOUND YESUN.** typography and interactive **Founder of Lighten** card
- Three seamless gradient-mist layers (25s / 38s / 55s), synchronized warm sun/peak glows, and slow Ken Burns micro-drift
- One lightweight canvas for 50–130 timestamp-driven stars, subtle cross glints, and rising dust; DPR capped at 2
- Time-based damped pointer parallax, capped at ±10px and limited to fine pointers
- Off-screen/hidden-tab pause, live reduced-motion support with static stars, and a manual pause button
- Original on-mountain flag buttons, curved scroll arrow, fixed expedition navigation, and About, Work, Contact, and Lighten dialogs
- Monochrome editorial resume at `/about`, also available from **read more..** and **Summit · About**, with Yesun’s education, EduSpark experience, achievements, and skills
- Centralized content configuration in [`src/data/portfolio.ts`](src/data/portfolio.ts)

## Customizing Your Content

Edit `ABOUT_DATA` in [`src/data/portfolio.ts`](src/data/portfolio.ts) to update the resume. Bracketed contact details, social handles, dates, and the portrait are intentional placeholders; they are displayed as text, not active links. Replace the portrait placeholder in [`AboutResume.tsx`](src/components/AboutResume.tsx) when a real photo is available. `PORTFOLIO_DATA` contains the mountain checkpoint copy and the unchanged Lighten content. All static illustrations live in `public/assets/`.

### Poster and overlay settings

The supplied [Figma artwork](https://www.figma.com/design/HGHqS5y3Gj0XoO42D3Zm76/yesun-s-portfolio?node-id=1-7) is flattened into **`public/hero-poster.jpg`**. Only the baked headline/read-more/arrow in the empty upper-left sky were cleared for live controls; the illustration remains one image. The scene preserves its original 1440 × 2796 proportions instead of cropping into one viewport, so you can scroll from the sky through the entire mountain. Below 640px, the readable introduction/card appear above the scene as before. The flag coordinates and dialog data remain in `PORTFOLIO_DATA`; the checkpoint bar stays fixed while scrolling.

- In [`PortfolioScene.tsx`](src/components/PortfolioScene.tsx), set `SHOW_LIVE_TYPOGRAPHY = false` if the headline and founder card are already baked into the poster. The accessible heading remains available to screen readers.
- In [`atmosphere.ts`](src/lib/atmosphere.ts), `HERO_ARTWORK` defines the sun, mountain peak, and conservative dark-sky boundary as normalized source-image coordinates (0–1). Anchors and the canvas clip follow the actual cover crop and overscan at every viewport size.
- The mist uses repeating soft radial gradients with a one-tile transform loop, not animated blur filters. Star glow sprites are rasterized once and reused without per-frame `shadowBlur`.

## Local Development

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

```bash
# Create an optimized production build
npm run build

# Preview the production build locally
npm run start
```

```bash
# Animation lifecycle, DPR, reduced motion, refresh-rate, and parallax regression checks
npm test

# TypeScript without touching generated build-info files
npm run typecheck
```

## Deploying to Vercel

Next.js is natively supported by Vercel with zero extra configuration (`vercel.json` is not required).

### Option 1: Deploy via Vercel Dashboard (Recommended)

1. Push this repository to GitHub, GitLab, or Bitbucket:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio commit"
   git branch -M main
   git remote add origin <your-repository-url>
   git push -u origin main
   ```
2. Go to [vercel.com/new](https://vercel.com/new) and sign in.
3. Click **Import Project** and select your repository.
4. Confirm the detected settings:
   - **Framework Preset**: `Next.js`
   - **Root Directory**: `./`
   - **Build Command**: `next build` (auto-detected)
   - **Output Directory**: `.next` (auto-detected)
5. Click **Deploy**. Every push to `main` automatically deploys to production, and pull requests create preview URLs.

### Option 2: Deploy via Vercel CLI

1. Install the Vercel CLI globally:
   ```bash
   npm install -g vercel
   ```
2. Log in to your Vercel account:
   ```bash
   vercel login
   ```
3. Run a preview deployment from the project root:
   ```bash
   vercel
   ```
4. Deploy to production:
   ```bash
   vercel --prod
   ```

## Custom Domain (Optional)

1. Open your project in the **Vercel Dashboard**.
2. Go to **Settings** → **Domains**.
3. Add your domain (e.g. `yesun.dev`) and follow the DNS records shown by Vercel.
