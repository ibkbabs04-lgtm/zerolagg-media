import React, { useRef, useState, useEffect, useContext } from "react";
import { directions, industriesDemo } from "./experience";
import { SiteContext } from "./site";
import type { Project } from "./data";

export function Opening() {
  const [visible, set] = useState(false);
  const { design } = useContext(SiteContext);
  useEffect(() => {
    if (
      !design.intro ||
      !design.motion ||
      matchMedia("(prefers-reduced-motion:reduce)").matches ||
      location.hash
    )
      return;
    try {
      if (sessionStorage.getItem("zl-seen")) return;
      sessionStorage.setItem("zl-seen", "1");
    } catch {
      return;
    }
    set(true);
    const close = () => set(false);
    const timer = setTimeout(close, 1450);
    window.addEventListener("keydown", close);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", close);
    };
  }, []);
  return visible ? (
    <button
      className="opening"
      onClick={() => set(false)}
      aria-label="Skip intro"
    >
      <img
        alt=""
        src={
          design.logo === "/brand/primary.svg"
            ? "/brand/reveal.svg"
            : design.logo
        }
      />
      <small>Skip intro ↗</small>
    </button>
  ) : null;
}

export function Transformation() {
  const { media } = useContext(SiteContext);
  const [stage, set] = useState(4),
    [split, slide] = useState(22);
  const { design } = useContext(SiteContext);
  const ref = useRef<HTMLDivElement>(null),
    manual = useRef(false);
  useEffect(() => {
    if (!design.motion || matchMedia("(prefers-reduced-motion:reduce)").matches)
      return;
    const scroll = () => {
      const box = ref.current?.getBoundingClientRect();
      if (!box) return;
      if (box.bottom < 0 || box.top > innerHeight) {
        manual.current = false;
        return;
      }
      if (manual.current) return;
      const progress =
        (innerHeight * 0.35 - box.top) /
        Math.max(1, box.height - innerHeight * 0.4);
      set(Math.max(0, Math.min(4, Math.floor(progress * 5))));
    };
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, [design.motion]);
  return (
    <div className="sequence" ref={ref}>
      <section className="pair dark compare">
        <div>
          <small>Creative transformation / Study 03</small>
          <h2>FROM ORDINARY TO UNFORGETTABLE.</h2>
          {[
            "Original concept photograph",
            "Art direction · light and colour",
            "Visual production · composition",
            "Typography and editing",
            "Finished advertisement",
          ].map((title, i) => (
            <button
              key={title}
              className="stage"
              aria-pressed={stage === i}
              onClick={() => {
                manual.current = true;
                set(i);
                slide(i ? 22 : 0);
              }}
            >
              <small>0{i + 1}</small>
              {title}
            </button>
          ))}
          <p>
            Drag to compare the original concept image with your selected
            treatment.
          </p>
        </div>
        <div className={"grading stage" + stage}>
          <img loading="lazy" src={media.demo} alt="Original perfume study" />
          <div
            className="treated"
            style={{ clipPath: "inset(0 0 0 " + split + "%)" }}
          >
            <img loading="lazy" src={media.demo} alt="" />
            {stage >= 3 && <b>STUDY 03</b>}
            {stage === 4 && (
              <>
                <strong>
                  Amber,
                  <br />
                  after hours.
                </strong>
                <small>Eau de parfum / 50 ml</small>
              </>
            )}
          </div>
          {stage > 0 && (
            <>
              <div className="divider" style={{ left: split + "%" }}>
                ↔
              </div>
              <input
                type="range"
                aria-label="Compare original with selected treatment"
                min="0"
                max="100"
                value={split}
                onChange={(e) => {
                  manual.current = true;
                  slide(+e.target.value);
                }}
              />
            </>
          )}
        </div>
      </section>
    </div>
  );
}
export function Trust() {
  return (
    <section className="faq">
      <small>Studio FAQ</small>
      <h2>CREATIVE STANDARDS</h2>
      <p>
        We check every export against your brand colours, typography and
        approved claims. A human reviews AI-assisted scenes, confirms
        permissions for source material and sends the work to you for approval.
      </p>
      {[
        [
          "What guides the creative direction?",
          "We start with one detail that makes your brand recognizable, then use light, framing and type to make that detail memorable.",
        ],
        [
          "What will I receive?",
          "The Founding Collection includes three short video edits, three branded graphics and captions. We agree on platforms, formats and timing before production.",
        ],
        [
          "How do I review the work?",
          "You review the first cut and send one consolidated round of changes for the founding project. We ask for approval before delivering the final files.",
        ],
        [
          "How is AI used?",
          "We use it to explore treatments and build concept scenes. We distinguish those studies from client work and never manufacture customer results.",
        ],
        [
          "Who owns the completed assets?",
          "Ownership, licensing, source files and third-party usage rights are terms to agree in writing before starting your project.",
        ],
        [
          "What does the free creative audit cover?",
          "Share your website or social profile and your objective. We’ll review your visual presentation and suggest creative directions in our reply.",
        ],
      ].map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
      <div className="actions">
        <a className="cta" href="/contact?project=audit">
          Request a Free Creative Audit ↗
        </a>
        <a href="/creative-brief">Build My Creative Brief ↗</a>
      </div>
    </section>
  );
}

export function Behind({ p }: { p: Project }) {
  const fonts: Record<string, string> = {
    obsidian: "Space Grotesk / IBM Plex Mono",
    velora: "Georgia / IBM Plex Mono",
    apex: "Space Grotesk Bold Italic",
    form: "Space Grotesk Bold Italic",
    auren: "Space Grotesk Light",
  };
  return (
    <article className="story">
      <small>Typography / {fonts[p.id] || "Space Grotesk"}</small>
      <h3>Storyboard</h3>
      <div className="grid gap-5 sm:grid-cols-3">
        {[
          "Establish the silhouette",
          "Isolate the material",
          "Reveal the campaign",
        ].map((label, i) => (
          <figure key={label}>
            <div>
              <img loading="lazy" src={i === 1 ? p.detail : p.hero} alt="" />
              {i === 2 && <b>{p.headline}</b>}
            </div>
            <small>
              0{i + 1} / {label}
            </small>
          </figure>
        ))}
      </div>
      <h3>Behind the concept</h3>
      <p>
        Start with the wide frame, then crop the surface detail for a vertical
        feed. The line “{p.social}” carries the idea into the social post. The
        final frame pairs the product with a single invitation, “{p.cta}”.
      </p>
    </article>
  );
}
export function SymbolStudy() {
  const ref = useRef<HTMLDivElement>(null);
  const { design } = useContext(SiteContext);
  useEffect(() => {
    const node = ref.current!;
    if (
      !design.motion ||
      matchMedia("(prefers-reduced-motion:reduce)").matches ||
      navigator.hardwareConcurrency < 4 ||
      !window.WebGL2RenderingContext
    )
      return;
    let dead = false,
      cleanup = () => {};
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2", {
        alpha: true,
        antialias: true,
        failIfMajorPerformanceCaveat: true,
      });
      if (!context) return;
      import("./Symbol3D")
        .then(({ draw }) => {
          if (!dead) cleanup = draw(node, canvas, context);
        })
        .catch(() => {});
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      dead = true;
      cleanup();
    };
  }, [design.motion]);
  return (
    <article>
      <small>04 / Interactive 3D identity · Move your pointer</small>
      <div className="emblem" ref={ref}>
        <img alt="Interlocking ZL emblem" src="/brand/symbol-white.svg" />
      </div>
      <small>05 / Motion typography</small>
      <div className="kinetic">
        {[..."ZEROLAGG"].map((c, i) => (
          <span key={i} style={{ animationDelay: i * 85 + "ms" }}>
            {c}
          </span>
        ))}
      </div>
      <small>06 / AI-assisted concept advertisement</small>
    </article>
  );
}
