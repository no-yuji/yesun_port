# Yesun's Portfolio

Personal portfolio built from your Figma design using **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**, configured for zero-config deployment on **Vercel**.

## Features

- Faithful layered implementation of the Figma night-sky, cloud, red full moon, and Mount Everest scene
- Interactive **Info** flags planted along Everest (`01 · Summit · About`, `02 · Ridge · Work`, `03 · Base · Contact`)
- Interactive **read more..** story modal and **Founder of Lighten** spotlight card
- Subtle scroll parallax on sky/cloud/moon layers, drifting mist ribbons, twinkling stars, and reduced-motion support
- Centralized content configuration in [`src/data/portfolio.ts`](src/data/portfolio.ts)

## Customizing Your Content

Edit [`src/data/portfolio.ts`](src/data/portfolio.ts) to replace placeholder copy, project details, Lighten links, and social/contact handles (`hello@yesun.dev`, GitHub, X, etc.). All static illustrations live in `public/assets/`.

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
