# Deployment guide

1. Use a private repository without secrets, local database files, test images or build output. Inspect the file list before any upload. No deployment has been made. The deployment configuration uses Node 24, npm ci, the build script, the Express function in api/index.mjs and the server bundle in .runtime. Static assets come from dist. See [Vercel project configuration](https://vercel.com/docs/project-configuration/vercel-json).
2. Provision a separate persistent libSQL database for each environment when authorized. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN as server-side environment variables. The token needs schema creation and read/write access. Tables initialize on the first connection. Back up regularly. Local edits do not travel with the source. For a fresh remote database, configure approved content before launch. To migrate a local site, export only approved site and media rows with your database tooling and verify their IDs. Keep sessions, login attempts and test records out of the transfer.
3. Create a separate production password. In a private PowerShell session run the following and store only its output as the server-side OWNER_PASSWORD_HASH. Do not reuse the local password.

       $secret = Read-Host 'Production owner password' -AsSecureString
       $OutputEncoding = [Text.Encoding]::UTF8
       [Net.NetworkCredential]::new('', $secret).Password | node owner.mjs --hash

4. Set SITE_ORIGIN to the exact HTTPS origin without a trailing slash for production, such as https://zerolagg.com. Leave it unset for changing preview hostnames. Secure cookies are enabled on Vercel. Set PROXY_HOPS only after verifying the trusted proxy boundary. Configure rate limits at the host for public enquiries. Optional Umami analytics uses VITE_UMAMI_ID. Image uploads are limited to 4 MB to stay within [Vercel function limits](https://vercel.com/docs/functions/limitations).
5. With approval, validate a protected preview using a separate database and owner hash. Test all routes, MIME types, persistence after cold starts, maintenance mode and access checks before switching DNS.
6. Add zerolagg.com and www.zerolagg.com in project Domains. Copy the exact apex and www records from the host to the DNS provider. Preserve mail records. Complete any verification prompts, check TLS, redirect www to the apex, and verify the canonical URLs, sitemap and share previews. See [Vercel domain instructions](https://vercel.com/docs/domains/working-with-domains/add-a-domain).


## Database and migration

The existing SQLite/libSQL store remains the source of truth. No new database subscription or Supabase service is required. migrations/001-studio.sql is the idempotent SQLite/libSQL schema applied by store.mjs. The migration creates missing tables and preserves existing rows. It is not PostgreSQL SQL. Test the script against a backup before running it remotely. The site row carries a version number for edit conflicts. The notes table contains private workspace JSON. Sessions and attempts are private and environment-specific.

For hosted use, scope the server token to one database and rotate it when access changes. Keep public preview and production isolated with different databases, login hashes and origins. Limit access to the hosting project and its logs. Check backup restore, cold starts, token failure handling, and database response sizes before launch. Treat hosted previews as private until reviewed. Do not use a public development tunnel.

## Verification

Use a production build on a clean machine. Confirm that /api/admin/state returns 401 without a session, both portal paths return 404, and a maintenance window keeps owner access available. Check all named admin routes, anonymous form persistence and authenticated reads. Smoke-test Range requests for MP4s. The application caps uploads at 4 MB. Plan approved object storage before accepting larger files. Test Vercel rewrites for both the Express function and static files. Local tests do not verify hosted proxy headers, routing, cold starts, secure cookies, DNS or TLS.

Review domain references in render.tsx, PublicTools.tsx, exports.ts and public/robots.txt before changing the domain. The local Lighthouse command is `node audit.mjs http://127.0.0.1:5173/` with a running launcher and installed Playwright Chromium.

