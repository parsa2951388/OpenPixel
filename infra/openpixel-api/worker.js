const ALLOWED_ORIGINS = new Set([
  "https://openpixel-game.onrender.com",
  "https://openpixel-game-multiplayer-test.onrender.com",
  "http://localhost:9000",
  "http://localhost:5173",
]);

let schemaReady;

async function ensureSchema(env) {
  if (!schemaReady) {
    schemaReady = env.DB.exec(`
      CREATE TABLE IF NOT EXISTS servers (
        site TEXT NOT NULL,
        letter TEXT NOT NULL,
        host TEXT NOT NULL,
        version TEXT NOT NULL,
        num_workers INTEGER NOT NULL,
        live_games INTEGER NOT NULL DEFAULT 0,
        state TEXT NOT NULL DEFAULT 'open',
        last_seen_at INTEGER NOT NULL,
        PRIMARY KEY (site, letter)
      );
      CREATE INDEX IF NOT EXISTS servers_last_seen ON servers(last_seen_at);
      CREATE TABLE IF NOT EXISTS matchmaking_queue (
        player_id TEXT PRIMARY KEY,
        mode TEXT NOT NULL,
        site TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'queued',
        game_id TEXT,
        team_index INTEGER,
        created_at INTEGER NOT NULL,
        expires_at INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS matchmaking_waiting
        ON matchmaking_queue(site, mode, status, created_at);
      CREATE INDEX IF NOT EXISTS matchmaking_game
        ON matchmaking_queue(game_id, status);
    `).catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  await schemaReady;
}

function isUuid(value) {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function isSite(value) {
  return typeof value === "string" &&
    value.length <= 253 &&
    /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(value) &&
    !value.includes("..");
}

function safeOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return null;
  return ALLOWED_ORIGINS.has(origin) ? origin : false;
}

function responseHeaders(origin) {
  const headers = new Headers({
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  if (origin && origin !== false) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
    headers.set("Access-Control-Max-Age", "600");
    headers.set("Vary", "Origin");
  }
  return headers;
}

function json(request, body, status = 200) {
  const headers = responseHeaders(safeOrigin(request));
  headers.set("Content-Type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(body), { status, headers });
}

function requireApiKey(request, env) {
  const expected = env.API_KEY;
  const actual = request.headers.get("x-api-key") || "";
  return Boolean(expected && actual && actual === expected);
}

async function parseJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

async function enqueuePlayer(request, env) {
  const body = await parseJson(request);
  const playerId = body?.playerId;
  const mode = body?.mode;
  const site = body?.site || "default";
  if (!isUuid(playerId)) return json(request, { error: "invalid_player_id" }, 400);
  if (!["1v1", "2v2"].includes(mode)) {
    return json(request, { error: "unsupported_matchmaking_mode" }, 400);
  }
  if (site !== "default" && !isSite(site)) {
    return json(request, { error: "invalid_site" }, 400);
  }

  const now = Date.now();
  const existing = await env.DB.prepare(
    "SELECT status, game_id, expires_at FROM matchmaking_queue WHERE player_id = ?",
  ).bind(playerId).first();

  if (existing?.status === "matched" && Number(existing.expires_at) > now) {
    return json(request, { type: "match-assignment", gameId: existing.game_id });
  }

  await env.DB.prepare(
    "INSERT INTO matchmaking_queue (player_id, mode, site, status, game_id, team_index, created_at, expires_at) " +
    "VALUES (?, ?, ?, 'queued', NULL, NULL, ?, ?) " +
    "ON CONFLICT(player_id) DO UPDATE SET mode=excluded.mode, site=excluded.site, status='queued', " +
    "game_id=NULL, team_index=NULL, created_at=excluded.created_at, expires_at=excluded.expires_at",
  ).bind(playerId, mode, site, now, now + 120_000).run();

  const count = await env.DB.prepare(
    "SELECT COUNT(*) AS count FROM matchmaking_queue " +
    "WHERE site = ? AND mode = ? AND status = 'queued' AND expires_at > ?",
  ).bind(site, mode, now).first();

  return json(request, { type: "queue-size", count: Number(count?.count || 1) });
}

async function matchmakingStatus(request, env, url) {
  const playerId = url.searchParams.get("playerId") || "";
  const mode = url.searchParams.get("mode") || "";
  const site = url.searchParams.get("site") || "default";
  if (!isUuid(playerId)) return json(request, { error: "invalid_player_id" }, 400);
  if (!["1v1", "2v2"].includes(mode)) {
    return json(request, { error: "unsupported_matchmaking_mode" }, 400);
  }

  const now = Date.now();
  const row = await env.DB.prepare(
    "SELECT status, game_id, expires_at FROM matchmaking_queue " +
    "WHERE player_id = ? AND mode = ? AND site = ?",
  ).bind(playerId, mode, site).first();

  if (row?.status === "matched" && Number(row.expires_at) > now && row.game_id) {
    return json(request, { type: "match-assignment", gameId: row.game_id });
  }

  const count = await env.DB.prepare(
    "SELECT COUNT(*) AS count FROM matchmaking_queue " +
    "WHERE site = ? AND mode = ? AND status = 'queued' AND expires_at > ?",
  ).bind(site, mode, now).first();

  return json(request, { type: "queue-size", count: Number(count?.count || 0) });
}

async function leaveQueue(request, env) {
  const body = await parseJson(request);
  const playerId = body?.playerId;
  if (!isUuid(playerId)) return json(request, { error: "invalid_player_id" }, 400);
  await env.DB.prepare(
    "UPDATE matchmaking_queue SET status = 'left', expires_at = ? " +
    "WHERE player_id = ? AND status = 'queued'",
  ).bind(Date.now(), playerId).run();
  return json(request, { success: true });
}

async function registerServer(request, env) {
  if (!requireApiKey(request, env)) {
    return json(request, { error: "unauthorized" }, 401);
  }
  const body = await parseJson(request);
  const site = body?.site;
  const letter = body?.letter;
  const host = body?.host;
  const version = body?.version;
  const numWorkers = Number(body?.numWorkers);
  const liveGames = Number(body?.liveGames || 0);
  if (
    !isSite(site) ||
    !/^[a-z]$/.test(String(letter || "")) ||
    typeof host !== "string" || host.length < 1 || host.length > 253 ||
    !/^[0-9a-f]{7,40}$/i.test(String(version || "")) ||
    !Number.isInteger(numWorkers) || numWorkers < 1 || numWorkers > 64 ||
    !Number.isInteger(liveGames) || liveGames < 0
  ) {
    return json(request, { error: "invalid_server_registration" }, 400);
  }

  const now = Date.now();
  await env.DB.prepare(
    "INSERT INTO servers (site, letter, host, version, num_workers, live_games, state, last_seen_at) " +
    "VALUES (?, ?, ?, ?, ?, ?, 'open', ?) " +
    "ON CONFLICT(site, letter) DO UPDATE SET host=excluded.host, version=excluded.version, " +
    "num_workers=excluded.num_workers, live_games=excluded.live_games, state='open', " +
    "last_seen_at=excluded.last_seen_at",
  ).bind(site, letter, host, version, numWorkers, liveGames, now).run();

  await env.DB.prepare("DELETE FROM servers WHERE last_seen_at < ?")
    .bind(now - 120_000).run();
  return json(request, { state: "open" });
}

async function serverList(request, env, url) {
  const site = url.searchParams.get("site") || "";
  if (!isSite(site)) return json(request, { error: "invalid_site" }, 400);
  const now = Date.now();
  const result = await env.DB.prepare(
    "SELECT letter, host, version, num_workers, state FROM servers " +
    "WHERE site = ? AND last_seen_at >= ? ORDER BY letter",
  ).bind(site, now - 45_000).all();

  const servers = {};
  let latest;
  for (const row of result.results || []) {
    servers[row.letter] = {
      host: row.host,
      numWorkers: Number(row.num_workers),
      version: row.version,
      state: row.state,
    };
    if (row.state === "open") latest = row.version;
  }
  return json(request, { ...(latest ? { latest } : {}), servers });
}

async function assignMatch(request, env) {
  if (!requireApiKey(request, env)) {
    return json(request, { error: "unauthorized" }, 401);
  }
  const body = await parseJson(request);
  const mode = body?.mode;
  const gameId = body?.gameId;
  const site = body?.site || "default";
  if (!["1v1", "2v2"].includes(mode) || typeof gameId !== "string" || gameId.length < 3) {
    return json(request, { error: "invalid_matchmaking_checkin" }, 400);
  }
  if (site !== "default" && !isSite(site)) {
    return json(request, { error: "invalid_site" }, 400);
  }

  const now = Date.now();
  const required = mode === "1v1" ? 2 : 4;
  const queued = await env.DB.prepare(
    "SELECT player_id FROM matchmaking_queue WHERE site = ? AND mode = ? " +
    "AND status = 'queued' AND expires_at > ? ORDER BY created_at ASC LIMIT ?",
  ).bind(site, mode, now, required).all();

  const players = (queued.results || []).map((row) => row.player_id);
  if (players.length < required) return json(request, { assignment: null });

  const placeholders = players.map(() => "?").join(", ");
  const updateSql =
    "UPDATE matchmaking_queue SET status = 'matched', game_id = ?, expires_at = ? " +
    "WHERE status = 'queued' AND player_id IN (" + placeholders + ")";
  const updated = await env.DB.prepare(updateSql)
    .bind(gameId, now + 600_000, ...players).run();

  if (Number(updated.meta?.changes || 0) !== required) {
    return json(request, { assignment: null });
  }

  const teams = mode === "1v1"
    ? [[players[0]], [players[1]]]
    : [[players[0], players[1]], [players[2], players[3]]];

  return json(request, { assignment: { players, teams } });
}

async function health(request, env) {
  const check = await env.DB.prepare("SELECT 1 AS ok").first();
  return json(request, {
    service: "openpixel-api",
    status: check?.ok === 1 ? "ok" : "degraded",
    database: check?.ok === 1 ? "ok" : "unavailable",
  });
}

function websocket(request) {
  if (safeOrigin(request) === false) {
    return new Response("origin_not_allowed", { status: 403 });
  }
  if ((request.headers.get("Upgrade") || "").toLowerCase() !== "websocket") {
    return new Response("websocket_upgrade_required", { status: 426 });
  }
  const pair = new WebSocketPair();
  const client = pair[0];
  const server = pair[1];
  server.accept();
  server.addEventListener("message", () => {
    // Queue membership is written through /matchmaking/enqueue. This socket
    // remains as a reconnect signal; clients poll /matchmaking/status.
  });
  return new Response(null, { status: 101, webSocket: client });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const origin = safeOrigin(request);
    if (origin === false) return new Response("origin_not_allowed", { status: 403 });
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: responseHeaders(origin) });
    }

    try {
      await ensureSchema(env);
      if (path === "/__health" && request.method === "GET") return await health(request, env);
      if (path === "/cluster/checkin" && request.method === "POST") return await registerServer(request, env);
      if (path === "/cluster.json" && request.method === "GET") return await serverList(request, env, url);
      if (path === "/map_weights" && request.method === "GET") {
        if (!requireApiKey(request, env)) return json(request, { error: "unauthorized" }, 401);
        return json(request, { maps: {} });
      }
      if (path === "/matchmaking/join" && request.method === "GET") return websocket(request);
      if (path === "/matchmaking/enqueue" && request.method === "POST") return await enqueuePlayer(request, env);
      if (path === "/matchmaking/status" && request.method === "GET") return await matchmakingStatus(request, env, url);
      if (path === "/matchmaking/leave" && request.method === "POST") return await leaveQueue(request, env);
      if (path === "/matchmaking/checkin" && request.method === "POST") return await assignMatch(request, env);
      if (path === "/auth/refresh" && request.method === "POST") return json(request, { error: "no_guest_session" }, 401);
      if (path === "/auth/logout" && request.method === "POST") return json(request, { success: true });
      if (path === "/users/@me" && request.method === "GET") return json(request, { error: "guest_account" }, 401);
      return json(request, { error: "not_found" }, 404);
    } catch (error) {
      console.error("OpenPixel API error", error);
      return json(request, { error: "internal_error" }, 500);
    }
  },
};
