# Private launch checklist

No deployment or purchase has been authorized.

## Local release

- [ ] Set the owner password on a trusted Windows account. Review database location, OneDrive syncing, private backups and retention.
- [ ] Approve all five independent concepts, Lab experiments, public image rights, contact details, prices, scope and content.
- [ ] Confirm the brief inbox has a responsible owner. Email notifications and CRM forwarding are not connected.
- [ ] Test both batch launchers, the production build, npm test, physical phones, Safari and Firefox. Check social previews, contrast, keyboard navigation and reduced motion.
- [ ] Review the privacy notice against the actual hosting, data retention and analytics choices.

## Hosting, only with approval

- [ ] Set up separate test and production libSQL databases, backups, scoped tokens, owner hashes, exact allowed HTTPS origins and hosting limits. Keep secrets out of the repository and public environment variables.
- [ ] Confirm the Vercel function serves dynamic routes and the generated renderer. Confirm serverless database writes survive restart. Check image uploads, publication changes, maintenance mode, anonymous access denial and session expiry.
- [ ] Enable hosting-level rate limits and monitor failures. Review data access, restore procedure, privacy contact and alerting.
- [ ] Verify records for zerolagg.com and www, TLS certificates, redirects, existing mail settings, robots.txt, sitemap, metadata and custom 404.
- [ ] Confirm production approval before publishing. Optional integrations such as social links and Umami require their own settings.

## Portal remains disabled

- [ ] Connect a verified client identity provider, revocation and tenant membership checks. Use distinct identities for clients and the owner.
- [ ] Implement tenant-scoped database operations for every request and transaction. Approvals must check the current deliverable version and record the authenticated actor.
- [ ] Configure private file storage, malware scanning, permitted formats, quotas, retention and download authorization. Do not use the public Media Library.
- [ ] Connect invoice records to an approved source, add client-facing screens, audit logging and cross-client isolation tests. Review security before attaching any route. There is no public enable switch.

