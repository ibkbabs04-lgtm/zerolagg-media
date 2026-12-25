import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
const dir = "public/brand/";
await mkdir(dir, { recursive: true });
const letters = {
  Z: "M0 0H34V6L12 24H34V30H0V24L22 6H0Z",
  E: "M0 0H32V6H7V12H30V18H7V24H32V30H0Z",
  R: "M0 0H24Q34 0 34 10Q34 18 26 19L35 30H26L17 20H7V30H0ZM7 6V14H23Q27 14 27 10Q27 6 23 6Z",
  O: "M13 0H21Q35 0 35 15T21 30H13Q0 30 0 15T13 0ZM14 6Q7 6 7 15T14 24H21Q28 24 28 15T21 6Z",
  L: "M0 0H7V24H30V30H0Z",
  A: "M0 30L16 0H24L40 30H32L29 24H11L8 30ZM14 18H26L20 7Z",
  G: "M34 9H26Q25 6 20 6H14Q7 6 7 15T14 24H27V18H17V12H34V30H13Q0 30 0 15T13 0H21Q32 0 34 9Z",
};
const type = [..."ZEROLAGG"]
  .map(
    (c, i) =>
      '<path transform="translate(' +
      [0, 39, 76, 115, 155, 186, 230, 269][i] +
      ' 0)" d="' +
      letters[c] +
      '"/>',
  )
  .join("");
const mark =
  '<path class="upper" d="M11 4L62 4L62 12L25 49L40 49L30 59L2 59L2 51L39 14L1 14ZM51 30L62 19L62 43L66 43L50 59L37 59L51 45Z"/>';
const alt =
  '<path d="M3 4H60L27 37H12L35 14H3ZM60 11V43H49V37L37 49H61V59H9L49 19Z"/>';
const word = '<g class="type" transform="translate(2 2)">' + type + "</g>";
const lock =
  mark + '<g class="type" transform="translate(82 16)">' + type + "</g>";
const svg = (w, h, body, color) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="${color}" fill-rule="evenodd">${body}</svg>`;
async function asset(name, w, h, body, color = "#fff", width = 1600) {
  const file = svg(w, h, body, color);
  await writeFile(dir + name + ".svg", file);
  await sharp(Buffer.from(file), { density: 500 })
    .resize(width)
    .png()
    .toFile(dir + name + ".png");
}
for (const [name, color] of Object.entries({
  white: "#fff",
  black: "#000",
  blue: "#315BFF",
})) {
  await asset("symbol-" + name, 66, 63, mark, color, 768);
  await asset("horizontal-" + name, 388, 63, lock, color);
  await asset("wordmark-" + name, 307, 34, word, color);
  await asset("monogram-" + name, 64, 63, alt, color, 768);
}
await asset(
  "primary",
  388,
  63,
  '<g fill="#315bff">' +
    mark +
    '</g><g transform="translate(82 16)">' +
    type +
    "</g>",
);
await asset("watermark", 388, 63, '<g opacity=".68">' + lock + "</g>");
await asset(
  "profile",
  100,
  100,
  '<rect width="100" height="100" fill="#070708"/><g transform="translate(17 18)">' +
    mark +
    "</g>",
  "#fff",
  1080,
);
await asset(
  "favicon",
  76,
  76,
  '<rect width="76" height="76" fill="#315bff"/><g transform="translate(5 6)">' +
    mark +
    "</g>",
  "#fff",
  64,
);
await writeFile(
  dir + "reveal.svg",
  svg(
    388,
    63,
    `<defs><linearGradient id="shine"><stop stop-color="#fff"/><stop offset=".35" stop-color="#8894a8"/><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#fff"/><animateTransform attributeName="gradientTransform" type="translate" from="-1 0" to="1 0" dur="1.25s" fill="freeze"/></linearGradient></defs>
<style>@media(prefers-reduced-motion:no-preference){.upper{animation:trace .85s both;stroke:white;stroke-width:.65;stroke-dasharray:420}.type{animation:arrive .55s .5s both}}@keyframes trace{0%{stroke-dashoffset:420;fill-opacity:0;transform:translateX(10px)}55%{fill-opacity:0}100%{stroke-dashoffset:0;fill-opacity:1;transform:none}}@keyframes arrive{from{opacity:0}to{opacity:1}}</style>${lock}`,
    "url(#shine)",
  ),
);
