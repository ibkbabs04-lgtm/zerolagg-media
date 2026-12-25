// Internal service only. No HTTP routes or credentials are attached.
import { randomUUID } from "node:crypto";
const valid = (x) => typeof x === "string" && /^[A-Za-z0-9_-]{1,100}$/.test(x);
export function portal({ authenticate, repository, privateStore, scan }) {
  if (!authenticate || !repository || !privateStore || !scan)
    throw Error("Portal integrations missing");
  return async function forProject(request, projectId) {
    const identity = await authenticate(request);
    if (
      !identity ||
      !valid(identity.subject) ||
      !valid(identity.clientId) ||
      !valid(projectId)
    )
      throw Error("Access denied");
    const { clientId, subject } = identity;
    const scope = Object.freeze({ clientId, projectId, subject });
    // The adapter must check current membership on each operation.
    const project = await repository.authorizedProject(scope);
    if (project?.clientId !== clientId || project?.id !== projectId)
      throw Error("Access denied");
    const prefix = clientId + "/" + projectId + "/";
    return {
      status: () => project.status,
      invoices: () => repository.listInvoices(scope),
      deliverables: () => repository.listDeliverables(scope),
      async review(itemId, revision, decision, comment = "") {
        if (
          !valid(itemId) ||
          !Number.isSafeInteger(revision) ||
          revision < 1 ||
          !["approve", "revise"].includes(decision) ||
          typeof comment !== "string" ||
          comment.length > 4000 ||
          (decision === "revise" && !comment.trim())
        )
          throw Error("Invalid review");
        return repository.reviewCurrentVersion(scope, {
          itemId,
          revision,
          decision,
          comment,
        });
      },
      async upload(bytes) {
        if (
          !Buffer.isBuffer(bytes) ||
          !bytes.length ||
          bytes.length > 20 * 1024 * 1024 ||
          (await scan(bytes)) !== true
        )
          throw Error("File rejected");
        const key = prefix + "uploads/" + randomUUID();
        await privateStore.putPrivate(key, bytes);
        return repository.attachUpload(scope, key);
      },
      async download(itemId) {
        if (!valid(itemId)) throw Error("Access denied");
        const file = await repository.releasedFile(scope, itemId);
        if (
          !file ||
          file.clientId !== clientId ||
          file.projectId !== projectId ||
          !valid(file.storageId) ||
          !["deliverables", "invoices"].includes(file.kind)
        )
          throw Error("Access denied");
        return privateStore.readPrivate(
          prefix + file.kind + "/" + file.storageId,
        );
      },
    };
  };
}
