import Workspace, { routes } from "./Workspace";
import { rateNames } from "./PublicTools";
import { BrandRoom, Controls, Preview } from "./StudioControls";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { categories, slides } from "./data";
import type { Site } from "./site";
import "./admin.css";
const tabs = [
  "Overview",
  "Leads",
  "Clients",
  "Projects",
  "Proposals",
  "Invoices",
  "Finance",
  "Workload",
  "Prompt Library",
  "Creative Engine",
  "Portfolio",
  "Media Library",
  "Pricing",
  "Content Calendar",
  "Website Content",
  "Brand showcase",
  "Art direction",
  "Settings",
];
type Note = {
  id?: string;
  kind: string;
  title: string;
  status: string;
  date: string;
  details: string;
};
type State = {
  version: number;
  site: Site;
  notes: Note[];
  leads: Record<string, string>[];
  videos: { id: string; name: string; evidence: string; approved: string }[];
  media: { id: string; name: string; evidence: string; approved: string }[];
};
async function api(
  path: string,
  method = "GET",
  body?: unknown,
  evidence?: string,
) {
  const file = body instanceof File;
  const r = await fetch("/api/admin/" + path, {
    method,
    headers: {
      "X-Zerolagg": "owner",
      ...(evidence ? { "X-Asset-Evidence": encodeURIComponent(evidence) } : {}),
      ...(body
        ? { "content-type": file ? body.type : "application/json" }
        : {}),
    },
    body: file ? body : JSON.stringify(body),
  });
  const data = await r.json().catch(() => null);
  if (!r.ok)
    throw Error(
      data?.error ||
        (r.status === 401
          ? "Sign in with your owner password."
          : r.status === 429
            ? "Too many attempts. Wait 15 minutes."
            : "Unable to complete request."),
    );
  return data;
}
function Owner() {
  const [rights, documentRights] = useState("");
  const [collapsed, collapse] = useState(false);
  const getTab = () =>
    Object.keys(routes).find(
      (k) => routes[k] === location.pathname.split("/")[2],
    ) || "Overview";
  useEffect(() => {
    const back = () => select(getTab());
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  const [state, set] = useState<State>(),
    [preview, show] = useState(false),
    [tab, select] = useState(getTab),
    [message, say] = useState(""),
    [busy, wait] = useState(false),
    [dirty, mark] = useState(false);
  const reload = async () => {
    set(await api("state"));
    mark(false);
  };
  useEffect(() => {
    api("session")
      .then((r) => {
        if (r.signedIn) return reload();
        if (!r.configured)
          say(
            "Run Set-Owner-Zerolagg.bat in the website folder to set your local password.",
          );
      })
      .catch((e) => say(e.message));
  }, []);
  async function run(task: () => Promise<unknown>, success = "Saved.") {
    wait(true);
    say("");
    try {
      await task();
      await reload();
      say(success);
    } catch (e) {
      say((e as Error).message);
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    function warn(e: BeforeUnloadEvent) {
      if (dirty) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  if (!state)
    return (
      <main className="owner login">
        <a href="/">
          <img
            style={{ width: 190, aspectRatio: "auto" }}
            src="/brand/primary.svg"
            alt="Zerolagg Media"
          />
        </a>
        <h2>Owner access.</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const password = new FormData(e.currentTarget).get("password");
            run(() => api("login", "POST", { password }), "");
          }}
        >
          <label>
            Password
            <input
              type="password"
              required
              name="password"
              autoComplete="current-password"
            />
          </label>
          <button className="cta" disabled={busy}>
            Sign in ↗
          </button>
          <p role="status">{message}</p>
        </form>
      </main>
    );
  const { site, notes, leads, media } = state;
  const save = () =>
    run(() => api("site", "PUT", { site, version: state.version }));
  function edit(fn: (s: Site) => void) {
    const next = structuredClone(site);
    fn(next);
    set({ ...state!, site: next });
    mark(true);
    say("");
  }
  const image = (
    title: string,
    src: string,
    onChange: (src: string) => void,
  ) => (
    <label key={title}>
      {title}
      <select value={src} onChange={(e) => onChange(e.target.value)}>
        <option value={src}>
          {src.startsWith("/media/")
            ? media.find((m) => src.endsWith(m.id))?.name
            : src || "Original image"}
        </option>
        {media.map((m) => (
          <option key={m.id} value={"/media/" + m.id}>
            {m.name}
          </option>
        ))}
        {[
          "velora",
          "form",
          "auren",
          "studio",
          "sound",
          "obsidian",
          "beads",
          "apex",
          "film",
          "mesh",
          "texture",
          "serum",
          "hero",
          "3",
          "4",
          "5",
          "2",
          "1",
          "0",
        ].map((v) => (
          <option key={v} value={"/" + v + ".webp"}>
            {v}.webp
          </option>
        ))}
        <option value="/z.svg">Studio monogram</option>
        <option value="/social.jpg">Default share image</option>
      </select>
    </label>
  );
  const text = (
    title: string,
    value: string,
    change: (v: string) => void,
    long = false,
  ) => (
    <label key={title}>
      {title}
      {long ? (
        <textarea
          rows={3}
          value={value}
          onChange={(e) => change(e.target.value)}
        />
      ) : (
        <input value={value} onChange={(e) => change(e.target.value)} />
      )}
    </label>
  );
  return (
    <main className={"owner dashboard " + (collapsed ? "collapsed" : "")}>
      <aside>
        <a href="/" target="_blank">
          <img
            style={{ width: 162, aspectRatio: "auto" }}
            src={site.design.logo}
            alt="Zerolagg Media"
          />
        </a>
        <small>
          {["localhost", "127.0.0.1"].includes(location.hostname)
            ? "Local workspace"
            : "Private workspace"}
        </small>
        <button onClick={() => collapse(true)}>Collapse menu</button>
        <nav>
          {tabs.map((t) => (
            <button
              key={t}
              aria-pressed={tab === t}
              onClick={() => {
                select(t);
                history.pushState(
                  {},
                  "",
                  "/admin" + (routes[t] ? "/" + routes[t] : ""),
                );
                say("");
              }}
            >
              {t}
            </button>
          ))}
        </nav>
        <button
          onClick={async () => {
            try {
              await api("logout", "POST");
              location.reload();
            } catch {
              say("Sign out failed. Try again.");
            }
          }}
        >
          Sign out
        </button>
      </aside>
      <div className="panel">
        <div className="bar">
          {collapsed && (
            <button onClick={() => collapse(false)}>☰ Menu</button>
          )}
          <h3>{tab}</h3>
          <button onClick={() => show(true)}>Preview ↗</button>
          {dirty && (
            <button className="cta" disabled={busy} onClick={save}>
              Save website
            </button>
          )}
          <span role="status">{message}</span>
        </div>
        {preview && <Preview site={site} close={() => show(false)} />}
        {tab === "Brand showcase" && <BrandRoom />}
        {tab === "Art direction" && (
          <Controls
            site={site}
            edit={edit}
            media={media}
            videos={state.videos}
          />
        )}
        {[
          "Overview",
          "Clients",
          "Projects",
          "Leads",
          "Content Calendar",
          "Workload",
          "Prompt Library",
          "Proposals",
          "Invoices",
          "Finance",
          "Creative Engine",
        ].includes(tab) && (
          <Workspace
            key={tab}
            tab={tab}
            notes={notes}
            leads={leads}
            locked={busy || dirty}
            save={(entry) => run(() => api("notes", "POST", entry))}
            remove={(id) => run(() => api("notes/" + id, "DELETE"))}
          />
        )}
        {tab === "Portfolio" && (
          <>
            <button
              className="cta"
              onClick={() =>
                edit((s) =>
                  s.projects.unshift({
                    id: "draft-" + Date.now(),
                    ready: false,
                    tags: ["Products"],
                    service: "",
                    overview: "",
                    objective: "",
                    direction: "",
                    headline: "",
                    social: "",
                    cta: "",
                    hero: "/studio.webp",
                    detail: "/texture.webp",
                    palette: ["#080808", "#315bff", "#ffffff"],
                  }),
                )
              }
            >
              New draft +
            </button>
            {site.projects.map((p, i) => (
              <details key={i}>
                <summary>
                  {p.id} / {p.ready ? "Published" : "Draft"}
                </summary>
                <div className="fields">
                  <label>
                    <input
                      type="checkbox"
                      checked={p.ready}
                      onChange={(e) =>
                        edit((s) => (s.projects[i].ready = e.target.checked))
                      }
                    />{" "}
                    Published
                  </label>
                  {(
                    [
                      "id",
                      "service",
                      "overview",
                      "objective",
                      "direction",
                      "headline",
                      "social",
                      "cta",
                    ] as const
                  ).map((k) =>
                    text(
                      k === "id" ? "URL slug (lowercase)" : k,
                      p[k],
                      (v) => edit((s) => (s.projects[i][k] = v)),
                      ["overview", "objective", "direction"].includes(k),
                    ),
                  )}
                  {(["hero", "detail"] as const).map((k) =>
                    image(k, p[k], (v) => edit((s) => (s.projects[i][k] = v))),
                  )}
                  <label>
                    Project video
                    <select
                      value={p.video || ""}
                      onChange={(e) =>
                        edit(
                          (s) =>
                            (s.projects[i].video = e.target.value || undefined),
                        )
                      }
                    >
                      <option value="">Images only</option>
                      {state.videos.map((m) => (
                        <option key={m.id} value={"/video/" + m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  {p.palette.map((c, j) => (
                    <label key={j}>
                      Colour {j + 1}
                      <input
                        type="color"
                        value={c}
                        onChange={(e) =>
                          edit(
                            (s) => (s.projects[i].palette[j] = e.target.value),
                          )
                        }
                      />
                    </label>
                  ))}
                  {categories.slice(1).map((t) => (
                    <label key={t}>
                      <input
                        type="checkbox"
                        checked={p.tags.includes(t)}
                        onChange={() =>
                          edit(
                            (s) =>
                              (s.projects[i].tags = p.tags.includes(t)
                                ? p.tags.filter((x) => x !== t)
                                : [...p.tags, t]),
                          )
                        }
                      />
                      {t}
                    </label>
                  ))}
                </div>
                <button
                  onClick={() => {
                    if (confirm("Remove this project on the next save?"))
                      edit((s) => s.projects.splice(i, 1));
                  }}
                >
                  Remove project
                </button>
              </details>
            ))}
          </>
        )}
        {tab === "Media Library" && (
          <>
            <p>
              Upload a public image, then choose it in Website Content,
              Portfolio or Settings. JPEG, WebP or PNG up to 4 MB. Never upload
              private client files here. Uploading confirms you have checked
              commercial rights, releases and attribution for this file. Include
              music and footage rights for videos.
            </p>
            <label>
              Source, creator, licence and evidence reference per upload
              <textarea
                maxLength={500}
                value={rights}
                onChange={(e) => documentRights(e.target.value)}
              />
            </label>
            <input
              aria-label="Upload image"
              type="file"
              accept="image/png,image/webp,image/jpeg"
              disabled={dirty || busy || rights.trim().length < 15}
              onChange={(e) => {
                const file = e.target.files?.[0];
                documentRights("");
                if (file)
                  run(
                    () =>
                      api(
                        "media?name=" + encodeURIComponent(file.name),
                        "POST",
                        file,
                        rights,
                      ),
                    "Image uploaded.",
                  );
              }}
            />
            <label>
              Silent hero or campaign MP4 · 4 MB maximum
              <input
                type="file"
                accept="video/mp4"
                disabled={dirty || busy || rights.trim().length < 15}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  documentRights("");
                  if (f)
                    run(
                      () =>
                        api(
                          "video?name=" + encodeURIComponent(f.name),
                          "POST",
                          f,
                          rights,
                        ),
                      "Select your video under Art direction or Portfolio.",
                    );
                }}
              />
            </label>
            {state.videos.map((m) => (
              <video
                controls
                preload="none"
                key={m.id}
                src={"/video/" + m.id}
                aria-label={m.name}
              />
            ))}
            {dirty && <p>Save website changes before uploading.</p>}
            {!media.length && <p>No uploaded images yet.</p>}
            <div className="fields">
              {media.map((m) => (
                <figure key={m.id}>
                  <img src={"/media/" + m.id} alt={m.name} />
                  <figcaption>
                    {m.name} / {m.approved} / {m.evidence}
                  </figcaption>
                </figure>
              ))}
            </div>
          </>
        )}
        {tab === "Pricing" && (
          <>
            <h3>Estimator rates · CAD</h3>
            <p>
              Review these planning assumptions before launch. The first three
              prices are per item. The remaining prices are flat fees.
            </p>
            {rateNames.map((label, i) => (
              <label key={label}>
                {label}
                <input
                  type="number"
                  min="0"
                  max="99999"
                  value={site.rates[i]}
                  onChange={(e) => edit((s) => (s.rates[i] = +e.target.value))}
                />
              </label>
            ))}
            <h3>Founding offer</h3>
            <label>
              Founding price in CAD
              <input
                type="number"
                min="1"
                value={site.price}
                onChange={(e) =>
                  edit((s) => (s.price = Number(e.target.value)))
                }
              />
            </label>
            {text(
              "Included items, one per line",
              site.collection.join("\n"),
              (v) => edit((s) => (s.collection = v.split("\n"))),
              true,
            )}
          </>
        )}
        {tab === "Website Content" && (
          <>
            <h3>Home and about</h3>
            {Object.entries(site.copy).map(([k, v]) =>
              text(
                k,
                v,
                (value) =>
                  edit((s) => (s.copy[k as keyof Site["copy"]] = value)),
                ["description", "about"].includes(k),
              ),
            )}
            <h3>Images</h3>
            <div className="fields">
              {["about", "demo", ...slides.map((slide) => slide[1])].map((k) =>
                image(k, site.media[k], (v) => edit((s) => (s.media[k] = v))),
              )}
            </div>
            <h3>Services</h3>
            {site.services.map(([name, img, desc], i) => (
              <article key={name}>
                {text(
                  name,
                  desc,
                  (v) => edit((s) => (s.services[i][2] = v)),
                  true,
                )}
                {image("Service image", img, (v) =>
                  edit((s) => (s.services[i][1] = v)),
                )}
              </article>
            ))}
          </>
        )}
        {tab === "Settings" && (
          <>
            <label>
              <input
                type="checkbox"
                checked={site.samples}
                onChange={(e) => edit((s) => (s.samples = e.target.checked))}
              />{" "}
              Accept free sample applications
            </label>
            {text("Contact email", site.email, (v) =>
              edit((s) => (s.email = v)),
            )}
            {text("Instagram URL (HTTPS)", site.instagram, (v) =>
              edit((s) => (s.instagram = v)),
            )}
            {image("Favicon", site.media.favicon, (v) =>
              edit((s) => (s.media.favicon = v)),
            )}
            {image("Social sharing preview", site.media.preview, (v) =>
              edit((s) => (s.media.preview = v)),
            )}
            <label>
              <input
                type="checkbox"
                checked={site.maintenance}
                onChange={(e) =>
                  edit((s) => (s.maintenance = e.target.checked))
                }
              />{" "}
              Maintenance mode
            </label>
            <p>
              While enabled, public pages show a maintenance notice. Owner
              access stays available.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
export function mount() {
  createRoot(document.getElementById("root")!).render(<Owner />);
}
