import { study } from "./study";
import React from "react";
import { renderToString } from "react-dom/server";
import App from "./App";
import { industries } from "./industries";
import { SiteContext, defaults, type Site } from "./site";
export { defaults };
export function render(html: string, route: string, source: Site) {
  const projects = source.projects.filter((p) => p.ready);
  const site = { ...source, projects };
  const pages: Record<string, string> = {
    lab: "Creative Lab",
    "brand-simulator": "Brand Simulator",
    "creative-brief": "Visual Creative Brief",
    sample: "Sample Advertisement Application",
    connect: "Connect",
    terms: "Terms",
    home: "Independent Creative & Advertising Studio in Edmonton",
    services: "Creative Production, Digital Design and Social Content",
    work: "Selected Concept Projects",
    industries: "Industries",
    about: "About Our Edmonton Studio",
    contact: "Start a Project",
    privacy: "Privacy Policy",
    404: "Page Not Found",
  };
  if (!site.design.experiments) {
    delete pages.lab;
    delete pages["brand-simulator"];
  }
  for (const i of industries)
    pages[i.slug] = i.name + " Advertising & Content Production";
  for (const p of projects)
    pages[p.id] = study(p.id).toUpperCase() + " — " + p.service + " Concept Campaign";

  if (route === "sitemap.xml")
    return {
      status: 200,
      body:
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        Object.keys(pages)
          .filter((p) => p !== "404" && (site.samples || p !== "sample"))
          .map(
            (p) =>
              "<url><loc>https://zerolagg.com/" +
              (p === "home" ? "" : p) +
              "</loc></url>",
          )
          .join("") +
        "</urlset>",
    };
  const page =
    route === "admin" ? "admin" : Object.hasOwn(pages, route) ? route : "404";
  if (page === "admin") pages.admin = "Owner sign in";
  const escape = (s: string) =>
    s
      .replaceAll("&", "&amp;")
      .replaceAll('"', "&quot;")
      .replaceAll("<", "&lt;");
  const name = pages[page];
  const industry = industries.find((i) => i.slug === page);
  const project = projects.find((p) => p.id === page);
  const url = "https://zerolagg.com/" + (page === "home" ? "" : page);
  const title = escape(name + " | Zerolagg Media");
  const desc = escape(
    project?.overview ||
      industry?.intro ||
      name +
        ". Zerolagg Media creates cinematic advertising, product visualizations, digital design and social content for ambitious brands.",
  );
  const seo =
    `<title>${title}</title><meta property="og:image" content="https://zerolagg.com${project?.hero || industry?.image || site.media.preview}"><meta name="description" content="${desc}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}">` +
    (page === "404" || page === "admin"
      ? '<meta name="robots" content="noindex">'
      : '<link rel="canonical" href="' + url + '">');

  const admin = page === "admin";
  const content = admin
    ? ""
    : renderToString(
        <SiteContext.Provider value={site}>
          <App page={page} />
        </SiteContext.Provider>,
      );
  const { accent, background, foreground, motion } = site.design;
  const theme = admin
    ? ""
    : "<style>:root{--blue:" +
      accent +
      ";--paper:" +
      background +
      ";--white:" +
      foreground +
      "}" +
      (motion
        ? ""
        : "*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}") +
      "</style>";
  const payload = admin
    ? ""
    : '<script type="application/json" id="site">' +
      JSON.stringify(site).replaceAll("<", "\\u003c") +
      "</script>";
  return {
    status: page === "404" ? 404 : 200,
    body: html
      .replace("/z.svg", site.media.favicon)
      .replace("<!--seo-->", () => seo + theme + payload)
      .replace("<body>", '<body data-page="' + page + '">')
      .replace("<!--app-->", () => content),
  };
}
