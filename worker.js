import countdown from "./countdown.html";

// 23 December 2026, midnight in India = 22 December 2026, 18:30 UTC.
const LAUNCH_TIME = Date.parse("2026-12-23T00:00:00+05:30");
const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const now = Date.now();
    if (now < LAUNCH_TIME) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response(null, { status: 405, headers: { ...NO_STORE, Allow: "GET, HEAD" } });
      }

      // The original HTML, scripts, fonts and images cannot be requested
      // through this Worker until its server-side clock reaches launch time.
      if (!["/", "/index", "/index.html", "/countdown", "/countdown.html"].includes(url.pathname)) {
        return new Response(request.method === "HEAD" ? null : "Coming soon.", {
          status: 404,
          headers: { ...NO_STORE, "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" }
        });
      }

      const html = countdown
        .replace('/*LAUNCH_TIME*/ Date.parse("2026-12-23T00:00:00+05:30")', String(LAUNCH_TIME))
        .replace("/*SERVER_TIME*/ null", String(now));

      return new Response(request.method === "HEAD" ? null : html, {
        headers: {
          ...NO_STORE,
          "Content-Type": "text/html; charset=utf-8",
          "X-Robots-Tag": "noindex",
          "X-Content-Type-Options": "nosniff"
        }
      });
    }

    // Once launched, obsolete countdown URLs redirect to the original site.
    if (url.pathname === "/countdown" || url.pathname === "/countdown.html") {
      return new Response(null, { status: 302, headers: { ...NO_STORE, Location: "/" } });
    }

    return env.ASSETS.fetch(request);
  }
};
