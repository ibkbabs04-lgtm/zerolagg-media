import React, { useState, useEffect, useRef } from "react";
import { interests } from "./data";
import { industries } from "./industries";
import { directions } from "./experience";
const stages = [
  "What industry are you in?",
  "What would you like us to create?",
  "Which visual style fits your business?",
  "What is your primary business objective?",
  "What is your estimated budget?",
  "When do you need the project?",
  "Contact information",
  "Review and submit",
];
const fields = [
  "industry",
  "service",
  "style",
  "objective",
  "budget",
  "timeline",
];
const choices = [
  [
    "Automotive",
    "Beauty & skincare",
    "Ecommerce",
    "Sports & fitness",
    "Hospitality",
    "Home services",
    "Consumer products",
  ],
  interests,
  directions,
  [
    "Launch a product",
    "Build awareness",
    "Generate enquiries",
    "Increase sales",
    "Refresh our identity",
    "Explore creative options",
  ],
  [
    "Under $500",
    "$500 – $999",
    "$1,000 – $2,499",
    "$2,500 – $4,999",
    "$5,000+",
    "Open to guidance",
  ],
  ["Within two weeks", "Within a month", "One to three months", "Flexible"],
];
const details = [
  ["name", "Name"],
  ["business", "Business name"],
  ["email", "Email"],
  ["url", "Website or social media"],
  ["description", "Project description"],
];
export default function Enquiry({ initialIndustry = "" }) {
  const [data, set] = useState<Record<string, string>>({
    industry: initialIndustry,
    service: "",
    style: "",
    objective: "",
    budget: "",
    timeline: "",
    fax: "",
  });
  const [step, go] = useState(0),
    [message, say] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const i = industries.find((x) => x.slug === q.get("industry"));
    if (q.get("from") === "studio") {
      try {
        const pref = JSON.parse(sessionStorage.getItem("zl-brief") || "{}");
        set((d) => ({ ...d, ...pref }));
        return;
      } catch {}
    }
    set((d) => ({
      ...d,
      industry: i?.name || q.get("sector")?.slice(0, 150) || initialIndustry,
      business: q.get("brand")?.slice(0, 100) || "",
      style: directions.find((v) => v === q.get("look")) || "",
      service:
        q.get("project") === "audit"
          ? "Free Creative Audit"
          : q.get("project") === "quote"
            ? "Custom quote"
            : q.get("project") === "founding"
              ? interests[0]
              : "",
    }));
  }, [initialIndustry]);
  function change(key: string, value: string) {
    set((d) => ({ ...d, [key]: value }));
    say("");
  }
  function move(n: number) {
    say("");
    go(n);
    requestAnimationFrame(() => heading.current?.focus());
  }
  const key = fields[step],
    busy = message === "Sending…";
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (step < 6 && !data[key]?.trim()) {
      say("Please choose an option to continue.");
      return;
    }
    if (step === 6 && data.description?.trim().length < 10) {
      say("Please describe your project in at least 10 characters.");
      return;
    }
    if (step < 7) {
      move(step + 1);
      return;
    }
    say("Sending…");
    try {
      const r = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(15000),
      });
      if (r.status === 201 && (await r.json()).saved) say("saved");
      else
        say(
          r.status === 429
            ? "Too many attempts. Try again in 15 minutes."
            : r.status === 400
              ? "Check your email, website or social handle and project details."
              : "Unable to save your enquiry. Try again shortly.",
        );
    } catch {
      say("Couldn’t confirm delivery. Check your connection and try again.");
    }
  }
  return (
    <section className="pair" id="contact">
      <div>
        <small>Project brief</small>
        <h2>
          LET’S CREATE
          <br />
          SOMETHING.
        </h2>
      </div>
      {message === "saved" ? (
        <h3 role="status">
          Thank you. We’ve received your enquiry and will reply by email.
        </h3>
      ) : (
        <form onSubmit={submit} className="brief">
          <small>
            {step === 7
              ? "Your brief · " + data.business
              : "Step 0" + (step + 1) + " / 07"}
          </small>
          <progress
            max={7}
            value={Math.min(step + 1, 7)}
            aria-label="Brief progress"
          />
          <h3 tabIndex={-1} ref={heading}>
            {stages[step]}
          </h3>
          {step < 6 && (
            <div className="choices">
              {choices[step].map((choice) => {
                const values = data[key].split(", ").filter(Boolean);
                const active = values.includes(choice);
                return (
                  <button
                    type="button"
                    key={choice}
                    aria-pressed={active}
                    onClick={() =>
                      change(
                        key,
                        step === 1
                          ? (active
                              ? values.filter((x) => x !== choice)
                              : [...values, choice]
                            ).join(", ")
                          : choice,
                      )
                    }
                  >
                    {choice}
                  </button>
                );
              })}
            </div>
          )}
          {step === 0 && (
            <label>
              Industry
              <input
                name="industry"
                value={data.industry}
                required
                maxLength={150}
                placeholder="Select above or type your industry"
                onChange={(e) => change("industry", e.target.value)}
              />
            </label>
          )}
          {step === 1 && <p>Select one or more services.</p>}
          {step === 6 && (
            <div className="grid gap-6 sm:grid-cols-2">
              {details.map(([n, label]) => (
                <label key={n} className={n === "description" ? "full" : ""}>
                  {label}
                  {n === "description" ? (
                    <textarea
                      required
                      rows={4}
                      name={n}
                      minLength={10}
                      maxLength={1500}
                      placeholder="Tell us about your brand and what you’d like to create."
                      value={data[n] || ""}
                      onChange={(e) => change(n, e.target.value)}
                    />
                  ) : (
                    <input
                      required
                      name={n}
                      type={n === "email" ? "email" : "text"}
                      pattern={
                        n === "url"
                          ? "(@[a-zA-Z0-9_.]{1,30}|(https?://)?[^ ]+[.][^ ]+)"
                          : n === "email"
                            ? ".+@.+[.].+"
                            : ".*\\S.*"
                      }
                      placeholder={
                        n === "url" ? "example.com or @yourbrand" : ""
                      }
                      maxLength={250}
                      value={data[n] || ""}
                      onChange={(e) => change(n, e.target.value)}
                    />
                  )}
                </label>
              ))}
            </div>
          )}
          {step === 7 && (
            <>
              {[...fields.map((k, i) => [k, stages[i]]), ...details].map(
                ([k, label], i) => (
                  <button
                    type="button"
                    disabled={busy}
                    className="review"
                    key={k}
                    onClick={() => move(Math.min(i, 6))}
                  >
                    <small>{label} · Edit</small>
                    {data[k]}
                  </button>
                ),
              )}
              <a href="/privacy" target="_blank">
                Privacy policy ↗
              </a>
            </>
          )}
          <input
            hidden
            name="fax"
            autoComplete="off"
            value={data.fax}
            onChange={(e) => change("fax", e.target.value)}
          />
          <div className="actions">
            {step > 0 && (
              <button
                disabled={busy}
                type="button"
                onClick={() => move(step - 1)}
              >
                ← Back
              </button>
            )}
            <button disabled={busy} className="cta">
              {busy ? "Sending…" : step === 7 ? "Send Enquiry ↗" : "Continue →"}
            </button>
          </div>
          <p role="status">{message}</p>
        </form>
      )}
    </section>
  );
}
