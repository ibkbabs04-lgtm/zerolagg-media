import React, { useState } from "react";
import { download, pdf } from "./exports";
export const routes: Record<string, string> = {
  Overview: "",
  Leads: "leads",
  Clients: "clients",
  Projects: "projects",
  Finance: "finance",
  Invoices: "invoices",
  Proposals: "proposals",
  "Content Calendar": "calendar",
  Workload: "workload",
  "Prompt Library": "prompts",
  "Creative Engine": "creative-engine",
  "Brand showcase": "brand",
  Settings: "settings",
};
type Fields = Record<string, string>;
export type Entry = {
  id?: string;
  title: string;
  kind: string;
  status: string;
  date: string;
  details: string;
  extra?: Fields;
};
type Props = {
  tab: string;
  notes: Entry[];
  leads: Fields[];
  locked: boolean;
  save: (item: Entry) => void;
  remove: (id: string) => void;
};
const pipeline = [
  "New prospect",
  "Contacted",
  "Interested",
  "Meeting scheduled",
  "Proposal sent",
  "Won",
  "Lost",
];
const prompts = [
  "Automotive",
  "Beauty",
  "Product advertising",
  "Scriptwriting",
  "Image generation",
  "Video generation",
  "Storyboarding",
  "Social media captions",
  "Advertising concepts",
];
const stages = [
  "Client",
  "Campaign objective",
  "Creative direction",
  "Ad concepts",
  "Video script",
  "Storyboard",
  "Image prompt",
  "Video prompt",
  "Captions",
  "Quality review",
  "Delivery",
];
const variables = ["Client", "Industry", "Product", "Colours", "Objective"];
const statuses: Record<string, string[]> = {
  Clients: ["Active", "Prospect", "Inactive"],
  Projects: [
    "Planning",
    "In production",
    "Awaiting approval",
    "Revisions",
    "Approved",
    "Delivered",
  ],
  Leads: pipeline,
  Invoices: ["Draft", "Sent", "Paid", "Overdue", "Cancelled"],
  Proposals: ["Draft", "Under review", "Sent", "Accepted", "Declined"],
  Finance: ["Revenue", "Software subscription", "Production expense"],
  Workload: ["Weekly capacity", "University", "Unavailable"],
  "Prompt Library": prompts,
  "Creative Engine": ["Draft", "In review", "Approved", "Delivered"],
  "Content Calendar": [
    "Client delivery",
    "Social content",
    "Production deadline",
    "Approval deadline",
    "Meeting",
    "Follow-up",
  ],
};
const schemas: Record<string, string[]> = {
  Clients: [
    "Business profile",
    "Contact name",
    "Email",
    "Phone",
    "Brand colours",
    "Logo reference",
    "Asset references",
    "Creative preferences",
    "Subscription package",
    "Project history",
    "Revision history",
  ],
  Projects: [
    "Client",
    "Start date",
    "Planned hours",
    "Tasks",
    "Approval status",
    "Revisions",
    "Asset references",
    "Final delivery link",
  ],
  Proposals: [
    "Client",
    "Objectives",
    "Scope",
    "Deliverables",
    "Timeline",
    "Price CAD",
    "Payment schedule",
    "Revision allowance",
    "Terms for owner review",
  ],
  Invoices: [
    "Client",
    "Billing details",
    "Line items",
    "Tax percent",
    "Paid date",
  ],
  Finance: ["Client", "Amount CAD", "Hours worked"],
  "Content Calendar": ["Client", "Time"],
  Workload: ["Hours"],
  "Prompt Library": variables,
  "Creative Engine": ["Client", "Objective", ...stages.slice(2)],
};
const amount = (n: number) =>
  n.toLocaleString("en-CA", { style: "currency", currency: "CAD" });
const value = (e: Entry, k: string) => e.extra?.[k] || "";
const num = (x: string) => (Number.isFinite(+x) ? +x : 0);
const dateKey = (d: Date) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
function invoice(e: Entry) {
  const rows = value(e, "Line items").split("\n").filter(Boolean);
  const subtotal = rows.reduce(
    (sum, line) => sum + num(line.split("|")[1]) * num(line.split("|")[2]),
    0,
  );
  const tax = Math.round(subtotal * num(value(e, "Tax percent"))) / 100;
  return {
    total: subtotal + tax,
    summary:
      "Subtotal " +
      amount(subtotal) +
      " · Tax " +
      amount(tax) +
      " · Total " +
      amount(subtotal + tax) +
      " CAD",
  };
}
function prompt(e: Entry) {
  return variables.reduce(
    (s, key) =>
      s.replaceAll(
        "{" + key.toLowerCase() + "}",
        () => value(e, key) || "{" + key.toLowerCase() + "}",
      ),
    e.details,
  );
}
function engine(e: Entry) {
  const client = value(e, "Client"),
    goal = value(e, "Objective");
  return Object.fromEntries(
    stages
      .slice(2)
      .map((k, i) => [
        k,
        [
          "For " +
            client +
            ", anchor the visual story in one recognizable detail. Objective: " +
            goal,
          "1. Macro detail to full reveal.\n2. One moment of use.\n3. A single headline over a hero shot.",
          "Opening: What makes " +
            client +
            " different?\nMiddle: Show a verified feature in use.\nClose: Invite the next step toward " +
            goal +
            ".",
          "01 Establish the setting.\n02 Follow the action.\n03 Hold on the product.\n04 Brand and action.",
          "Editorial campaign for " +
            client +
            ", controlled studio key light, tactile materials, negative space. Communicate " +
            goal +
            " without unverified claims.",
          "Slow push toward the hero subject for " +
            client +
            ". Keep packaging and brand colours consistent, transition from detail to wide composition.",
          "Discover the details behind " +
            client +
            ". Explore our latest work and get in touch.",
          "[ ] Brand and file checks\n[ ] Verify source rights and claims\n[ ] Captions and crops\n[ ] Written client approval",
          "Client: " +
            client +
            "\nApproved versions:\nDelivery link:\nHandoff date:",
        ][i],
      ]),
  );
}
function EntryEditor({
  item,
  save,
  remove,
  locked,
  notes,
}: { item: Entry; notes: Entry[] } & Pick<
  Props,
  "save" | "remove" | "locked"
>) {
  const [e, set] = useState(item),
    [info, say] = useState("");
  const kind = e.kind,
    fields = schemas[kind] || [];
  const setField = (k: string, v: string) =>
    set({ ...e, extra: { ...e.extra, [k]: v } });
  const lineItems = value(e, "Line items");
  const validLines =
    lineItems.trim() &&
    lineItems
      .trim()
      .split("\n")
      .every((row) =>
        /^.+\|\s*\d+(\.\d+)?\s*\|\s*\d+(\.\d{1,2})?\s*$/.test(row),
      );
  const docFields = [
    ["Status", e.status],
    [kind === "Invoices" ? "Due date" : "Date", e.date],
    ...fields.map((k) => [k, value(e, k)]),
    ["Notes", e.details],
  ];
  if (kind === "Invoices")
    docFields.push(["Invoice total", invoice(e).summary]);
  const plain =
    kind === "Prompt Library"
      ? prompt(e)
      : [e.title, ...docFields.map((b) => b.join("\n"))].join("\n\n");
  const canExport =
    kind !== "Invoices" ||
    !!(validLines && value(e, "Client") && e.date && e.title);
  return (
    <details>
      <summary>
        {item.id
          ? [item.date, item.title, item.status].join(" · ")
          : "Add entry"}
      </summary>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!canExport) {
            say(
              "Enter an invoice number, client, due date and valid line items.",
            );
            return;
          }
          if (
            kind === "Invoices" &&
            notes.some(
              (n) => n.kind === kind && n.id !== e.id && n.title === e.title,
            )
          ) {
            say("Use a unique invoice number.");
            return;
          }
          if (e.status === "Paid" && !value(e, "Paid date")) {
            say("Enter the payment date.");
            return;
          }
          save(e);
        }}
      >
        <label>
          {kind === "Clients"
            ? "Client name"
            : kind === "Invoices"
              ? "Invoice number"
              : "Title"}
          <input
            required
            name="title"
            value={e.title}
            onChange={(ev) => set({ ...e, title: ev.target.value })}
          />
        </label>
        <div className="fields">
          <label>
            {kind === "Prompt Library" ? "Category" : "Status / type"}
            <select
              value={e.status}
              onChange={(ev) => set({ ...e, status: ev.target.value })}
            >
              {Array.from(new Set([...(statuses[kind] || []), e.status])).map(
                (s) => (
                  <option key={s}>{s}</option>
                ),
              )}
            </select>
          </label>
          <label>
            {kind === "Leads"
              ? "Reminder"
              : kind === "Projects" || kind === "Invoices"
                ? "Deadline"
                : "Date"}
            <input
              type="date"
              required={
                [
                  "Projects",
                  "Invoices",
                  "Finance",
                  "Content Calendar",
                ].includes(kind) ||
                (kind === "Workload" && e.status !== "Weekly capacity")
              }
              value={e.date}
              onChange={(ev) => set({ ...e, date: ev.target.value })}
            />
          </label>
        </div>
        {kind === "Creative Engine" && (
          <p>
            Local templates only · No AI provider connected. Edit each stage
            before use.
          </p>
        )}
        {kind === "Workload" && (
          <p>
            Enter hours available each week or hours blocked on the chosen date.
            The most recently dated capacity entry applies.
          </p>
        )}
        {fields.map((k, i) => {
          const numeric = [
            "Planned hours",
            "Hours",
            "Hours worked",
            "Price CAD",
            "Tax percent",
            "Amount CAD",
          ].includes(k);
          const v = value(e, k);
          return (
            <React.Fragment key={k}>
              {kind === "Creative Engine" && i === 2 && (
                <button
                  type="button"
                  className="cta"
                  disabled={!value(e, "Client") || !value(e, "Objective")}
                  onClick={() => {
                    if (
                      !value(e, stages[2]) ||
                      confirm("Replace the editable stage templates?")
                    )
                      set({ ...e, extra: { ...e.extra, ...engine(e) } });
                  }}
                >
                  Prepare local templates
                </button>
              )}
              <label>
                {kind === "Creative Engine" ? i + 1 + " / " : ""}
                {k}
                {k === "Line items" && (
                  <small>
                    One per line · Description | Quantity | Unit price CAD
                  </small>
                )}
                {k === "Tasks" && <small>One task per line</small>}
                {numeric ||
                [
                  "Client",
                  "Time",
                  "Paid date",
                  "Start date",
                  "Email",
                  "Phone",
                ].includes(k) ? (
                  <input
                    type={
                      numeric
                        ? "number"
                        : k.endsWith("date")
                          ? "date"
                          : k === "Time"
                            ? "time"
                            : k === "Email"
                              ? "email"
                              : "text"
                    }
                    list={k === "Client" ? "clientList" : undefined}
                    min={numeric ? 0 : undefined}
                    max={k === "Tax percent" ? 100 : undefined}
                    step={numeric ? ".01" : undefined}
                    value={v}
                    required={
                      (["Amount CAD", "Hours", "Client"].includes(k) &&
                        ![
                          "Finance",
                          "Prompt Library",
                          "Content Calendar",
                        ].includes(kind)) ||
                      k === "Amount CAD"
                    }
                    onChange={(ev) => setField(k, ev.target.value)}
                  />
                ) : (
                  <textarea
                    rows={3}
                    maxLength={5000}
                    value={v}
                    onChange={(ev) => setField(k, ev.target.value)}
                  />
                )}
              </label>
              {k === "Tasks" &&
                v.split("\n").map(
                  (task, j) =>
                    task.trim() && (
                      <label key={j}>
                        <input
                          type="checkbox"
                          checked={task.startsWith("[x] ")}
                          onChange={() =>
                            setField(
                              k,
                              v
                                .split("\n")
                                .map((t, x) =>
                                  x !== j
                                    ? t
                                    : t.startsWith("[x] ")
                                      ? t.slice(4)
                                      : "[x] " + t,
                                )
                                .join("\n"),
                            )
                          }
                        />
                        {task.replace(/^\[x\] /, "")}
                      </label>
                    ),
                )}
              {kind === "Creative Engine" && i >= 2 && (
                <button
                  type="button"
                  onClick={() =>
                    navigator.clipboard.writeText(v).then(
                      () => say(k + " copied."),
                      () => say("Select the text to copy it manually."),
                    )
                  }
                >
                  Copy stage
                </button>
              )}
            </React.Fragment>
          );
        })}
        {kind === "Invoices" && <p>Currency CAD · {invoice(e).summary}</p>}
        {kind === "Prompt Library" && (
          <small>
            Variables · {"{client} {industry} {product} {colours} {objective}"}
          </small>
        )}
        <label>
          {kind === "Prompt Library" ? "Prompt template" : "Notes"}
          <textarea
            name="details"
            maxLength={5000}
            value={e.details}
            onChange={(ev) => set({ ...e, details: ev.target.value })}
          />
        </label>
        {kind === "Prompt Library" && <p>{prompt(e)}</p>}
        {kind === "Proposals" && (
          <p>
            Review payment, usage rights, revisions and all terms before
            sending.
          </p>
        )}
        <div className="toolLinks">
          <button className="cta" disabled={locked}>
            Save entry
          </button>
          {["Invoices", "Proposals"].includes(kind) && (
            <button
              disabled={!canExport}
              type="button"
              onClick={() => pdf(kind.slice(0, -1) + " " + e.title, docFields)}
            >
              Download PDF ↓
            </button>
          )}
          {["Creative Engine", "Prompt Library"].includes(kind) && (
            <>
              <button
                type="button"
                onClick={() =>
                  navigator.clipboard.writeText(plain).then(
                    () => say("Copied."),
                    () => say("Clipboard unavailable. Use export."),
                  )
                }
              >
                Copy
              </button>
              <button
                type="button"
                onClick={() => download("Zerolagg-" + kind + ".txt", plain)}
              >
                Export ↓
              </button>
            </>
          )}
          {kind === "Proposals" && (
            <button
              type="button"
              disabled={locked}
              onClick={() =>
                save({
                  ...e,
                  id: undefined,
                  title: e.title + " copy",
                  status: "Draft",
                })
              }
            >
              Save as new template
            </button>
          )}
          {item.id && kind !== "Leads" && (
            <button
              type="button"
              disabled={locked}
              onClick={() => {
                if (confirm("Delete entry?")) remove(item.id!);
              }}
            >
              Delete entry
            </button>
          )}
        </div>
        <p role="status">{info}</p>
      </form>
    </details>
  );
}
function week(date: Date) {
  const d = new Date(date);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return dateKey(d);
}
export default function Workspace(props: Props) {
  const { notes, tab, leads } = props;
  const [term, search] = useState(""),
    [stage, filter] = useState(""),
    [anchor, jump] = useState(dateKey(new Date())),
    [weekly, toggle] = useState(false);
  const all = (kind: string) => notes.filter((n) => n.kind === kind);
  const items = all(tab)
    .filter((n) => JSON.stringify(n).toLowerCase().includes(term.toLowerCase()))
    .sort((a, b) => a.date.localeCompare(b.date));
  const today = dateKey(new Date()),
    month = today.slice(0, 7);
  const projects = all("Projects").filter((n) => n.status !== "Delivered");
  const invoiceRows = all("Invoices");
  const revenue: Record<string, number> = Object.create(null);
  let monthly = 0,
    income = 0,
    subs = 0,
    cost = 0,
    outstanding = 0,
    hours = 0;
  for (const e of [...all("Finance"), ...invoiceRows]) {
    const isBill = e.kind === "Invoices",
      client = value(e, "Client") || "Unassigned";
    const amount = isBill ? invoice(e).total : num(value(e, "Amount CAD"));
    hours += num(value(e, "Hours worked"));
    if (e.status === "Software subscription") subs += amount;
    else if (e.status === "Production expense") cost += amount;
    else if (e.status === "Paid" || e.status === "Revenue") {
      income += amount;
      if ((isBill ? value(e, "Paid date") : e.date).startsWith(month))
        monthly += amount;
      revenue[client] = (revenue[client] || 0) + amount;
    } else if (["Sent", "Overdue"].includes(e.status)) outstanding += amount;
  }
  const profit = income - subs - cost;
  const monday = week(new Date(anchor + "T12:00:00"));
  const load = all("Workload");
  const capacity = load
    .filter((n) => n.status === "Weekly capacity")
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  const sameWeek = (n: Entry) =>
    n.date && week(new Date(n.date + "T12:00:00")) === monday;
  const blocked = load
    .filter((n) => n.status !== "Weekly capacity" && sameWeek(n))
    .reduce((s, n) => s + num(value(n, "Hours")), 0);
  const planned = projects
    .filter(sameWeek)
    .reduce((s, n) => s + num(value(n, "Planned hours")), 0);
  const free = capacity ? num(value(capacity, "Hours")) - blocked - planned : 0;
  const tasks = projects.flatMap((p) =>
    value(p, "Tasks")
      .split("\n")
      .filter((t) => t.trim() && !t.startsWith("[x] ")),
  );
  const stageOf = (id: string) =>
    all("Leads").find((n) => n.id === id)?.status || pipeline[0];
  const pending = leads.filter((l) => !["Won", "Lost"].includes(stageOf(l.id)));
  function editor(e: Entry) {
    return (
      <EntryEditor
        {...props}
        item={e}
        key={(e.id || "new") + JSON.stringify(e) + notes.length}
      />
    );
  }
  const list = leads.filter(
    (l) =>
      (!stage || stageOf(l.id) === stage) &&
      JSON.stringify(l).toLowerCase().includes(term.toLowerCase()),
  );
  const events = notes.filter(
    (n) =>
      n.date &&
      [
        "Projects",
        "Content Calendar",
        "Leads",
        "Workload",
        "Invoices",
      ].includes(n.kind) &&
      n.status !== "Weekly capacity",
  );
  const start = weekly
    ? new Date(monday + "T12:00:00")
    : new Date(anchor.slice(0, 7) + "-01T12:00:00");
  const dates = Array.from(
    {
      length: weekly
        ? 7
        : new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate(),
    },
    (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return dateKey(d);
    },
  );
  const exportCSV = () => {
    const rows = list.map(
      (l) =>
        ({
          ...l,
          stage: stageOf(l.id),
          reminder: notes.find((n) => n.id === l.id)?.date || "",
          notes: notes.find((n) => n.id === l.id)?.details || "",
        }) as Fields,
    );
    const keys = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
    download(
      "Zerolagg-leads.csv",
      [keys, ...rows.map((r) => keys.map((k) => String(r[k] || "")))]
        .map((row) =>
          row
            .map(
              (x) =>
                '"' +
                x.replace(/^[\s]*[=+@-]/, "'$&").replaceAll('"', '""') +
                '"',
            )
            .join(","),
        )
        .join("\r\n"),
      "text/csv",
    );
  };
  return (
    <div className="workspace">
      <datalist id="clientList">
        {all("Clients").map((c) => (
          <option key={c.id} value={c.title} />
        ))}
      </datalist>
      {tab === "Overview" && (
        <>
          <small>Current workload · {today}</small>
          {Object.entries({
            "Active clients": all("Clients").filter(
              (n) => n.status === "Active",
            ).length,
            "Pending enquiries": pending.length,
            "Outstanding tasks": tasks.length,
            "Revenue this month": amount(monthly),
          }).map(([k, v]) => (
            <p key={k}>
              {k} · {v}
            </p>
          ))}
          <h3>Project deadlines & deliveries</h3>
          {!projects.length && <p>No open projects.</p>}
          {projects
            .sort((a, b) => a.date.localeCompare(b.date))
            .map((p) => (
              <p key={p.id}>
                {p.date} · {p.title} · {p.status}
              </p>
            ))}
          {events
            .filter((n) => n.kind === "Content Calendar" && n.date >= today)
            .map((n) => (
              <p key={n.id}>
                {n.date} · {n.title}
              </p>
            ))}
        </>
      )}
      {["Workload", "Overview"].includes(tab) && (
        <article>
          <small>Week of {monday}</small>
          {tab === "Workload" && (
            <label>
              Review week
              <input
                type="date"
                value={anchor}
                onChange={(e) => e.target.value && jump(e.target.value)}
              />
            </label>
          )}
          <p>
            {planned} planned hours · {blocked} unavailable hours
          </p>
          <p role="status">
            {!capacity
              ? "Set weekly hours in Workload."
              : free < 0
                ? "Over capacity by " + -free + " hours"
                : free + " hours remaining"}
          </p>
          <small>
            Planned hours are assigned to each project’s deadline week.
          </small>
        </article>
      )}
      {tab === "Finance" && (
        <>
          <p>
            CAD · Paid invoices plus revenue entries. Record each payment once.
            Totals include any invoice tax and are for planning only.
          </p>
          {Object.entries({
            Revenue: income,
            "Software subscriptions": subs,
            "Production expenses": cost,
            "Outstanding invoices": outstanding,
            "Estimated cash surplus": profit,
            "Effective hourly earnings": hours ? profit / hours : null,
          }).map(([k, v]) => (
            <p key={k}>
              {k} · {v === null ? "No hours recorded" : amount(v)}
            </p>
          ))}
          <h3>Revenue by client</h3>
          {Object.entries(revenue).map(([name, v]) => (
            <p key={name}>
              {name} · {amount(v)}
            </p>
          ))}
        </>
      )}
      {tab === "Content Calendar" && (
        <>
          <div className="toolLinks">
            <button onClick={() => toggle(!weekly)}>
              Show {weekly ? "month" : "week"}
            </button>
            <input
              type="date"
              aria-label="Calendar date"
              value={anchor}
              onChange={(e) => e.target.value && jump(e.target.value)}
            />
          </div>
          <div className="board">
            <div className="calendar">
              {dates.map((d, i) => (
                <div
                  key={d}
                  style={{
                    gridColumn: i
                      ? undefined
                      : String(((start.getDay() + 6) % 7) + 1),
                  }}
                >
                  <small>
                    {new Date(d + "T12:00:00").toLocaleDateString("en-CA", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    })}
                  </small>
                  {events
                    .filter((n) => n.date === d)
                    .map((n) => (
                      <p key={n.id}>
                        {n.title} · {n.status} {value(n, "Time")}
                      </p>
                    ))}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
      {tab !== "Overview" && (
        <input
          type="search"
          aria-label="Filter entries"
          placeholder="Search entries"
          value={term}
          onChange={(e) => search(e.target.value)}
        />
      )}
      {tab === "Leads" ? (
        <>
          <select
            aria-label="Pipeline stage"
            value={stage}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">All stages</option>
            {pipeline.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <button className="cta" disabled={!list.length} onClick={exportCSV}>
            Export CSV
          </button>
          <p>
            Change the stage inside a follow-up and save to move the enquiry.
          </p>
          <div className="board">
            <div className="pipeline">
              {pipeline
                .filter((s) => !stage || s === stage)
                .map((s) => (
                  <div key={s}>
                    <small>{s}</small>
                    {list
                      .filter((l) => stageOf(l.id) === s)
                      .map((l) => (
                        <article key={l.id}>
                          <strong>{l.business}</strong>
                          {Object.entries(l)
                            .filter(([k]) => k !== "id")
                            .map(([k, v]) => (
                              <p key={k}>
                                {k} · {String(v)}
                              </p>
                            ))}
                          {editor(
                            notes.find((n) => n.id === l.id) || {
                              kind: "Leads",
                              title: l.business + " follow-up",
                              status: s,
                              date: "",
                              details: "",
                              id: l.id,
                            },
                          )}
                        </article>
                      ))}
                  </div>
                ))}
            </div>
          </div>
        </>
      ) : (
        tab !== "Overview" && (
          <>
            {editor({
              title: "",
              date: "",
              kind: tab,
              status: statuses[tab]?.[0] || "",
              details: "",
            })}
            {!items.length && <p>No matching entries.</p>}
            {items.map(editor)}
          </>
        )
      )}
    </div>
  );
}
