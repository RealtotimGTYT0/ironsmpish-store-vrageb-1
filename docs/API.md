# Plugin API (`POST /api/server/<route>`)

JSON in, JSON out. Only the plugin calls this API. Every request is signed; browser cookies are not used.

## Signing

Required headers: `X-TS-Server`, `X-TS-Timestamp` (milliseconds since epoch), `X-TS-Nonce` (random, single use), and `X-TS-Signature`.

```text
signature = hex(HMAC-SHA256(secret,
  SERVER "\n" METHOD "\n" PATH "\n" TS_MS "\n" NONCE "\n" hex(SHA256(BODY))))
```

The request path must match exactly (for example, `/api/server/join`). Timestamps must be within 60 seconds and a nonce can only be accepted once. Requests are limited to 256 KB and 1,200 requests per minute per server.

## Responses

```json
{ "ok": true, "data": {}, "requestId": "..." }
{ "ok": false, "error": { "code": "...", "message": "...", "fields": {} } }
```

The plugin retries network errors, `401`, `429`, and `5xx` responses. Other `4xx` responses are not retried.

## Routes

| Route | Request fields | Purpose |
|---|---|---|
| `hello` | `pluginVersion`, `serverVersion`, `onlineMode` | Heartbeat and token-earning interval |
| `events` | `mcUuid` | Events and a player's event-token balance |
| `eventsync` | `mcUuids` (up to 500), `topSize` (0-25) | Events, top holders, and balances |
| `redeem` | `mcUuid`, `code` | Redeem a voucher once |
| `event` | `action`, `slug`, action-specific fields | Administer events |
| `join` | `mcUuid`, `username` | Register or refresh a player |
| `playtime` | block id, `mcUuid`, period, seconds | Award a playtime block idempotently |
| `balance` | `mcUuid` or `username` | Balance and playtime |
| `top` | `limit` (1-50) | Leaderboard |
| `history` | `mcUuid`, `limit` | Recent transactions |
| `confirm` | `mcUuid`, `username`, `onlineMode`, `code` | Confirm account linking |
| `shop` | `{}` | Shop catalog (does not include commands) |
| `purchase` | `mcUuid`, `productId`, `idempotencyKey` | Purchase a product; price is read from the database |
| `rewards/claim` | `onlineUuids`, `limit` | Lease rewards for online players |
| `rewards/ack` | `rewardId`, `outcome`, result fields | Report reward delivery |
| `vote` | `username`, `serviceName`, `idempotencyKey` | Process a vote once per site cooldown |
| `vote/info` | `{}` | Vote reward, cooldown, and vote links |
| `rank` | `action` and action-specific fields | Manage ranks and return grant/revoke commands |
| `lb` | `action`, `username`, `actorName` | Leaderboard moderation |
| `webadmin` | `action`, `username`, `actorName` | Manage website admins for linked players |
| `admin` | action, target, amount, idempotency key, actor | Audited in-game balance adjustment |
| `balances` | `limit` (1-10,000) | Bulk balances for offline-player placeholders |

Routes containing slashes use the catch-all handler at `src/app/api/server/[...route]/route.ts`.

## Bulk balances response

The `balances` route returns the richest accounts first:

```json
{
  "rows": [
    { "u": "<uuid>", "b": 42, "e": { "<event id>": 5 } }
  ]
}
```
