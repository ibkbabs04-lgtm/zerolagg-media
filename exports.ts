export function download(name: string, content: string, type = "text/plain") {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([content], { type }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export async function pdf(title: string, blocks: string[][], deck = false) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });
  const logo = new Image();
  logo.src = "/brand/horizontal-white.png";
  await logo.decode();
  let y = 0;
  function start() {
    doc.setFillColor(9, 9, 12).rect(0, 0, 596, 842, "F");
    doc.addImage(logo, "PNG", 40, 35, 153, 25);
    doc.setDrawColor(49, 91, 255).setLineWidth(2).line(40, 80, 555, 80);
    doc
      .setTextColor(186, 190, 200)
      .setFont("helvetica", "normal")
      .setFontSize(10)
      .text("ZEROLAGG.COM     /     EDMONTON, CANADA", 40, 809)
      .text(String(doc.getNumberOfPages()).padStart(2, "0"), 535, 809);
    y = 125;
  }
  start();
  function lines(str: string, size: number, bold = false) {
    doc.setFont("helvetica", bold ? "bold" : "normal").setFontSize(size);
    const chunks = doc.splitTextToSize(
      str.replaceAll("↗", "").replaceAll("→", "-"),
      505,
    );
    for (const line of chunks) {
      if (y > 770) {
        doc.addPage();
        start();
      }
      doc
        .setTextColor(
          ...((bold ? [248, 248, 248] : [203, 206, 213]) as [
            number,
            number,
            number,
          ]),
        )
        .setFont("helvetica", bold ? "bold" : "normal")
        .setFontSize(size)
        .text(line, 40, y);
      y += size * 1.38;
    }
  }
  lines(title, 32, true);
  for (const [i, [name, text, image, detail]] of blocks.entries()) {
    if (
      (deck &&
        ((image && i > 0) || i === 3 || name === "The Zerolagg Method")) ||
      y > 676 ||
      (image && y > 458)
    ) {
      doc.addPage();
      start();
    }
    if (deck && i === 3) lines("Studio services", 32, true);
    if (deck && name === "The Zerolagg Method")
      lines("Working together", 32, true);
    if (deck && detail) lines(name.split(" / ")[0], 36, true);
    if (image) {
      const img = new Image();
      img.src = image;
      try {
        await img.decode();
        const c = document.createElement("canvas");
        c.width = 1200;
        c.height = 610;
        const scale = Math.max(1200 / img.width, 610 / img.height);
        c.getContext("2d")!.drawImage(
          img,
          (1200 - img.width * scale) / 2,
          (610 - img.height * scale) / 2,
          img.width * scale,
          img.height * scale,
        );
        doc.addImage(
          c.toDataURL("image/jpeg", 0.85),
          "JPEG",
          40,
          y - 18,
          515,
          262,
        );
        y += 274;
        if (detail) {
          const crop = new Image();
          crop.src = detail;
          await crop.decode();
          c.height = 248;
          const k = Math.max(c.width / crop.width, c.height / crop.height);
          c.getContext("2d")!.drawImage(
            crop,
            (c.width - crop.width * k) / 2,
            (c.height - crop.height * k) / 2,
            crop.width * k,
            crop.height * k,
          );
          doc.addImage(
            c.toDataURL("image/jpeg", 0.84),
            "JPEG",
            40,
            y - 11,
            515,
            106,
          );
          y += 112;
        }
      } catch {}
    }
    y += 14;
    lines(detail ? "Independent Concept Campaign" : name, 18, true);
    lines(text || "—", 12);
    y += 8;
  }
  doc.save("Zerolagg-" + title.replace(/[^a-z0-9-]/gi, "-") + ".pdf");
}
export function carry(info: Record<string, string>) {
  try {
    sessionStorage.setItem("zl-brief", JSON.stringify(info));
    location.assign("/contact?from=studio");
  } catch {
    location.assign("/contact");
  }
}
