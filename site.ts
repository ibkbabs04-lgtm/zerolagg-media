import React from "react";
import { projects, services, studio } from "./data";
export const defaults = {
  projects,
  services,
  price: studio.price,
  collection: studio.collection,
  email: import.meta.env.VITE_EMAIL || ("" as string),
  instagram: import.meta.env.VITE_INSTAGRAM || ("" as string),
  media: {
    fashion: "",
    favicon: "/brand/favicon.svg",
    preview: studio.preview,
    about: studio.detail,
    demo: studio.original,
    velora: "",
    studio: "",
    form: "",
    auren: "",
    sound: "",
  } as Record<string, string>,
  copy: {
    eyebrow: "Independent Creative & Advertising Studio",
    first: "MAKE YOUR BRAND",
    second: "IMPOSSIBLE",
    third: "TO IGNORE",
    description:
      "Cinematic advertising, digital design and social content for ambitious brands.",
    aboutTitle: "Based in Edmonton, Canada.",
    about:
      "Zerolagg Media is an independent creative and advertising studio in Edmonton. We create cinematic advertising, product visualizations, digital design and social content for ambitious brands.",
  },
  samples: false,
  rates: [55, 25, 85, 90, 45, 45],
  design: {
    logo: "/brand/primary.svg",
    reel: "",
    motion: true,
    intro: true,
    experiments: true,
    seconds: 7,
    accent: "#315bff",
    background: "#070708",
    foreground: "#f5f5f5",
    sections: [
      "Work",
      "Services",
      "Imagine",
      "Transformation",
      "Process",
      "Founding",
      "Contact",
      "About",
      "FAQ",
    ],
  },
  maintenance: false,
};
export type Site = typeof defaults;
export const SiteContext = React.createContext(defaults);
