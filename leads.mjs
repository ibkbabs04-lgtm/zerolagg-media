import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync(process.env.DB_PATH || "leads.sqlite", {
  readOnly: true,
});
for (const { created, details } of db
  .prepare("SELECT created, details FROM leads ORDER BY created DESC")
  .iterate()) {
  console.log(created, JSON.parse(details));
}
db.close();
