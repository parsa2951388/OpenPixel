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

CREATE INDEX IF NOT EXISTS servers_last_seen
  ON servers(last_seen_at);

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
