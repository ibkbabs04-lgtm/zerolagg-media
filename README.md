# Zerolagg Media

## Open the site on Windows

| Double-click | Action |
|---|---|
| Start-Zerolagg.bat | Open the local site |
| Open-Admin.bat | Start or reuse the local site and open owner sign-in |
| Set-Owner-Zerolagg.bat | Set or reset the local password |
| Preview-Production.bat | Open production preview through Preview-Zerolagg.bat |
| Stop-Zerolagg.bat | Ask the development and preview processes for this project to stop via private local IPC |

Local links use the port printed by the launcher. The current defaults are [home](http://127.0.0.1:5173/), [studio](http://127.0.0.1:5173/admin), [brand room](http://127.0.0.1:5173/admin/brand), [automotive](http://127.0.0.1:5173/automotive), [Lab](http://127.0.0.1:5173/lab), [simulator](http://127.0.0.1:5173/brand-simulator), [visual brief](http://127.0.0.1:5173/creative-brief) and [contact card](http://127.0.0.1:5173/connect). The QR code points to the intended public domain, not the local server.


1. Use Node.js 24 LTS with npm. Double-click **Start-Zerolagg.bat** in this folder. Keep its console open. The launcher checks for dependencies, runs npm ci if they are missing, builds the React site, starts Express on loopback and opens your browser. The first install needs internet.
2. The default address is [http://127.0.0.1:5173](http://127.0.0.1:5173). Use the address printed in the console if the port was occupied. Running the file again opens the existing server. Ctrl+C stops a server you launched.
3. Double-click **Preview-Zerolagg.bat** for the type-checked production build. It starts looking at port 4173. Both modes remember the last selected port. They can run together and **share the same database**. Preview changes are real changes.
4. To create shortcuts, right-click either batch file, choose **Show more options → Send to → Desktop (create shortcut)**. Rename the shortcuts as you like. Leave the original files in this folder.
5. If a console reports a missing package after an interrupted installation, stop the servers, run `npm.cmd ci` here and reopen the launcher. If a browser is blocked, paste the printed URL into your browser.

The dev launcher watches top-level TS, TSX, CSS and HTML changes and rebuilds with Vite. Refresh the page after the console confirms a rebuild. Restart for server code, environment changes or new files in public. Restart preview to rebuild after code changes. Dashboard edits take effect on the next page load in both modes.

## Private owner dashboard

1. Double-click **Set-Owner-Zerolagg.bat**. Choose a unique password of 14–256 characters. The masked prompt saves a salted scrypt hash in `%LOCALAPPDATA%\ZerolaggMedia\owner.hash`. Only run this on a trusted Windows account. Anyone controlling this account can reset the password. Rerun it to reset local access and invalidate existing sessions. A configured OWNER_PASSWORD_HASH overrides the file.
2. Open **/admin** at the address the launcher printed. Sign in, make changes, click **Save website**, then refresh the public page. Close other editor tabs before editing. An outdated version is rejected to avoid overwriting a newer edit.
3. **Overview** shows actual counts. **Leads** shows submitted briefs and follow-up notes. **Clients**, **Projects** and **Content Calendar** support private entries with title, status, date and notes. Use Save entry for those records. Calendar dates are sorted chronologically. Nothing is automatically posted, invoiced or emailed.
4. **Portfolio** supports draft concepts, slugs, filters, palettes, copy, imagery and publication. Use unique lowercase slugs. Drafts can be incomplete. Complete all text, images, colours and categories before publishing. Keep obsidian and apex slugs for the existing automotive links. A project hidden here may still have separate imagery featured in the home showcase or Lab.
5. **Media Library** uploads public images up to 4 MB and 30 megapixels. Images are re-encoded as WebP. Choose the new file in the image selectors and save. Files are publicly retrievable via their URL even if only used in drafts. Never upload personal documents or private client work.
6. **Pricing** controls the starting price in CAD and scope. **Website Content** edits the homepage, about text, showcase images and service descriptions. **Settings** controls the business email, Instagram URL, favicon, social preview image and maintenance mode. Maintenance returns HTTP 503 on public pages and blocks new briefs. The dashboard and static assets remain available.
7. Sign out after editing. Sessions expire after eight hours. Login attempts are limited. The dashboard shell is public with no private data. Server authorization protects dashboard APIs. The local launcher binds only to 127.0.0.1.

## Storage and backup

Local mode keeps the existing leads.sqlite file and creates missing tables automatically. The project is in OneDrive, so this file may sync. For sensitive data use a private directory outside OneDrive. Stop both servers first, back up the database, copy it to that directory and set DB_PATH in .env.local to its absolute path. Use forward slashes on Windows. An empty path uses the original file. Keep only authorized backups. Verify the records after any transfer. Never commit a database, token, session or password hash.

The launchers read .env.local. Use .env.example as a reference. Shell variables take precedence. Only public build settings may use a VITE_ prefix. A new database starts with the existing portfolio concepts and no invented leads or client records. The first website save persists the editable defaults as a snapshot.

## Development and verification

React, TypeScript, Vite, Tailwind, Framer Motion, Express and libSQL. Run from this directory with Node 24 and npm.

    npm.cmd ci
    npm.cmd run dev
    npm.cmd run preview

For a manual production run use `npm.cmd run build` and then `npm.cmd start` (default port 3000). Set environment variables in the shell for manual starts. The build creates dist for browser assets and .runtime for the server renderer. Both are required. HTML, social metadata and sitemap.xml are rendered from the saved published data on request.

    npm.cmd run build
    npx.cmd playwright install chromium
    npm.cmd test

The tests launch isolated servers on ports 4179 and 4189. Keep both free. They use temporary in-memory databases and a random test password. Run these tests in a local shell without production credentials. Browser testing covers seven viewport sizes, project galleries, navigation, the seven-step brief, login, changes to owner data, image upload, draft filtering, maintenance and logout. The portal tests exercise the unmounted service with isolated adapters.

## Future content

The public Lab uses independent studies. The five future industry templates in industries.ts are unpublished. Each needs a unique slug, complete copy and visuals, services, FAQs and a ready campaign before publication. The hero uses matching landscape WebP files with a -small variant for stock slides. Existing project video and caption fields support local MP4 and VTT files in public. The Media Library accepts still images and short MP4s. Use Art direction for the hero and Portfolio for project footage.

## Publishing and operations

Read [Deployment guide](DEPLOYMENT_GUIDE.md), [Launch checklist](LAUNCH_CHECKLIST.md), [Missing assets](MISSING_ASSETS.md), [Brand guidelines](BRAND_GUIDELINES.md) and [Admin guide](ADMIN_GUIDE.md). These documents stay outside the public assets folder.

## Disabled client portal

Both /portal and /api/portal return 404. portal/foundation.mjs contains the server-side contract for authenticated membership, project status, invoices, versioned approvals, revisions, private uploads and released downloads. It is intentionally unmounted. It does not share owner cookies or public image storage. No client sign-in or invoice delivery is active. See LAUNCH_CHECKLIST.md before adding any routes.

## Asset review

Read [the commercial audit](COMMERCIAL_ASSET_AUDIT.md) and [asset register](ASSET_LICENSES.md) before release. Run `npm run audit:assets` after changing files. Production builds also check emitted assets. Document changes before approving fingerprints. The Media Library requires a source and licence evidence reference for each upload. Keep contracts and the asset-review archive private.
