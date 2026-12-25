import { projects } from "./data";
export type Industry = {
  slug: string;
  name: string;
  headline: string[];
  intro: string;
  image: string;
  alt: string;
  campaigns: string[];
  services: string[][];
  faq: string[][];
  published: boolean;
};
const automotive: Industry = {
  slug: "automotive",
  name: "Automotive",
  published: true,
  headline: ["YOU PERFECT THE FINISH.", "WE MAKE SURE PEOPLE SEE IT."],
  intro:
    "Cinematic advertising and social content for independent automotive businesses in Edmonton and across Canada.",
  image: "/studio.webp",
  alt: "Black performance coupe under studio lights",
  campaigns: ["obsidian", "apex"],
  services: [
    [
      "Auto Detailing",
      "/3.webp",
      "Turn a full day in the bay into a short before-and-after edit. We match angles and lighting so customers can see what changed.",
    ],
    [
      "Ceramic Coating",
      "/2.webp",
      "Show surface prep, application and the first rinse in a product film. Pair it with an aftercare carousel.",
    ],
    [
      "Paint Protection Film",
      "/4.webp",
      "Combine close-ups of film installation with coverage graphics that explain the difference between partial and full protection.",
    ],
    [
      "Window Tinting",
      "/1.webp",
      "Compare interior and exterior views in consistent light and introduce the film options available at your shop.",
    ],
    [
      "Automotive Customization",
      "/5.webp",
      "Build anticipation for a wrap, wheel upgrade or custom build with progress clips and a cinematic final reveal.",
    ],
  ],
  faq: [
    [
      "Do you need to visit our shop?",
      "No. We provide a shot list for your phone and edit the clips you share remotely. The founding project uses your footage and excludes on-site filming.",
    ],
    [
      "Can we use footage from earlier jobs?",
      "Yes. Share original files you have permission to use. We’ll identify usable shots and flag anything else we need.",
    ],
    [
      "Do you use AI to change vehicle results?",
      "No. AI can help with concept development and commercial scenes. Before-and-after edits show the actual work recorded in your shop.",
    ],
    [
      "What if we need a full launch campaign?",
      "Request a custom quote with your service, launch date and channels. We’ll scope the production and deliverables around your brief.",
    ],
  ],
};
export const drafts = [
  "ecommerce",
  "beauty",
  "fitness",
  "hospitality",
  "home-services",
].map((slug) => ({
  slug,
  published: false,
  headline: [],
  intro: "",
  name: slug,
  image: "",
  alt: "",
  campaigns: [],
  services: [],
  faq: [],
}));
export const industries: Industry[] = [automotive, ...drafts].filter(
  (i) =>
    i.published &&
    i.headline.length &&
    i.image &&
    i.intro &&
    i.services.length &&
    i.faq.length &&
    i.campaigns.some((id) => projects.some((p) => p.id === id)),
);
