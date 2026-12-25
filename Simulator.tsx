import React, { useState, useEffect, useRef } from "react";
import { directions, industriesDemo } from "./experience";
import { carry } from "./exports";
const formats = [
  "Instagram post",
  "Vertical advertisement",
  "Digital billboard",
  "Promotional poster",
  "Product advertisement",
  "Website banner",
];
const ratios = [1, 9 / 16, 3, 4 / 5, 1.5, 2.4];
export default function Simulator() {
  const [ind, pick] = useState(0),
    [look, style] = useState(0),
    [name, type] = useState(""),
    [format, size] = useState(0),
    [color, tint] = useState("#ffdfa6"),
    [ink, paint] = useState("#111117"),
    [logo, setLogo] = useState(""),
    [error, say] = useState(""),
    [ready, done] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const row = industriesDemo[ind];
  useEffect(
    () => () => {
      if (logo) URL.revokeObjectURL(logo);
    },
    [logo],
  );
  useEffect(() => {
    let stale = false;
    done(false);
    const load = async (src: string) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      return img;
    };
    async function draw() {
      const [image, mark] = await Promise.all([
        load("/" + row[1] + ".webp"),
        logo ? load(logo) : null,
        document.fonts.ready,
      ]);
      if (stale) return;
      const el = canvas.current!,
        c = el.getContext("2d")!,
        w = (el.width = ratios[format] > 1 ? 1800 : 1080),
        h = (el.height = Math.round(w / ratios[format])),
        u = Math.min(w, h),
        m = u * 0.065,
        wide = w > h;
      c.fillStyle = ink;
      c.fillRect(0, 0, w, h);
      const minimal = look === 2,
        organic = look === 4,
        top = minimal || organic ? 0.18 * h : 0,
        height = top ? 0.54 * h : h;
      const scale =
        Math.max(w / image.width, height / image.height) *
        (1 + [0, 0.16, 0, 0.12, 0, 0.25][look]);
      c.save();
      c.beginPath();
      if (organic)
        c.ellipse(w / 2, h * 0.45, w * 0.43, h * 0.27, 0, 0, Math.PI * 2);
      else c.rect(0, top, w, height);
      c.clip();
      c.filter = [
        "contrast(1.1)",
        "saturate(1.6)",
        "grayscale(1)",
        "hue-rotate(150deg)",
        "sepia(.35)",
        "grayscale(1)",
      ][look];
      c.drawImage(
        image,
        (w - image.width * scale) * 0.76,
        top + (height - image.height * scale) / 2,
        image.width * scale,
        image.height * scale,
      );
      c.restore();
      if (!top) {
        const fade = c.createLinearGradient(0, 0, wide ? w : 0, wide ? 0 : h);
        fade.addColorStop(0, ink + (wide ? "ee" : "99"));
        fade.addColorStop(0.56, ink + "19");
        fade.addColorStop(1, ink + (wide ? "11" : "f5"));
        c.fillStyle = fade;
        c.fillRect(0, 0, w, h);
      }
      const right = look === 5,
        center = organic;
      const x = center ? w / 2 : right ? w - m : m;
      c.textAlign = center ? "center" : right ? "right" : "left";
      c.fillStyle = color;
      c.font = "bold " + u * 0.044 + 'px "Space Grotesk Variable"';
      c.fillText(
        (name.trim() || row[0]).toUpperCase(),
        x,
        m + u * 0.036,
        w * 0.65,
      );
      if (mark) {
        const k = Math.min((u * 0.18) / mark.width, (u * 0.087) / mark.height);
        c.drawImage(
          mark,
          right ? m : w - m - mark.width * k,
          m,
          mark.width * k,
          mark.height * k,
        );
      }
      const sz = u * (top ? 0.076 : wide ? 0.125 : 0.106);
      const copy = row[look + 2];
      c.font =
        ["normal", "italic 800", "400", "bold", "italic", "italic"][look] +
        " " +
        sz +
        "px " +
        [
          "Georgia",
          '"Inter Variable"',
          '"Inter Variable"',
          "monospace",
          "Georgia",
          "Georgia",
        ][look];
      const words = (
          look === 1 || look === 3 ? copy.toUpperCase() : copy
        ).split(" "),
        lines = [""];
      const max = top ? w * 0.89 : wide ? w * 0.55 : w * 0.85;
      for (const word of words) {
        const i = lines.length - 1;
        if (lines[i] && c.measureText(lines[i] + " " + word).width > max)
          lines.push(word);
        else lines[i] = (lines[i] + " " + word).trim();
      }
      let y =
        (top ? h * 0.87 : wide ? h * 0.72 : h * 0.84) -
        (lines.length - 1) * sz * 1.03;
      for (const line of lines) {
        c.fillText(line, x, y, max);
        y += sz * 1.03;
      }
      c.fillStyle = "#fff";
      c.shadowColor = "#000";
      c.shadowBlur = 5;
      c.textAlign = "left";
      c.font = "bold " + u * 0.024 + "px sans-serif";
      c.fillText("ZEROLAGG    /    ILLUSTRATIVE CONCEPT", m, h - u * 0.04);
      done(true);
    }
    draw().catch(() => {
      if (!stale) {
        say("Could not read the image. Try a different PNG, JPEG or WebP.");
        setLogo("");
      }
    });
    return () => {
      stale = true;
    };
  }, [ind, look, format, name, color, ink, logo]);
  function dropdown(
    label: string,
    list: string[],
    value: number,
    change: (v: number) => void,
  ) {
    return (
      <label>
        {label}
        <select value={value} onChange={(e) => change(+e.target.value)}>
          {list.map((item, i) => (
            <option key={item} value={i}>
              {item}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <section id="imagine" className="pair dark tools">
      <div>
        <small>Brand simulator / Illustrative concept</small>
        <h2>IMAGINE YOUR BRAND HERE.</h2>
        <label>
          Business name
          <input
            maxLength={42}
            value={name}
            onChange={(e) => type(e.target.value)}
          />
        </label>
        <label>
          Logo · stays in your browser
          <input
            type="file"
            accept="image/jpeg,image/webp,image/png"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              if (
                !["image/png", "image/jpeg", "image/webp"].includes(f.type) ||
                f.size > 4194304
              ) {
                say("Choose a PNG, JPEG or WebP up to 4 MB.");
                return;
              }
              say("");
              setLogo(URL.createObjectURL(f));
            }}
          />
        </label>
        {logo && <button onClick={() => setLogo("")}>Remove logo</button>}
        <p role="status">{error}</p>
        {dropdown(
          "Industry",
          industriesDemo.map((x) => x[0]),
          ind,
          pick,
        )}
        {dropdown("Visual direction", directions, look, (v) => {
          style(v);
          tint(
            ["#ffdfa6", "#ffffff", "#141414", "#99eaff", "#183021", "#fff1eb"][
              v
            ],
          );
          paint(
            ["#140d08", "#911d09", "#eceae6", "#001234", "#d1debb", "#321721"][
              v
            ],
          );
        })}
        {dropdown("Format", formats, format, size)}
        <div className="grid grid-cols-2 gap-4">
          <label>
            Type colour
            <input
              type="color"
              value={color}
              onChange={(e) => tint(e.target.value)}
            />
          </label>
          <label>
            Background
            <input
              type="color"
              value={ink}
              onChange={(e) => paint(e.target.value)}
            />
          </label>
        </div>
      </div>
      <div>
        <canvas ref={canvas} aria-label="Illustrative ad preview" />
        <button
          disabled={!ready}
          onClick={() => {
            const a = document.createElement("a");
            a.href = canvas.current!.toDataURL();
            a.download = "Zerolagg-concept.png";
            a.click();
          }}
        >
          Download watermarked preview ↓
        </button>
        <button
          className="cta"
          onClick={() =>
            carry({
              business: name,
              industry: row[0],
              style: directions[look],
              description:
                "Create this for my business. " +
                formats[format] +
                " in " +
                directions[look] +
                " using " +
                color +
                " and " +
                ink +
                ".",
            })
          }
        >
          BRING THIS CONCEPT TO LIFE ↗
        </button>
      </div>
    </section>
  );
}
