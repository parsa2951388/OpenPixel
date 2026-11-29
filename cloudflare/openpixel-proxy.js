const ORIGIN = "https://openpixel-game.onrender.com";

export default {
  async fetch(request) {
    const incoming = new URL(request.url);
    const target = new URL(incoming.pathname + incoming.search, ORIGIN);

    // Keep the original public origin visible to upstream diagnostics while
    // sending the actual Host header to the fixed Render origin.
    const firstHop = new Request(target, request);
    const headers = new Headers(firstHop.headers);
    headers.set("X-Forwarded-Host", incoming.host);
    headers.set("X-Forwarded-Proto", incoming.protocol.slice(0, -1));

    // Returning the origin Response directly preserves streaming bodies and
    // Cloudflare's proxied WebSocket handshake (101 + response.webSocket).
    const upstream = new Request(firstHop, { headers });
    return fetch(upstream);
  },
};
