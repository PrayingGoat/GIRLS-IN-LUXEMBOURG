// Controlled slow mode — a resilience-testing harness for the LOCAL development server only.
//
// Why this is safe for real visitors:
//   The production site runs on Vercel (a static build in dist/ plus the serverless
//   functions in api/). It never runs server.cjs, so this file cannot slow anything down
//   for a real visitor. On top of that, server.cjs only consults this module when
//   NODE_ENV is not "production". Slow mode is therefore OFF unless a tester turns it on
//   on their own machine.
//
// How a tester turns it on:
//   Visit any page with ?slow=<milliseconds>, e.g. http://localhost:5173/?slow=300000 for
//   five minutes. The value is remembered in a cookie, so every following click and every
//   API call (sending a form, loading the admin) is delayed by the same amount — this is how
//   you reproduce "every button takes 5 minutes". Turn it off again with ?slow=0, which
//   clears the cookie and restores normal speed immediately.

const MAX_MS = 300000; // 5 minutes — the ceiling for the resilience scenario.
const COOKIE = 'slow';

function readCookie(header, name) {
  if (!header) return null;
  for (const part of String(header).split(';')) {
    const eq = part.indexOf('=');
    if (eq < 0) continue;
    if (part.slice(0, eq).trim() === name) return part.slice(eq + 1).trim();
  }
  return null;
}

function clamp(value) {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(n, MAX_MS);
}

// Decide how long to delay a request, and whether to set/clear the slow cookie.
// `url` is a WHATWG URL; `cookieHeader` is the raw Cookie header (may be undefined).
function slowFor(url, cookieHeader) {
  const query = url.searchParams.get(COOKIE);
  if (query !== null) {
    // The query parameter sets or clears the persistent slow state.
    const delay = clamp(query);
    if (delay > 0) {
      return { delay, setCookie: `${COOKIE}=${delay}; Path=/; Max-Age=3600; SameSite=Lax` };
    }
    return { delay: 0, setCookie: `${COOKIE}=; Path=/; Max-Age=0; SameSite=Lax` };
  }
  // No query parameter: keep whatever the cookie last asked for.
  return { delay: clamp(readCookie(cookieHeader, COOKIE)), setCookie: null };
}

module.exports = { slowFor, MAX_MS };
