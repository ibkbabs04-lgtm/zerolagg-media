import { study } from "./study";
import React, { useContext, useState, useEffect, useRef } from "react";
import { SiteContext } from "./site";
import { steps, categories, type Project } from "./data";
import { pdf, carry, download } from "./exports";
import { directions } from "./experience";

const pairs = [
  [
    ["Dark", "studio"],
    ["Bright", "nova"],
  ],
  [
    ["Luxury", "velora"],
    ["Energetic", "form"],
  ],
  [
    ["Minimalist", "original"],
    ["Expressive", "citrus"],
  ],
  [
    ["Cinematic", "fashion"],
    ["Casual", "kitchen"],
  ],
  [
    ["Traditional", "hotel"],
    ["Futuristic", "sound"],
  ],
  [
    ["Product", "auren"],
    ["Lifestyle", "fashion"],
  ],
];
export function DirectorQuiz() {
  const [answers, set] = useState<number[]>([]),
    [notice, say] = useState("");
  const n = answers.length;
  const selected = answers.map((a, i) => pairs[i][a]);
  const [light, energy, bold, casual, future, life] = answers;
  const style =
    directions[future ? 3 : energy ? 1 : casual ? 4 : bold ? 5 : light ? 2 : 0];
  const palette = [
    light ? "#F8F4EF" : "#101116",
    energy ? "#F25032" : future ? "#315BFF" : "#B28C54",
    light ? "#222224" : "#EEEEED",
  ];
  const service = life ? "Social Media Content" : "Product Visualization";
  const blocks = [
    ["Aesthetic", style + " / " + selected.map((x) => x[0]).join(", ")],
    ["Palette", palette.join("   ")],
    [
      "Typography",
      bold
        ? "Space Grotesk Bold with compact IBM Plex Mono labels"
        : "Inter Light with generous spacing and small serif accents",
    ],
    [
      "01 / Reveal",
      life
        ? "Follow one customer from their morning routine into a moment with the brand."
        : "Trace the product edge with " +
          (light ? "daylight" : "a narrow light beam") +
          " before revealing the full silhouette.",
    ],
    [
      "02 / Detail",
      energy
        ? "Match three quick changes of angle to a single gesture."
        : "Hold on texture, then widen to show the setting.",
    ],
    [
      "03 / Invitation",
      future
        ? "Build a technical exploded view that resolves into the brand signature."
        : "Pair a human detail with an invitation to explore the collection.",
    ],
    [
      "Recommended services",
      service +
        " and " +
        (casual ? "Content Strategy" : "AI Commercial Production"),
    ],
    [
      "Suggested formats",
      casual
        ? "Vertical reel and social carousel"
        : "Widescreen spot and vertical cutdown",
    ],
  ];
  return (
    <section className="quiz">
      <small>Creative direction / {Math.min(n + 1, 6)} of 6</small>
      {n < 6 ? (
        <>
          <h2>Which feels closer to your brand?</h2>
          <div className="grid grid-cols-2 gap-4">
            {pairs[n].map(([name, file], i) => (
              <button key={name} onClick={() => set([...answers, i])}>
                <img src={"/" + file + ".webp"} alt="" />
                <h3>{name} ↗</h3>
              </button>
            ))}
          </div>
          {n > 0 && (
            <button onClick={() => set(answers.slice(0, -1))}>
              ← Previous choice
            </button>
          )}
        </>
      ) : (
        <>
          <h2>{style}</h2>
          <p>
            These recommendations use your six choices. Futuristic and energetic
            choices take priority for the aesthetic. Lighting sets the palette,
            composition guides type, and subject and pace guide services and
            formats.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {selected.map(([name, file]) => (
              <img key={name} src={"/" + file + ".webp"} alt={name} />
            ))}
          </div>
          <div className="flex">
            {palette.map((c) => (
              <small key={c} className="swatch" style={{ borderColor: c }}>
                {c}
              </small>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {blocks.map(([title, copy]) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            ))}
          </div>
          <div className="toolLinks">
            <button
              className="cta"
              onClick={() =>
                carry({
                  style,
                  service,
                  description: blocks.map((b) => b.join(" — ")).join("\n"),
                })
              }
            >
              Submit brief for review ↗
            </button>
            <button
              onClick={() =>
                pdf("Creative direction", [
                  ...blocks,
                  ...selected.map(([name, f]) => [
                    name,
                    "Moodboard",
                    "/" + f + ".webp",
                  ]),
                ])
              }
            >
              Download PDF ↓
            </button>
            <button
              onClick={() => {
                try {
                  localStorage.setItem("zl-direction", JSON.stringify(answers));
                  say("Saved in this browser.");
                } catch {
                  say("Storage unavailable. Download your PDF instead.");
                }
              }}
            >
              Save preferences
            </button>
          </div>
        </>
      )}
      <div className="toolLinks">
        <button
          onClick={() => {
            try {
              const a = JSON.parse(
                localStorage.getItem("zl-direction") || "[]",
              );
              if (
                a.length === 6 &&
                a.every((x: number) => x === 0 || x === 1)
              ) {
                set(a);
                say("Saved preferences loaded.");
              } else say("No preferences saved yet.");
            } catch {
              say("Unable to retrieve preferences.");
            }
          }}
        >
          Load saved choices
        </button>
        <button
          onClick={() => {
            set([]);
            say("");
          }}
        >
          Restart
        </button>
      </div>
      <p role="status">{notice}</p>
    </section>
  );
}
export function DirectorMode({ projects }: { projects: Project[] }) {
  const dialog = useRef<HTMLDialogElement>(null),
    drag = useRef(0);
  const [category, filter] = useState("All Work"),
    [index, select] = useState(0),
    [open, set] = useState(false);
  const list = projects.filter(
    (p) => category === "All Work" || p.tags.includes(category),
  );
  const p = list[index % list.length];
  function move(k: number) {
    select((index + k + list.length) % list.length);
  }
  if (!projects.length) return null;
  return (
    <>
      <button
        className="mode"
        onClick={() => {
          set(true);
          dialog.current?.showModal();
        }}
      >
        Director’s mode ⤢
      </button>
      <dialog
        className="director"
        ref={dialog}
        aria-label="Director’s mode"
        onClose={() => set(false)}
        onKeyDown={(e) => {
          if ((e.target as Element).matches("select,video")) return;
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
      >
        {open && p && (
          <>
            <div className="flex justify-between">
              <select
                aria-label="Campaign category"
                value={category}
                onChange={(e) => {
                  filter(e.target.value);
                  select(0);
                }}
              >
                {categories
                  .filter(
                    (c) =>
                      c === categories[0] ||
                      projects.some((t) => t.tags.includes(c)),
                  )
                  .map((c) => (
                    <option key={c}>{c}</option>
                  ))}
              </select>
              <button onClick={() => dialog.current?.close()}>Close ×</button>
            </div>
            <div
              className="screen"
              onDragStart={(e) => e.preventDefault()}
              onPointerDown={(e) => {
                drag.current = e.clientX;
                if (!(e.target instanceof HTMLVideoElement))
                  e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerUp={(e) => {
                if (Math.abs(e.clientX - drag.current) > 42)
                  move(e.clientX > drag.current ? -1 : 1);
              }}
            >
              {p.video ? (
                <video src={p.video} controls playsInline poster={p.hero} />
              ) : (
                <img key={p.id} src={p.hero} alt={p.service} />
              )}
            </div>
            <div className="flex items-center justify-between">
              <button aria-label="Previous campaign" onClick={() => move(-1)}>
                ←
              </button>
              <a href={"/" + p.id} aria-live="polite">
                {study(p.id).toUpperCase()} ↗
                <small>Independent Concept Campaign</small>
              </a>
              <button aria-label="Next campaign" onClick={() => move(1)}>
                →
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
export function Deck() {
  const s = useContext(SiteContext);
  return (
    <button
      onClick={() =>
        pdf(
          "Studio capabilities",
          [
            ["Zerolagg Media", s.copy.about, s.media.sound || "/sound.webp"],
            [
              "Philosophy",
              "Start with the detail that makes the brand recognizable. Build light, motion and type around it.",
            ],
            [
              "Industries",
              "Automotive, beauty, fitness, fashion, retail, technology, hospitality and home services.",
            ],
            ...s.services.map(([name, , desc]) => [name, desc]),
            ...s.projects.map((p) => [
              study(p.id).toUpperCase() + " / Independent Concept Campaign",
              p.service +
                "\n\n" +
                p.overview +
                " " +
                p.direction +
                "\n\nCreative objective\n" +
                p.objective,
              p.hero,
              p.detail,
            ]),
            [
              "The Zerolagg Method",
              steps
                .map(
                  ([name, desc], i) =>
                    "0" + (i + 1) + " " + name + "  /  " + desc,
                )
                .join("\n\n"),
            ],
            ["Founding Collection / CAD $" + s.price, s.collection.join("\n")],
            [
              "Start a project",
              [
                "Edmonton, Canada",
                "https://zerolagg.com/contact",
                s.email,
                s.instagram,
              ]
                .filter(Boolean)
                .join("\n"),
            ],
          ],
          true,
        )
      }
    >
      Download capabilities deck ↓
    </button>
  );
}
export function Connect() {
  const { design, email, instagram, copy } = useContext(SiteContext);
  const ref = useRef<HTMLCanvasElement>(null),
    url = "https://zerolagg.com";
  useEffect(() => {
    import("qrcode").then((q) => {
      if (ref.current) q.toCanvas(ref.current, url, { width: 172, margin: 3 });
    });
  }, []);
  return (
    <section className="connect">
      <img src={design.logo} alt="Zerolagg Media" />
      <p>{copy.description}</p>
      <small>Edmonton, Canada</small>
      <canvas ref={ref} aria-label="QR code for zerolagg.com" />
      <a href={url}>zerolagg.com ↗</a>
      {email && <a href={"mailto:" + email}>{email}</a>}
      {instagram && <a href={instagram}>Instagram ↗</a>}
      <a className="cta" href="/contact">
        Start a Project ↗
      </a>
      <button
        onClick={() =>
          download(
            "Zerolagg.vcf",
            [
              "BEGIN:VCARD",
              "VERSION:3.0",
              "FN:Zerolagg Media",
              "N:Zerolagg Media;;;;",
              "ORG:Zerolagg Media",
              "URL:" + url,
              email ? "EMAIL:" + email : "",
              "END:VCARD",
            ]
              .filter(Boolean)
              .join("\r\n") + "\r\n",
            "text/vcard",
          )
        }
      >
        Save contact ↓
      </button>
      <Deck />
    </section>
  );
}
export const rateNames = [
  "Video edits",
  "Graphics",
  "Promotional ads",
  "Content strategy",
  "Scheduling",
  "Reporting",
];
export function Estimator() {
  const { rates } = useContext(SiteContext);
  const [counts, set] = useState([0, 0, 0, 0, 0, 0]);
  const total = counts.reduce((amount, v, i) => amount + v * rates[i], 0);
  return (
    <section className="pair tools">
      <div>
        <small>Custom production</small>
        <h2>Project estimator.</h2>
        <p>
          Indicative pricing in Canadian dollars. Custom quotes require a review
          of your brief. The founding collection is priced separately.
        </p>
      </div>
      <div>
        {rateNames.map((n, i) => (
          <label key={n}>
            {n}
            {i < 3 ? (
              <input
                type="number"
                min="0"
                max="100"
                value={counts[i]}
                onChange={(e) =>
                  set(
                    counts.map((v, j) =>
                      j === i
                        ? Math.min(
                            100,
                            Math.max(0, Math.floor(+e.target.value)),
                          )
                        : v,
                    ),
                  )
                }
              />
            ) : (
              <input
                type="checkbox"
                checked={!!counts[i]}
                onChange={() =>
                  set(counts.map((v, j) => (j === i ? 1 - v : v)))
                }
              />
            )}
          </label>
        ))}
        <h3 aria-live="polite">Estimate · ${total} CAD</h3>
        <button
          className="cta"
          onClick={() =>
            carry({
              service: "Custom quote",
              description:
                "Please review this estimate of CAD $" +
                total +
                ". " +
                counts.map((v, i) => rateNames[i] + " × " + v).join(", "),
            })
          }
        >
          Request a custom quote ↗
        </button>
      </div>
    </section>
  );
}
export function Sample() {
  const { samples } = useContext(SiteContext);
  const [message, say] = useState("");
  return (
    <section className="pair tools">
      <div>
        <small>Sample advertisement</small>
        <h2>Apply for a free concept.</h2>
        <p>
          We review each submission individually. Acceptance depends on
          availability. Applying does not guarantee complimentary work.
        </p>
      </div>
      {!samples ? (
        <h3>Applications are closed.</h3>
      ) : message === "saved" ? (
        <h3 role="status">Application received for review.</h3>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            say("Sending…");
            const data = Object.fromEntries(new FormData(e.currentTarget));
            try {
              const r = await fetch("/api/enquiry", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  ...data,
                  service: "Free sample advertisement",
                  style: "Open to direction",
                  timeline: "Flexible",
                  budget: "Complimentary application",
                  description:
                    "Requested ad: " +
                    data.ad +
                    ". Available assets: " +
                    data.assets,
                }),
              });
              say(
                r.status === 201 && (await r.json()).saved
                  ? "saved"
                  : r.status === 403
                    ? "Applications are closed."
                    : r.status === 429
                      ? "Please try again in 15 minutes."
                      : "Check all fields and enter a valid URL or @handle.",
              );
            } catch {
              say("Unable to confirm delivery. Try again.");
            }
          }}
        >
          {Object.entries({
            business: "Business name",
            name: "Contact name",
            email: "Business email",
            industry: "Industry",
            url: "Website or social media",
            objective: "Business objective",
            assets: "Available brand assets",
            ad: "Type of advertisement requested",
          }).map(([key, label]) => (
            <label key={key}>
              {label}
              <input
                name={key}
                required
                type={key === "email" ? "email" : "text"}
                maxLength={250}
                pattern=".*\S.*"
              />
            </label>
          ))}
          <input type="hidden" name="fax" />
          <button className="cta" disabled={message === "Sending…"}>
            Submit application ↗
          </button>
          <p role="status">{message}</p>
        </form>
      )}
    </section>
  );
}
