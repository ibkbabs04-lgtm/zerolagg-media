export const studio = {
  preview: "/social.jpg",
  detail: "/texture.webp",
  original: "/original.webp",
  price: 199,

  collection: [
    "Three short-form video edits",
    "Three branded promotional graphics",
    "Captions",
    "Creative direction",
    "One revision round",
    "Client-provided footage",
    "No ongoing commitment",
  ],
};
export const services = [
  [
    "AI Commercial Production",
    "/velora.webp",
    "We storyboard your commercial, use AI to explore scenes and lighting, then edit and grade the final sequence around your product. You approve the look before production.",
  ],
  [
    "Social Media Content",
    "/form.webp",
    "Turn launches and everyday footage into short vertical edits, social posts and captions for the channels your audience uses.",
  ],
  [
    "Product Visualization",
    "/sound.webp",
    "From a packaging reference to a fully lit scene, we build product images that show shape, texture and scale for storefronts and campaigns.",
  ],
  [
    "Creative Campaigns",
    "/apex.webp",
    "We develop a central idea, a visual language and a sequence of ads that carry the story from first impression to launch.",
  ],
  [
    "Content Strategy",
    "/auren.webp",
    "We map your audience’s questions to stories, shot lists and a publishing calendar built around your goals.",
  ],
  [
    "Digital Design",
    "/texture.webp",
    "We translate your identity into web banners, digital ads, social carousels and launch graphics with consistent type, colour and composition.",
  ],
];
export const categories = [
  "All Work",
  "Automotive",
  "Products",
  "Beauty",
  "Sports",
  "Commercials",
  "Digital Design",
];
export const slides = [
  ["Luxury fragrance", "velora", "Amber fragrance bottle in sculpted light"],
  ["Automotive", "studio", "Black performance coupe under studio lights"],
  ["Athletic footwear", "form", "Silver running shoe with orange detailing"],
  ["Skincare", "auren", "Frosted skincare bottle with a silver cap"],
  ["Fashion", "fashion", "Sculptural pleats in a crimson studio"],
  ["Technology", "sound", "Titanium over-ear headphones"],
];
export const steps = [
  [
    "Discover",
    "Tell us about your brand, your audience and the product or service you want to highlight. We agree on a creative direction.",
  ],
  [
    "Direct",
    "Send your brand files, product references or smartphone footage through a private folder. We’ll provide a shot list if needed.",
  ],
  [
    "Create",
    "We select the strongest frames, grade the footage and build graphics. You review the first cut and send feedback.",
  ],
  [
    "Refine",
    "Share consolidated feedback. We revise the cut and graphics and ask you to approve the final version.",
  ],
  [
    "Deliver",
    "Receive approved exports sized for each channel, with captions and recommendations for when to post.",
  ],
];
export type Project = {
  id: string;
  tags: string[];
  service: string;
  hero: string;
  detail: string;
  overview: string;
  objective: string;
  direction: string;
  palette: string[];
  headline: string;
  social: string;
  cta: string;
  video?: string;
  captions?: string;
  ready: boolean;
};
export const projects: Project[] = [
  {
    id: "obsidian",
    ready: true,
    service: "Automotive Detailing",
    tags: ["Automotive", "Digital Design"],
    hero: "/obsidian.webp",
    detail: "/beads.webp",
    overview:
      "This study explores the final steps of a detailing service through the movement of light and water on black paint.",
    objective:
      "Make the finish tangible. Pair a full silhouette with a close study of how water gathers on the surface.",
    direction:
      "Long silver reflections carve out the bodywork. Tight, almost abstract details interrupt the stillness of the studio.",
    palette: ["#080808", "#5B6166", "#C5CACF"],
    headline: "Depth in every drop.",
    social: "Water meets its match.",
    cta: "Explore ceramic coating",
  },
  {
    id: "apex",
    ready: true,
    service: "Paint Protection & Performance",
    tags: ["Automotive", "Commercials", "Sports"],
    hero: "/apex.webp",
    detail: "/film.webp",
    overview:
      "This study connects the precision of film installation with the speed of a track car.",
    objective:
      "Give an almost invisible product a clear visual role by following the vulnerable leading edge of the car.",
    direction:
      "Electric blue paint, oblique type and technical markings carry the energy of the circuit into the installation bay.",
    palette: ["#081428", "#165BFF", "#EEF2FA"],
    headline: "Built for impact.",
    social: "Protect the leading edge.",
    cta: "Choose your PPF coverage",
  },
  {
    id: "velora",
    ready: true,
    service: "Luxury Fragrance",
    tags: ["Products", "Beauty", "Commercials"],
    hero: "/velora.webp",
    detail: "/texture.webp",
    overview:
      "A fragrance launch imagined through the changing light of an evening.",
    objective:
      "Translate the warmth of an amber fragrance into a visual cue that reads before the copy appears.",
    direction:
      "Light catches the edges of cut glass. Gold reflections fade into black, leaving space for a restrained serif headline.",
    palette: ["#140D08", "#A36025", "#FFE4AE"],
    headline: "After the light fades.",
    social: "Amber, after hours.",
    cta: "Explore the fragrance",
  },
  {
    id: "form",
    ready: true,
    service: "Athletic Footwear",
    tags: ["Sports", "Products", "Digital Design"],
    hero: "/form.webp",
    detail: "/mesh.webp",
    overview: "A running shoe suspended in the split second between strides.",
    objective:
      "Build a launch image around the spring of the sole and the lightness of the upper.",
    direction:
      "Tilted type and flashes of orange pull the eye forward. A close crop on the weave brings the focus back to construction.",
    palette: ["#141518", "#CFD3D7", "#FF6426"],
    headline: "Find your stride.",
    social: "Every thread in motion.",
    cta: "Explore the shoe",
  },
  {
    id: "auren",
    ready: true,
    service: "Premium Skincare",
    tags: ["Beauty", "Products", "Digital Design"],
    hero: "/auren.webp",
    detail: "/serum.webp",
    overview: "A quiet study of the moment a morning skincare ritual begins.",
    objective:
      "Introduce the serum through its texture and packaging, keeping the routine simple and tactile.",
    direction:
      "Pale sage, silver and frosted glass soften the light. A single suspended drop sets the rhythm of the social post.",
    palette: ["#24352A", "#B6C8AD", "#F9F7EE"],
    headline: "A moment of stillness.",
    social: "Begin with a drop.",
    cta: "Explore the ritual",
  },
].filter((p) => p.ready && p.hero && p.detail);
export const interests = [
  "Founding Collection",
  ...services.map((s) => s[0]),
  "Custom quote",
  "Free Creative Audit",
  "Ongoing partnership",
  "Other",
];
