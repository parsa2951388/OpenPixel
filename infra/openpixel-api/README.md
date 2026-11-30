# OpenPixel API preview

This Worker is an OpenPixel-owned preview API. It does not proxy to OpenFront's API.

## Routes
- `GET /__health` — API and D1 readiness.
- `POST /cluster/checkin` — authenticated game-server registration.
- `GET /cluster.json?site=<hostname>` — active game-server registry.
- `POST /matchmaking/enqueue` — enqueue a guest player by random UUID.
- `GET /matchmaking/status?playerId=<uuid>&mode=1v1|2v2&site=<hostname>` — queue state or game assignment.
- `POST /matchmaking/leave` — remove a still-waiting player.
- `POST /matchmaking/checkin` — authenticated game-worker poll; pairs two players for 1v1 or four for 2v2.
- `GET /matchmaking/join` — compatibility WebSocket endpoint used by the current client.
- `GET /map_weights` — empty override map; the game keeps its built-in defaults.

Guest matchmaking is deliberately scoped to the OpenPixel preview. This is not a production account/authentication API; Google login, persistent accounts, purchases, rankings and clan wars are not implemented here.

## Bindings
The deployed Worker requires a D1 binding named `DB` and a secret named `API_KEY`.
