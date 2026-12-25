import React, { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { SiteContext, type Site } from "./site";
import App from "./App";
export function BrandRoom() {
  const names = [
    "primary",
    "reveal",
    "profile",
    "favicon",
    "watermark",
    ...["monogram", "symbol", "wordmark", "horizontal"].flatMap((n) =>
      ["white", "blue", "black"].map((c) => n + "-" + c),
    ),
  ];
  return (
    <>
      <h3>Identity / Zerolagg</h3>
      <p>
        A · Negative-space ZL
        <br />B · Interlocking ZL, selected for its compact silhouette
        <br />C · Custom geometric wordmark
      </p>
      <div className="fields">
        {names.map((n) => (
          <figure key={n}>
            <div
              style={{
                background: n.includes("black") ? "#eee" : "#070708",
                padding: "8%",
              }}
            >
              <img
                style={{ objectFit: "contain" }}
                src={"/brand/" + n + ".svg"}
                alt={n}
              />
            </div>
            <figcaption>
              {n} ·{" "}
              <a download href={"/brand/" + n + ".svg"}>
                SVG ↓
              </a>{" "}
              {n !== "reveal" && (
                <a download href={"/brand/" + n + ".png"}>
                  PNG ↓
                </a>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
      <h3>Space Grotesk / Headlines</h3>
      <p>Inter / Body text and controls</p>
      <small>IBM Plex Mono / Technical labels</small>
      {["#070708", "#111114", "#F5F5F5", "#99999F", "#315BFF"].map((c) => (
        <p key={c} style={{ borderLeft: "50px solid " + c, paddingLeft: 12 }}>
          {c}
        </p>
      ))}
    </>
  );
}
export function Preview({ site, close }: { site: Site; close: () => void }) {
  const [root, set] = useState<HTMLElement>(),
    [page, go] = useState("home");
  const ref = useRef<HTMLDialogElement>(null);
  React.useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} className="privatePreview" onClose={close}>
      <div className="bar">
        <button onClick={close}>← Exit preview</button>
        <select
          aria-label="Preview page"
          value={page}
          onChange={(e) => go(e.target.value)}
        >
          {[
            "home",
            "work",
            "services",
            "contact",
            "about",
            ...(site.design.experiments ? ["lab"] : []),
            ...site.projects.filter((p) => p.ready).map((p) => p.id),
          ].map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        Unsaved preview · links and submission disabled
      </div>
      <iframe
        srcDoc="<!doctype html><html><head></head><body></body></html>"
        title="Private website preview"
        onLoad={(e) => {
          const doc = e.currentTarget.contentDocument!;
          document
            .querySelectorAll("link[rel=stylesheet],style")
            .forEach((n) => doc.head.append(n.cloneNode(true)));
          doc.documentElement.style.cssText =
            "--white:" +
            site.design.foreground +
            ";--blue:" +
            site.design.accent +
            ";--paper:" +
            site.design.background;
          doc.addEventListener(
            "click",
            (event) => {
              if ((event.target as Element).closest("a"))
                event.preventDefault();
            },
            true,
          );
          doc.addEventListener(
            "submit",
            (event) => {
              event.preventDefault();
              event.stopImmediatePropagation();
            },
            true,
          );
          set(doc.body);
        }}
      />
      {root &&
        createPortal(
          <SiteContext.Provider
            value={{ ...site, projects: site.projects.filter((p) => p.ready) }}
          >
            <App page={page} />
          </SiteContext.Provider>,
          root,
        )}
    </dialog>
  );
}
type Props = {
  site: Site;
  edit: (fn: (s: Site) => void) => void;
  media: { id: string; name: string }[];
  videos: { id: string; name: string }[];
};
export function Controls({ site, edit, media, videos }: Props) {
  const d = site.design;
  const order = d.sections.filter((n) => n !== "About" && n !== "FAQ");
  function move(i: number, j: number) {
    edit((s) => {
      const a = order.slice();
      [a[i], a[j]] = [a[j], a[i]];
      s.design.sections = [...a, "About", "FAQ"];
    });
  }
  return (
    <>
      <h3>Visual identity</h3>
      <label>
        Website logo
        <select
          value={d.logo}
          onChange={(e) => edit((s) => (s.design.logo = e.target.value))}
        >
          {[
            "primary",
            "horizontal-white",
            "symbol-white",
            "monogram-white",
            "wordmark-white",
          ].map((n) => (
            <option key={n} value={"/brand/" + n + ".svg"}>
              {n}
            </option>
          ))}
          {media.map((m) => (
            <option key={m.id} value={"/media/" + m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </label>
      {(["accent", "background", "foreground"] as const).map((k) => (
        <label key={k}>
          {k}
          <input
            type="color"
            value={d[k]}
            onChange={(e) => edit((s) => (s.design[k] = e.target.value))}
          />
        </label>
      ))}
      <h3>Motion and experiments</h3>
      {(["intro", "motion", "experiments"] as const).map((k) => (
        <label key={k}>
          <input
            type="checkbox"
            checked={d[k]}
            onChange={(e) => edit((s) => (s.design[k] = e.target.checked))}
          />
          {k}
        </label>
      ))}
      <label>
        Seconds per scene · {d.seconds}
        <input
          type="range"
          min="3"
          max="18"
          value={d.seconds}
          onChange={(e) => edit((s) => (s.design.seconds = +e.target.value))}
        />
      </label>
      <label>
        Hero video
        <select
          value={d.reel}
          onChange={(e) => edit((s) => (s.design.reel = e.target.value))}
        >
          <option value="">Image sequence</option>
          {videos.map((m) => (
            <option key={m.id} value={"/video/" + m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </label>
      <h3>Homepage order</h3>
      {order.map((name, i) => (
        <div key={name} className="flex gap-6 py-3">
          <span className="grow">{name}</span>
          <button
            aria-label={"Move " + name + " up"}
            disabled={!i}
            onClick={() => move(i, i - 1)}
          >
            ↑
          </button>
          <button
            aria-label={"Move " + name + " down"}
            disabled={i === order.length - 1}
            onClick={() => move(i, i + 1)}
          >
            ↓
          </button>
        </div>
      ))}
    </>
  );
}
