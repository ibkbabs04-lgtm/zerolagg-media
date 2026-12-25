# Zerolagg launch checklist

## Local implementation

- [x] Existing application extended with multi-industry concept campaigns, Director’s mode, Lab, simulator, seven-step enquiry, visual questionnaire and downloadable assets.
- [x] Owner authentication, draft visibility, CRM, calendar, planning, proposal, invoice, prompt and production tools integrated.
- [x] Local database schema and deployment configuration prepared.
- [x] Production build, Chromium tests at 320, 375, 390, 768, 1024, 1440 and 1920 pixels, and isolated portal service tests.
- [x] Private portal routes disabled. No customer sign-in or live payment collection.

## Owner review

- [ ] Set a unique owner password and confirm private storage outside the synced OneDrive folder before entering genuine personal information.
- [ ] Confirm the artwork, copy, sample availability, intro offer, estimator amounts, taxes, licensing, source file rights, revisions, payment terms and timeline.
- [ ] Review the terms, privacy page, AI disclosure, record retention, approved media and proposed invoice content. Verify PDFs against real names, fonts and tax settings.
- [ ] Configure business email and socials. Assign responsibility for checking incoming briefs. Email notifications are not configured.
- [ ] Check actual desktop browsers and physical mobile devices, especially Safari, keyboard-only access, the 3D fallback and any supplied media.
- [ ] Review MISSING_ASSETS.md and BRAND_GUIDELINES.md.

## Hosting checks after approval

- [ ] Follow DEPLOYMENT_GUIDE.md with separate production and staging databases. Review permissions, backup restoration, login rate limits, environment secrets and image upload size.
- [ ] Verify the Vercel server renderer, API rewrites, persistence across cold starts, secure cookies, proxy headers, analytics choice and monitoring in a protected environment.
- [ ] Recheck all public links, videos, metadata, keyboard paths, downloads, error handling and performance on the hosted origin.
- [ ] Obtain explicit publication approval before any external deployment, DNS change, purchases or paid integrations.
- [ ] Verify domain records, HTTPS, www redirect, QR destination and sitemap. Submit a controlled test brief after launch and confirm owner retrieval.
- [ ] Leave the portal unmounted until separate client sign-in, secure storage, malware scanning, scoped database adapters, billing source and cross-client tests are complete.

