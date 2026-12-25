import assert from "node:assert/strict";
import { portal } from "./foundation.mjs";
const subject = "user",
  clientId = "a",
  id = "project";
const open = portal({
  authenticate: async () => ({ subject, clientId }),
  repository: {
    authorizedProject: async () => ({ id, clientId, status: "testing" }),
    releasedFile: async () => ({
      clientId: "b",
      projectId: id,
      storageId: "x",
      kind: "invoices",
    }),
    reviewCurrentVersion: async (scope, r) => r.decision,
  },
  privateStore: {},
  scan: async () => false,
});
await assert.rejects(open({}, "other"), /Access denied/);
const session = await open({}, id);
assert.equal(session.status(), "testing");
await assert.rejects(session.download("x"), /Access denied/);
await assert.rejects(session.upload(Buffer.from("file")), /File rejected/);
await assert.rejects(session.review("x", 1, "revise"), /Invalid/);
assert.equal(await session.review("x", 1, "approve"), "approve");
console.log("Isolated portal service checks passed");
