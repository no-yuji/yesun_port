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

const SOCIALS = {
  instagram: { label: "Instagram", handle: "[@yourhandle]" },
  github: { label: "GitHub", handle: "github.com/[yourusername]" },
  linkedin: { label: "LinkedIn", handle: "linkedin.com/in/[yourusername]" },
};

const EXPERIENCE = {
  edusparkSupport: {
    mark: "spark",
    date: "[Month/Year]",
    role: "Backup Engineer & Community Builder",
    organization: "EduSpark",
    description: "Built the EduSpark Discord server and provided technical support for a training program reaching 200+ students in Dornod Province.",
  },
  edusparkVisuals: {
    mark: "spark",
    date: "[Month/Year]",
    role: "Poster & Presentation Contributor",
    organization: "EduSpark",
    description: "Worked on visual poster materials and presentation preparation for program events.",
  },
  readingApp: {
    mark: "book",
    date: "[Month/Year]",
    role: "App Developer (FCS Team)",
    organization: '"Unshih Tsag" Reading App',
    description: "Built a reading-time app to encourage school students to read more books (2nd Place, RISE Program).",
  },
};

/** Supplied by Yesun. Brackets intentionally mark details still to be filled in. */
export const ABOUT_DATA = {
  greeting: "Hi, I'm Yesun",
  portrait: "[INSERT PORTRAIT PHOTO]",
  age: "18 Years old",
  location: "Based in Debrecen, Hungary",
  introduction:
    "A Mongolian Computer Science Engineering student from the small town of Kherlen soum, driven to push far beyond limits and build bold ideas past human imagination. Passionate about programming, graphics, and community-driven tech projects.",
  phone: "[+36 XX XXX XXXX]",
  email: "[your.email@example.com]",
  socials: Object.values(SOCIALS),
  education: [
    { date: "2026 – now", qualification: "BSc Computer Science Engineering", school: "University of Debrecen (Freshman)" },
    { date: "[Start – End Year]", qualification: "Secondary Education", school: "School No. 5, Dornod Province, Mongolia" },
  ],
  achievements: [
    { award: "2nd Place", organization: 'RISE Program, FCS Team ("Unshih Tsag" Reading Time App)', date: "[Year]" },
    { award: "Top 10 Finalist", organization: "Eastern Region Olympiad in Informatics (5 Provinces, Mongolia)", date: "[Year]" },
  ],
  experience: Object.values(EXPERIENCE),
  values: "Curiosity, grit, creativity, teamwork, problem solving.",
  fields: "Software engineering, graphics programming, app development, community tech, UI/UX.",
  skills: [
    { abbreviation: "C++", name: "C++" },
    { abbreviation: "C", name: "C" },
    { abbreviation: "GL", name: "OpenGL" },
    { abbreviation: "Py", name: "Python" },
  ],
};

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
  flags: [
    {
      id: "summit",
      number: "01",
      label: "Summit · About",
      elevation: "8,848m · Summit",
      title: "About Yesun",
      subtitle: "From Kherlen soum to Debrecen.",
      description: ABOUT_DATA.introduction,
      highlights: [
        {
          title: "Computer Science Engineering",
          detail: "BSc student at the University of Debrecen (Freshman), 2026 – now.",
          tag: "Education",
        },
        {
          title: "Community Tech",
          detail: EXPERIENCE.edusparkSupport.description,
          tag: "EduSpark",
        },
        {
          title: "Curiosity & Grit",
          detail: ABOUT_DATA.values,
          tag: "Values",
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
      subtitle: "App development, community tech, and visual contributions.",
      description:
        "My experience includes the FCS Team’s reading-time app and technical and visual contributions to EduSpark in Dornod Province, Mongolia.",
      highlights: [
        {
          title: "Lighten",
          detail:
            "Founder & Product Lead — designing tools and visual experiences guided by the motto 'Enlighten mind, lighten eyes.'",
          tag: "Founder",
          href: "https://github.com",
        },
        {
          title: '"Unshih Tsag" Reading App',
          detail: EXPERIENCE.readingApp.description,
          tag: "FCS Team",
        },
        {
          title: "EduSpark · Technical Support",
          detail: EXPERIENCE.edusparkSupport.description,
          tag: "Community",
        },
        {
          title: "EduSpark · Posters & Presentations",
          detail: EXPERIENCE.edusparkVisuals.description,
          tag: "Visuals",
        },
      ],
      position: { x: 1201, y: 1345 },
    },
    {
      id: "basecamp",
      number: "03",
      label: "Base · Contact",
      elevation: "5,364m · Base Camp",
      title: "Get in Touch",
      subtitle: "Based in Debrecen, Hungary.",
      description:
        "Interested in programming, graphics, app development, and community-driven tech projects. Contact details below are placeholders until I add them.",
      highlights: [
        {
          title: "Email",
          detail: ABOUT_DATA.email,
          tag: "[Placeholder]",
        },
        {
          title: "Phone",
          detail: ABOUT_DATA.phone,
          tag: "[Placeholder]",
        },
        {
          title: "GitHub",
          detail: SOCIALS.github.handle,
          tag: "[Placeholder]",
        },
        {
          title: "Instagram / LinkedIn",
          detail: `${SOCIALS.instagram.handle} · ${SOCIALS.linkedin.handle}`,
          tag: "[Placeholder]",
        },
      ],
      position: { x: 980, y: 1574 },
    },
  ] as FlagSection[],
};
