// ─────────────────────────────────────────────────────────────────────────────
// FILE: content-script.js
// ─────────────────────────────────────────────────────────────────────────────
// A conservative fetch shim: for GET requests, check extension cache first.
// If hit, return a synthetic Response from decrypted bytes; otherwise fall back.
(function() {
  const origFetch = window.fetch.bind(window);

  async function cacheLookup(url) {
    return browser.runtime.sendMessage({ type: 'cache-lookup', url });
  }
  async function cacheRead(url) {
    return browser.runtime.sendMessage({ type: 'cache-read', url });
  }

  function toAbsoluteUrl(input) {
    try { return new URL(input, location.href).href; } catch (_) { return String(input); }
  }

  window.fetch = async function(input, init = {}) {
    try {
      const method = (init.method || 'GET').toUpperCase();
      if (method !== 'GET') return origFetch(input, init);
      const url = toAbsoluteUrl(typeof input === 'string' ? input : input.url || String(input));

      const meta = await cacheLookup(url);
      if (meta && meta.hit) {
        const data = await cacheRead(url);
        if (data && data.ok) {
          const headers = new Headers();
          const h = meta.headers || {};
          for (const k of Object.keys(h)) headers.set(k, h[k]);
          return new Response(data.body, { status: meta.status || 200, headers });
        }
      }
    } catch (_) { /* swallow and fall back */ }

    return origFetch(input, init);
  };
})();