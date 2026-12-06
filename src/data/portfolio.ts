export interface FlagSection {
  id: "summit" | "ridge" | "basecamp";
  number: string;
  label: string;
  elevation: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: {
    title: string;
    detail: string;
    tag?: string;
    href?: string;
  }[];
  /** Coordinates in the 1440x2796 Figma artboard */
  position: {
    x: number;
    y: number;
  };
}

export interface SocialLink {
  label: string;
  href: string;
  handle: string;
}

export const PORTFOLIO_DATA = {
  hero: {
    line1: "YOU FOUND",
    line2: "YESUN.",
    readMoreLabel: "read more..",
  },
  lightenCard: {
    badge: "FOUNDER OF",
    brand: "LIGHTEN",
    suffix: ".",
    tagline: "Enlighten mind, lighten eyes.",
    description:
      "Lighten is an initiative and product studio focused on clarity — crafting thoughtful digital experiences, visual tools, and ideas that illuminate complexity.",
    ctaLabel: "Explore Lighten",
    ctaHref: "#lighten",
  },
  aboutModal: {
    eyebrow: "THE CLIMB",
    title: "Builder, designer, and founder of Lighten.",
    bio: [
      "Welcome to my corner of the night sky. I design and engineer products that blend visual storytelling with sharp, intuitive software.",
      "Follow the trail down the mountain or click any of the three red expedition flags planted along the ridge to explore my work, philosophy, and ways to connect.",
    ],
    quickStats: [
      { label: "Focus", value: "Design & Product Engineering" },
      { label: "Venture", value: "Founder of Lighten" },
      { label: "Status", value: "Building & Open to Collabs" },
    ],
  },
  flags: [
    {
      id: "summit",
      number: "01",
      label: "Summit · About",
      elevation: "8,848m · Summit",
      title: "Vision & Story",
      subtitle: "Enlighten mind, lighten eyes.",
      description:
        "I believe great software feels like reaching a clear ridge above the clouds — calm, deliberate, and unmistakable. My work bridges visual direction, interactive front-end craft, and product strategy.",
      highlights: [
        {
          title: "Design-First Engineering",
          detail:
            "Translating atmospheric, story-driven concepts from Figma into fast, accessible production interfaces.",
          tag: "Craft",
        },
        {
          title: "Systems & Motion",
          detail:
            "Building layered visual worlds with purposeful parallax, micro-interactions, and clean architecture.",
          tag: "Interactive",
        },
        {
          title: "Clarity Over Noise",
          detail:
            "Stripping away clutter so the essential signal shines through — in typography, UX, and code.",
          tag: "Ethos",
        },
      ],
      position: { x: 1103, y: 1026 },
    },
    {
      id: "ridge",
      number: "02",
      label: "Ridge · Work",
      elevation: "7,200m · East Ridge",
      title: "Lighten & Selected Work",
      subtitle: "Products & experiments built from the ground up.",
      description:
        "From founding Lighten to shipping interactive web experiences, here are a few milestones along the climb. Replace these placeholders with your live case studies in src/data/portfolio.ts.",
      highlights: [
        {
          title: "Lighten",
          detail:
            "Founder & Product Lead — designing tools and visual experiences guided by the motto 'Enlighten mind, lighten eyes.'",
          tag: "Founder",
          href: "https://github.com",
        },
        {
          title: "Interactive Web Systems",
          detail:
            "Custom Next.js & TypeScript builds pairing editorial typography with GPU-smooth vector & canvas scenes.",
          tag: "Next.js · TypeScript",
        },
        {
          title: "Visual Direction & UI Kits",
          detail:
            "End-to-end brand identity, Figma component libraries, and production React implementations.",
          tag: "Figma · Design Systems",
        },
      ],
      position: { x: 1201, y: 1345 },
    },
    {
      id: "basecamp",
      number: "03",
      label: "Base · Contact",
      elevation: "5,364m · Base Camp",
      title: "Let's Build Together",
      subtitle: "Reach out for collaborations, product builds, or a conversation.",
      description:
        "Always excited to connect with fellow founders, designers, and engineers. Update these links with your real handles in src/data/portfolio.ts before deploying to Vercel.",
      highlights: [
        {
          title: "Email",
          detail: "hello@yesun.dev — fastest way to reach me for projects or inquiries.",
          tag: "Direct",
          href: "mailto:hello@yesun.dev",
        },
        {
          title: "GitHub",
          detail: "Open-source experiments, prototypes, and production web apps.",
          tag: "Code",
          href: "https://github.com",
        },
        {
          title: "X / LinkedIn",
          detail: "Sharing design notes, Lighten updates, and works in progress.",
          tag: "Social",
          href: "https://x.com",
        },
      ],
      position: { x: 980, y: 1574 },
    },
  ] as FlagSection[],
  socials: [
    { label: "Email", href: "mailto:hello@yesun.dev", handle: "hello@yesun.dev" },
    { label: "GitHub", href: "https://github.com", handle: "@yesun" },
    { label: "X", href: "https://x.com", handle: "@yesun" },
  ] satisfies SocialLink[],
};
