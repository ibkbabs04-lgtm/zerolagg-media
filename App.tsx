import { study } from "./study";
import Simulator from "./Simulator";
import {
  DirectorMode,
  DirectorQuiz,
  Estimator,
  Deck,
  Connect,
  Sample,
} from "./PublicTools";
import {
  Opening,
  Transformation,
  Trust,
  Behind,
  SymbolStudy,
} from "./Experiences";
import { SiteContext } from "./site";
import { industries, type Industry } from "./industries";
import { slides, categories } from "./data";
import React, { useState, useRef, useEffect } from "react";
import {
  useMotionValueEvent,
  useScroll,
  useReducedMotion,
} from "framer-motion";
import { projects, services, steps, studio, type Project } from "./data";
import Enquiry from "./Enquiry";
function thumbnail(path: string) {
  return /^\/(apex|auren|form|velora|mesh|beads|serum|texture|film|obsidian|studio|sound|original)\.webp$/.test(
    path,
  )
    ? path.replace(".webp", "-480.webp")
    : path;
}
const concept = "Independent Concept Campaign";

const links = [
  ["Home", "/"],
  ["Work", "/work"],
  ["Services", "/services"],
  ["Industries", "/industries"],
  ["Lab", "/lab"],
  ["About", "/about"],
];
const arrow = (
  <svg
    aria-hidden="true"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    stroke="currentColor"
    fill="none"
    strokeWidth="1.7"
  >
    <path d="M4 20 20 4M5 4h15v15" />
  </svg>
);
function CTA({ href = "/contact", children = "Start a Project", kind = "" }) {
  const reduced = useReducedMotion();
  return (
    <a
      className={"cta " + kind}
      href={href}
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.translate =
          (e.clientX - r.x - r.width / 2) * 0.06 +
          "px " +
          (e.clientY - r.y - r.height / 2) * 0.14 +
          "px";
      }}
      onPointerLeave={(e) => (e.currentTarget.style.translate = "")}
    >
      {children}
      {arrow}
    </a>
  );
}
function Logo() {
  const { design } = React.useContext(SiteContext);
  return (
    <a href="/" className="brand" aria-label="Zerolagg Media home">
      <img width="194" height="32" src={design.logo} alt="Zerolagg Media" />
    </a>
  );
}
function contact(industry?: Industry, project = "") {
  const params = new URLSearchParams();
  if (industry) params.set("industry", industry.slug);
  if (project) params.set("project", project);
  return "/contact" + (params.size ? "?" + params : "");
}
function Header({ industry }: { industry?: Industry }) {
  const { design } = React.useContext(SiteContext);
  const [open, toggle] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useRef<HTMLDivElement>(null);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (progress.current)
      progress.current.style.transform = "scaleX(" + v + ")";
  });
  useEffect(() => {
    const scroll = () =>
      document
        .querySelector("header")
        ?.classList.toggle("opaque", scrollY > 45);
    scroll();
    window.addEventListener("scroll", scroll);
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  return (
    <header
      className={open ? "open" : ""}
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
    >
      <Logo />
      <button
        className="menu"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        {open ? "Close ×" : "Menu ☰"}
      </button>
      <nav>
        {links
          .filter(([n]) => design.experiments || n !== "Lab")
          .map(([text, url]) => (
            <a href={url} key={text} onClick={() => toggle(false)}>
              {text}
            </a>
          ))}
      </nav>
      <CTA href={contact(industry)} kind="headerCTA" />
      <div
        ref={progress}
        className="progress"
        style={{ transform: "scaleX(0)" }}
      />
    </header>
  );
}
function Hero() {
  const { copy, media, design } = React.useContext(SiteContext);
  const [active, set] = useState(0),
    [paused, pause] = useState(false);
  const reduced = useReducedMotion();
  const [loaded, load] = useState([0]);
  useEffect(() => {
    if (paused || reduced || !design.motion || design.reel) return;
    const next = (active + 1) % slides.length;
    const id = setTimeout(
      () => load((old) => (old.includes(next) ? old : [...old, next])),
      design.seconds * 500,
    );
    return () => clearTimeout(id);
  }, [active, paused, reduced, design]);

  useEffect(() => {
    if (paused || reduced || !design.motion || design.reel) return;
    const timer = setInterval(() => {
      if (!document.hidden && scrollY < innerHeight)
        set((i) => (i + 1) % slides.length);
    }, design.seconds * 1000);
    return () => clearInterval(timer);
  }, [paused, reduced, design]);
  return (
    <section
      className={"hero reel scene" + active}
      style={{ "--duration": design.seconds + "s" } as React.CSSProperties}
      onPointerMove={(e) => {
        if (!reduced && design.motion)
          e.currentTarget.style.setProperty(
            "--light",
            (100 * e.clientX) / window.innerWidth + "%",
          );
      }}
      aria-label="Studio showcase"
    >
      {design.reel ? (
        <video
          className="car current"
          src={design.reel}
          muted
          playsInline
          autoPlay={!reduced && design.motion}
          loop
          controls
          preload="metadata"
          poster={media.velora || "/velora.webp"}
        />
      ) : (
        slides.map(([, file, alt], i) =>
          !loaded.includes(i) && active !== i ? null : (
            <img
              key={file}
              className={"car " + (active === i ? "current" : "")}
              src={media[file] || "/" + file + ".webp"}
              srcSet={
                media[file]
                  ? undefined
                  : "/" + file + "-small.webp 980w, /" + file + ".webp 1672w"
              }
              sizes="100vw"
              fetchPriority={i ? "low" : "high"}
              alt={alt}
              aria-hidden={active !== i}
            />
          ),
        )
      )}
      <div className="intro">
        <small className="eyebrow">{copy.eyebrow}</small>
        <h1>
          {copy.first}
          <br />
          {copy.second} <br className="phoneBreak" />
          {copy.third}
          <span>.</span>
        </h1>
        <p>{copy.description}</p>
        <div className="actions">
          <CTA />
          <CTA href="/contact?project=audit" kind="line">
            Request a Free Creative Audit
          </CTA>
        </div>
      </div>
      {!design.reel && (
        <div
          className={"switcher " + (paused || !design.motion ? "paused" : "")}
        >
          <small>
            0{active + 1} &nbsp; / &nbsp; {slides[active][0]}
          </small>
          <div>
            {slides.map(([name], i) => (
              <button
                key={name}
                aria-label={"Show " + name}
                aria-pressed={i === active}
                onClick={() => {
                  pause(true);
                  load((old) => Array.from(new Set([...old, i, active])));
                  set(i);
                }}
              />
            ))}
          </div>
          {
            <button
              hidden={!design.motion}
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              onClick={() => pause(!paused)}
            >
              {paused ? "▷" : "Ⅱ"}
            </button>
          }
        </div>
      )}
      <a className="scroll" href="#work">
        <small>Explore Our Work</small>
        {arrow}
      </a>
    </section>
  );
}
function Work({ industry }: { industry?: Industry }) {
  const { projects, design } = React.useContext(SiteContext);
  const [filter, set] = useState(categories[0]);
  const [previews, prepare] = useState<string[]>([]);
  const visible = projects.filter((p) =>
    industry
      ? industry.campaigns.includes(p.id)
      : filter === categories[0] || p.tags.includes(filter),
  );
  return (
    <section id="work">
      <small>01 / Portfolio</small>
      <h2>Selected work.</h2>
      <DirectorMode projects={visible} />
      {!industry && (
        <div className="filters">
          {categories.map((c) => (
            <button key={c} aria-pressed={filter === c} onClick={() => set(c)}>
              {c}
            </button>
          ))}
          <span className="sr-only" role="status">
            {visible.length} projects
          </span>
        </div>
      )}
      {visible.map((p, i) => (
        <a
          href={"/" + p.id}
          key={p.id}
          className="project"
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse" && !previews.includes(p.id))
              prepare((old) => [...old, p.id]);
          }}
          onFocus={() => {
            if (!previews.includes(p.id)) prepare((old) => [...old, p.id]);
          }}
        >
          <div className="window">
            <img
              loading="lazy"
              alt={p.service + " concept"}
              src={p.hero}
              srcSet={
                thumbnail(p.hero) !== p.hero
                  ? thumbnail(p.hero) +
                    " 480w, " +
                    (/^\/(form|velora|auren)\.webp$/.test(p.hero)
                      ? p.hero.replace(".webp", "-small.webp") + " 980w, "
                      : "") +
                    p.hero +
                    " 1400w"
                  : undefined
              }
              sizes="89vw"
            />
            {p.video && design.motion ? (
              <video
                className="peek"
                muted
                loop
                playsInline
                preload="none"
                poster={previews.includes(p.id) ? p.detail : undefined}
                src={p.video}
                onPointerEnter={(e) => {
                  if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
                    e.currentTarget.play().catch(() => {});
                }}
                onPointerLeave={(e) => e.currentTarget.pause()}
              />
            ) : (
              <img
                className="peek"
                loading="lazy"
                src={previews.includes(p.id) ? p.detail : undefined}
                srcSet={
                  !previews.includes(p.id)
                    ? undefined
                    : thumbnail(p.detail) !== p.detail
                      ? thumbnail(p.detail) + " 480w, " + p.detail + " 1450w"
                      : undefined
                }
                sizes="89vw"
                alt=""
              />
            )}
          </div>
          <div className="meta">
            <small>0{i + 1}</small>
            <h3>{study(p.id)}</h3>
            <div>
              {p.service}
              <small>{concept}</small>
            </div>
            {arrow}
          </div>
        </a>
      ))}
    </section>
  );
}
function Services({ industry }: { industry?: Industry }) {
  const { services } = React.useContext(SiteContext);
  return (
    <section id="services">
      <small>02 / Services</small>
      <h2>Studio capabilities.</h2>
      {(industry?.services || services).map(([name, img, text], i) => (
        <details key={name}>
          <summary>
            <span>0{i + 1}</span>
            {name}
            <img src={thumbnail(img)} alt="" loading="lazy" />
          </summary>
          <p>{text}</p>
        </details>
      ))}
    </section>
  );
}
function Process() {
  return (
    <section id="process">
      <small>04 / Process</small>
      <h2>THE ZEROLAGG METHOD</h2>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
        {steps.map(([name, text], i) => (
          <article key={name}>
            <small>0{i + 1}</small>
            <h3>{name}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
function Founding({ industry }: { industry?: Industry }) {
  const { price, collection } = React.useContext(SiteContext);
  return (
    <section id="founding" className="pair dark">
      <div>
        <small>05 / Founding client programme</small>
        <h2>YOUR FIRST CREATIVE PROJECT.</h2>
        <p>
          Experience our creative process through a focused, one-time content
          project before committing to an ongoing partnership.
        </p>
      </div>
      <div>
        <h3>Founding Collection</h3>
        <p>
          <strong>${price}</strong> CAD — One-time introductory project
        </p>
        <ul>
          {collection.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <CTA href={contact(industry, "founding")}>
          Apply for a Founding Project
        </CTA>
        <p>
          Need a different scope?{" "}
          <a href={contact(industry, "quote")}>Request a custom quote</a>
        </p>
      </div>
    </section>
  );
}
function About() {
  const { copy, media } = React.useContext(SiteContext);
  return (
    <section className="pair" id="about">
      <img
        src={media.about}
        loading="lazy"
        alt="Light refracting through amber glass"
      />
      <div>
        <small>06 / About the studio</small>
        <h2>{copy.aboutTitle}</h2>
        <p>{copy.about}</p>
        <p>
          We start with what makes your product or service distinctive. That
          might be the weave of a running shoe or the way light moves through
          glass. We build the story around that detail, combining art direction,
          AI-assisted commercial production and careful editing.
        </p>
      </div>
    </section>
  );
}
function Creative({ p, index }: { p: Project; index: number }) {
  if (index === 0)
    return <img src={p.hero} alt={p.service + " campaign hero"} />;
  return (
    <div className={"poster " + p.id + (index === 2 ? " portrait" : "")}>
      <img src={index === 2 ? p.detail : p.hero} alt="" />
      <b>{study(p.id)}</b>
      <strong>{index === 2 ? p.social : p.headline}</strong>
      <small>{p.cta} ↗</small>
    </div>
  );
}
function Campaign({ p }: { p: Project }) {
  const { projects } = React.useContext(SiteContext);
  const [index, set] = useState(0);
  const drag = useRef<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const names = ["Hero creative", "Promotional graphic", "Social post"];
  const change = (n: number) => set((index + n + 3) % 3);
  const frame = (n: number) => (
    <button
      className="frame"
      aria-label={"Expand " + names[n]}
      onClick={() => {
        set(n);
        dialog.current?.showModal();
      }}
    >
      <Creative p={p} index={n} />
    </button>
  );
  return (
    <section className="campaign">
      <small>{concept}</small>
      <h1>{study(p.id)}</h1>
      <h3>{p.service}</h3>
      {frame(0)}
      <div className="pair">
        <div>
          <small>Project overview</small>
          <p>
            This project is an independently developed creative concept and does
            not represent a commissioned client engagement.
          </p>
          <h3>{p.overview}</h3>
          <small>Creative objective</small>
          <p>{p.objective}</p>
        </div>
        <div>
          <small>Art direction</small>
          <p>{p.direction}</p>
          <small>Colour palette</small>
          <div className="flex">
            {p.palette.map((x) => (
              <small key={x} className="swatch" style={{ borderColor: x }}>
                {x}
              </small>
            ))}
          </div>
        </div>
      </div>
      <Behind p={p} />
      <h2>Campaign deliverables.</h2>
      <div className="outputs">
        <div>
          {frame(1)}
          <small>Promotional graphic / 16:9</small>
        </div>
        <div>
          {frame(2)}
          <small>Social post mockup / 4:5</small>
        </div>
      </div>
      {p.video && (
        <video
          controls
          preload="metadata"
          src={p.video}
          aria-label={p.id + " campaign film"}
        >
          {p.captions && (
            <track kind="captions" src={p.captions} srcLang="en" default />
          )}
        </video>
      )}
      {projects.length > 1 && (
        <CTA href={"/" + next.id}>
          {"Next project / " + study(next.id).toUpperCase()}
        </CTA>
      )}
      <dialog
        ref={dialog}
        aria-label={p.id + " gallery"}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") change(1);
          if (e.key === "ArrowLeft") change(-1);
        }}
      >
        <button className="dismiss" onClick={() => dialog.current?.close()}>
          Close ×
        </button>
        <div
          className="view"
          onDragStart={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            drag.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerUp={(e) => {
            if (
              drag.current !== null &&
              Math.abs(e.clientX - drag.current) > 38
            )
              change(e.clientX > drag.current ? -1 : 1);
            drag.current = null;
          }}
        >
          <Creative p={p} index={index} />
        </div>
        <div className="flex items-center justify-center gap-6">
          <button aria-label="Previous image" onClick={() => change(-1)}>
            ←
          </button>
          <small aria-live="polite">{names[index]}</small>
          <button aria-label="Next image" onClick={() => change(1)}>
            →
          </button>
        </div>
      </dialog>
    </section>
  );
}
function IndustryPage({ industry: i }: { industry: Industry }) {
  return (
    <>
      <section className="hero sector">
        <img className="car" src={i.image} alt={i.alt} fetchPriority="high" />
        <div className="intro">
          <small className="eyebrow">{i.name} / Edmonton, Canada</small>
          <h1>
            {i.headline.map((line) => (
              <React.Fragment key={line}>
                {line}
                <br />
              </React.Fragment>
            ))}
          </h1>
          <p>{i.intro}</p>
          <div className="actions">
            <CTA href="#work">Explore Our Work</CTA>
            <CTA href={contact(i)} kind="line" />
          </div>
        </div>
      </section>
      <Work industry={i} />
      <Services industry={i} />
      <Founding industry={i} />
      <section className="faq">
        <h2>Common questions.</h2>
        {i.faq.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
      <Enquiry initialIndustry={i.name} />
    </>
  );
}
function Privacy() {
  const { email } = React.useContext(SiteContext);
  return (
    <section>
      <h1>Privacy</h1>
      <p>
        Zerolagg Media in Edmonton, Alberta uses the details and profile link
        you provide to answer your enquiry and discuss your project. Only share
        material you have permission to provide.
      </p>
      <h3>Storage and access</h3>
      <p>
        Enquiries are stored in our server database. Hosting providers help
        operate the site. IP addresses are processed to limit spam. We do not
        sell your details. We retain enquiries while needed for follow-up and
        required records.
      </p>
      {import.meta.env.VITE_UMAMI_REVIEWED === "yes" &&
        import.meta.env.VITE_UMAMI_ID && (
          <p>
            We use Umami Cloud for traffic analytics. Form responses are
            excluded.
          </p>
        )}
      <h3>Your choices</h3>
      <p>
        For access, corrections or deletion,{" "}
        {email ? (
          <a href={"mailto:" + email}>{email}</a>
        ) : (
          <a href="/contact">contact us</a>
        )}{" "}
        with your request.
      </p>
    </section>
  );
}
export default function App({ page }: { page: string }) {
  const { projects, email, instagram, design, samples } =
    React.useContext(SiteContext);
  const industry = industries.find((i) => i.slug === page),
    home = page === "home",
    project = projects.find((p) => p.id === page);
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Header industry={industry} />
      <main id="main" className={home || industry ? "" : "inner"}>
        {!home &&
          !industry &&
          !project &&
          !["privacy", "404"].includes(page) && (
            <h1 className="sr-only">{page} — Zerolagg Media</h1>
          )}
        {home && (
          <>
            <Opening />
            <Hero />
            {design.sections.map((name) => (
              <React.Fragment key={name}>
                {
                  (
                    {
                      Work: <Work />,
                      Imagine: design.experiments && (
                        <div className="promo">
                          <small>Creative Lab</small>
                          <a href="/brand-simulator">
                            IMAGINE YOUR BRAND HERE. ↗
                          </a>
                        </div>
                      ),
                      Services: <Services />,
                      Transformation: design.experiments && <Transformation />,
                      Process: <Process />,
                      Founding: <Founding />,
                      About: null,
                      FAQ: null,
                      Contact: <Enquiry />,
                    } as Record<string, React.ReactNode>
                  )[name]
                }
              </React.Fragment>
            ))}
          </>
        )}
        {industry && <IndustryPage industry={industry} />}
        {page === "industries" && (
          <section>
            <small>Explore by industry</small>
            <h2>Industries.</h2>
            {industries.map((i) => (
              <a href={"/" + i.slug} key={i.slug} className="project">
                <div className="window">
                  <img src={i.image} alt={i.alt} />
                </div>
                <div className="meta">
                  <h3>{i.name}</h3>
                  {arrow}
                </div>
              </a>
            ))}
            <p>
              Working in another field?{" "}
              <a href="/contact?project=quote">Tell us about your project.</a>
            </p>
          </section>
        )}
        {project && <Campaign p={project} />}
        {page === "work" && <Work />}
        {page === "services" && (
          <>
            <Services />
            {design.experiments && <Transformation />}
          </>
        )}
        {(page === "services" || page === "about") && <Process />}
        {page === "services" && (
          <>
            <Founding />
            <Estimator />
            <Trust />
          </>
        )}
        {page === "about" && (
          <>
            <Trust />
            <DeckSection />
          </>
        )}
        {page === "about" && <About />}
        {page === "contact" && <Enquiry />}
        {page === "lab" && <Lab />}
        {page === "brand-simulator" && <Simulator />}
        {page === "creative-brief" && <DirectorQuiz />}
        {page === "sample" && <Sample />}
        {page === "connect" && <Connect />}
        {page === "terms" && (
          <section>
            <h1>Terms</h1>
            <p>
              Concepts and estimates are illustrative. Project scope, price,
              timing, approval, usage rights and revisions are subject to a
              written agreement. An enquiry or sample application does not
              create a commitment.
            </p>
            <p>
              Please use only material you have permission to share. A simulator
              download is a watermarked preview. Contact us to arrange
              commercial production and licensing.
            </p>
            <a href="/contact">Discuss a project ↗</a>
          </section>
        )}
        {page === "privacy" && <Privacy />}
        {page === "404" && (
          <section>
            <h1>404</h1>
            <p>Page not found.</p>
            <CTA href="/">Back home</CTA>
          </section>
        )}
      </main>
      <footer>
        <Logo />
        <nav>
          {[
            ...links.filter(([n]) => design.experiments || n !== "Lab"),
            ["Start a Project", contact(industry)],
            ["Creative brief", "/creative-brief"],
            ["Connect", "/connect"],
            ["Privacy", "/privacy"],
            ["Terms", "/terms"],
            ...(samples ? [["Free sample", "/sample"]] : []),
          ].map(([text, url]) => (
            <a key={text} href={url}>
              {text}
            </a>
          ))}
          {email && <a href={"mailto:" + email}>{email}</a>}
          {instagram && <a href={instagram}>Instagram</a>}
        </nav>
        <small>
          © {new Date().getFullYear()} Zerolagg Media · Edmonton, Alberta,
          Canada · Original AI-generated concept imagery
        </small>
      </footer>
    </>
  );
}
function Lab() {
  const { media } = React.useContext(SiteContext);
  return (
    <section className="lab">
      <small>Zerolagg / Creative lab</small>
      <h2>Studio experiments.</h2>
      <p>
        Self-initiated studies in light, material and motion. These are
        independent concepts, separate from paid client work.
      </p>
      <div className="toolLinks">
        <a href="#imagine">Brand simulator ↓</a>
        <a href="/creative-brief">Find your direction ↗</a>
      </div>
      {[
        [
          media.sound || "/sound.webp",
          "01 / Product visualization",
          "Cold metal, soft light",
          "A narrow blue edge separates the ear cups from the background. The shift from brushed metal to leather carries the image.",
        ],
        [
          "/mesh.webp",
          "02 / Design exploration",
          "Threads of speed",
          "A single orange cord cuts across a field of silver mesh. This crop tests how much of a shoe we can leave out and still suggest movement.",
        ],
        [
          "/serum.webp",
          "03 / Material study",
          "Surface tension",
          "One suspended drop becomes the focal point of a skincare composition. Soft sage tones leave room for the transparent edges.",
        ],
      ].map(([src, n, title, description]) => (
        <article key={title}>
          <img loading="lazy" src={src} alt={title} />
          <small>{n}</small>
          <h3>{title}</h3>
          <p>{description}</p>
        </article>
      ))}
      <SymbolStudy />
      <Transformation />
      <Simulator />
      <CTA />
    </section>
  );
}
function DeckSection() {
  return (
    <section className="tools">
      <small>Studio profile</small>
      <h2>Capabilities.</h2>
      <Deck />
    </section>
  );
}
