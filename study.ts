export function study(id: string) {
  const n = ["obsidian", "apex", "velora", "form", "auren"].indexOf(id);
  return n < 0 ? "Concept" : "Study 0" + (n + 1);
}
