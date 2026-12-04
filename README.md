# TokenStore

TokenStore is a Minecraft server economy and rewards platform with a Next.js website, a Paper plugin, and a signed server API.

Players can earn tokens, redeem vouchers, vote for rewards, claim shop purchases, participate in events, and track leaderboards across the website and in-game.

## Highlights

- **Web store** for token balances, ranks, vouchers, shop items, and events
- **Paper plugin** for in-game commands, placeholders, rewards, voting, and leaderboards
- **Signed API** for secure website-to-server communication
- **Admin tools** for balances, ranks, events, voting, and server moderation
- **Neon + Vercel** deployment for the database and website

## Documentation

The developer documentation is available at [`/dev/docs`](/dev/docs) when running the website.

| Guide | What it covers |
| --- | --- |
| [Plugin guide](/dev/docs/plugin) | Building, installing, configuring, and using the Paper plugin |
| [Deployment guide](/dev/docs/deploy) | Neon, Vercel, environment variables, and first-admin setup |
| [Server API](/dev/docs/api) | Signed plugin API routes, payloads, and response format |

The source documentation is also in [`docs/`](./docs).

## Project layout

- `docs/API.md` - signed server API reference
- `docs/DEPLOY.md` - production deployment guide
- `docs/PLUGIN.md` - plugin installation and configuration guide
- `app/dev/docs/` - developer documentation routes

## Local development

Requirements:

- Node.js 22 or newer
- A PostgreSQL-compatible database

```bash
npm install
npm run dev
```

Open [http://localhost:3000/dev/docs](http://localhost:3000/dev/docs).

Before using database-backed features, create a `.env` file and provide:

```dotenv
DATABASE_URL="postgresql://..."
TOKENSTORE_SERVER_SECRET="a-random-secret-at-least-32-characters"
SITE_URL="http://localhost:3000"
```

Keep `TOKENSTORE_SERVER_SECRET` identical in the website and Minecraft plugin configuration.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build |
| `npm run typecheck` | Check TypeScript types |
- # aditional notes 
- Please Credit me/[Realtotim]\+YT in ur website (optional) dm for plugin @yt_realtotim
