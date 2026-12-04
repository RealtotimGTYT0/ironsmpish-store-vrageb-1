# TokenStore

TokenStore is a Minecraft server economy and rewards website with a Paper plugin integration and a signed server API. Players can earn tokens, redeem vouchers, vote for rewards, shop, join events, and view leaderboards.

## Features

- Token balances, shop, ranks, vouchers, and events
- Paper plugin integration for in-game rewards and commands
- Signed API requests between the website and server plugin
- Voting rewards, leaderboard moderation, and admin tools
- Built-in, custom, and personal themes

## Developer documentation

The `/dev/docs` pages are intentionally not linked in the normal site navigation. Open `/dev/docs` directly on your deployed site to browse:

- [Server API reference](./docs/API.md) (`/dev/docs/api`)
- [Deployment guide](./docs/DEPLOY.md) (`/dev/docs/deploy`)
- [Minecraft plugin guide](./docs/PLUGIN.md) (`/dev/docs/plugin`)

The pages inherit the website's existing theme system, including built-in and custom themes.

## Quick start

Requirements: Node.js 22+ and PostgreSQL.

```bash
npm install
```

Create `.env` in the repository root:

```dotenv
DATABASE_URL="postgresql://..."
TOKENSTORE_SERVER_SECRET="at-least-32-random-characters"
SITE_URL="http://localhost:3000"
```

Run database migrations and start the development server:

```bash
npm run db:migrate
npm run dev
```

Open `http://localhost:3000`. To configure the Discord invite used by the docs buttons, sign in as an administrator and set it under **Admin > Discord link**.

## Working from a fork

Fork this repository on GitHub, make changes in your fork, and configure your own environment variables and database before deploying. Never commit `.env` or production credentials. But Delete the alr existing one if u see it.

## Plugin jar

The plugin jar is provided through Realtotim's Discord server, not from this website repository. Join using the button in `/dev/docs`, then DM **@yt_realtotim** to request it.

## Credit

Created by **Realtotim (Realtotim +YT)**. If you use or fork this project, please credit Realtotim on your website.

## Useful commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Generate Prisma client, run build checks/migrations, and build the site |
| `npm run start` | Start the production server |
| `npm run typecheck` | Type-check the project |
| `npm test` | Run the test suite |
