# Yesun's Portfolio

Personal portfolio built from your Figma design using **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**, configured for zero-config deployment on **Vercel**.

## Features

- Layered scene from the Figma design: night sky, cumulus bank, red moon and Mount Everest, scaled from a 1440 × 2796 artboard
- Hero overlay: **Y.** wordmark, tagline, **YOU FOUND YESUN.** headline, **Founder of Lighten** card, and the checkpoint pill. It floats over the first screen on tablet and desktop, and stacks above the scene on phones
- Three interactive **Info** flags planted along Everest (`01 · Summit · About`, `02 · Ridge · Work`, `03 · Base · Contact`)
- **Anti-gravity animation engine** ([`src/lib/antiGravity.ts`](src/lib/antiGravity.ts)), one `requestAnimationFrame` loop:
  - **WebGL cloud shader**: the cumulus bank is warped live on the GPU. Billows boil upward, cloud masses lift and sink on their own, the pointer stirs a vortex, and a click sends out a shockwave ring that throws the clouds up
  - **Floating little clouds**: mist ribbons and small clouds hover on spring and buoyancy physics. They tilt with momentum, get pushed by the pointer, and lag upward when you scroll
  - **Vapor and ice motes**: canvas particles that fall *upwards*, swirling around the cursor and bursting on click
- **Pause motion** toggle freezes every animation in place. With `prefers-reduced-motion` the scene stays still and the toggle shows "Reduced motion"
- Static illustration fallback when WebGL is unavailable
- Centralized content configuration in [`src/data/portfolio.ts`](src/data/portfolio.ts)

## Customizing Your Content

Edit [`src/data/portfolio.ts`](src/data/portfolio.ts) to replace placeholder copy, project details, Lighten links, and social/contact handles (`hello@yesun.dev`, GitHub, X, etc.). All static illustrations live in `public/assets/`. The hero overlay styles live in [`src/app/globals.css`](src/app/globals.css).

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
