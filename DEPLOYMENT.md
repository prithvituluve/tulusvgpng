# Tulu PNG automatic launch — Cloudflare Workers

Launch: **23 December 2026, 12:00 AM India Standard Time** (22 December 2026, 18:30 UTC).

The source remains at the repository root. The existing index.html, scripts and fonts
are the original generator, with the updated contact footer. The new Worker uses
server time to block direct requests for original content before launch, then hands
all normal requests to the bundled static site. The countdown has no-store caching
and reloads an open page at zero. No cron trigger or launch-day commit is necessary.

## Deploy to your existing private GitHub repository

1. Back up the existing repository and keep it private. Extract this ZIP.
2. Upload the **contents** of this ZIP to the root of your production branch (usually main),
   preserving fonts/ and vendor/. Replace the existing changed files with these versions.
   Include the hidden .assetsignore file. Do not upload the ZIP itself.
3. If your repository already contains a different Wrangler config, merge any necessary
   settings into wrangler.jsonc and avoid competing config files. This package assumes
   the connected Worker is named tulupnggenerator and its project root is the repository root.
4. In Cloudflare Dashboard > Workers & Pages > tulupnggenerator > Settings > Builds:
   - Confirm the existing private GitHub connection and production branch.
   - Root directory: repository root.
   - Build command: blank (not needed).
   - Deploy command: npx wrangler deploy
     (replace any previous asset-only deploy command such as npx wrangler deploy --assets .).
   - Keep existing domain bindings and routes; confirm tulupng.in remains assigned.
5. Commit the files together and wait for a successful production deployment. If GitHub
   cannot upload a hidden file, use Git locally or create .assetsignore in the GitHub editor.
6. Before launch, open https://tulupng.in/ in a private browser window: it should display the
   timer. Verify https://tulupng.in/index.html also displays the timer; paths such as
   /app.js and /fonts/Mandara.ttf must return 404 before the launch.
7. If you previously enabled a Cache Everything rule, bypass cache for pre-launch traffic
   and purge any stale cached HTML/assets in Cloudflare. Disable or protect old publicly
   accessible preview/deployment URLs or other existing hosting locations if secrecy matters.
   Previously downloaded content cannot be revoked.
8. On the launch date, the original website will be served automatically. An open countdown
   tab will refresh when its timer expires (a suspended tab updates when visible/active).

## Local testing
- Use `npx wrangler dev` from the extracted project root to run the actual Worker.
- Open countdown.html directly to preview its visual appearance without the Worker.
- To test the generator separately without changing its source, use a local static server.
- Do not change the production launch timestamp just to test it.

Deployment assumes Cloudflare Workers with Static Assets and Workers Builds, not GitHub
Pages or a purely static host. Server-side protection only works through this Worker.
Cloudflare Workers usage limits apply. No live deployment was performed in preparing the ZIP.

Official reference:
https://developers.cloudflare.com/workers/static-assets/binding/
https://developers.cloudflare.com/workers/ci-cd/builds/configuration/
