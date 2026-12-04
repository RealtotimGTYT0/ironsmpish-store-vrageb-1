# Deploy your TokenStore fork

The website can be deployed from a GitHub repository or fork. Keep `.env`, database credentials, and server secrets out of Git.

## Requirements

- Node.js 22 or newer
- PostgreSQL (Neon works)
- A hosting provider that supports Next.js

## Database

1. Create a PostgreSQL database and copy its connection URL.
2. Set `DATABASE_URL` in the deployment environment.
3. Apply the Prisma migrations before serving the website:

   ```bash
   npm install
   npm run db:migrate
   ```

For local development, create `.env` at the repository root:

```dotenv
DATABASE_URL="postgresql://..."
TOKENSTORE_SERVER_SECRET="at-least-32-random-characters"
SITE_URL="http://localhost:3000"
```

Use the same `TOKENSTORE_SERVER_SECRET` on the website and the Minecraft server. Do not commit real secrets.

## Deploy from GitHub

1. Push your fork to GitHub and import that repository into your Next.js hosting provider.
2. Use the repository root as the project root.
3. Set `DATABASE_URL`, `TOKENSTORE_SERVER_SECRET`, and `SITE_URL` in the hosting provider's environment settings.
   For this deployment, set `SITE_URL` to `https://ironsmp-web.vercel.app`.
4. Build with `npm run build` and deploy.
5. Verify the deployment at `/api/health`.

`SITE_URL` should be the full public site origin, with no trailing slash. Update it if you change domains.

## Connect a Minecraft server

In the plugin configuration, set the website origin and the matching server secret:

```yaml
api:
  url: "https://your-store.example"
  server-name: "main"
  secret: "<same TOKENSTORE_SERVER_SECRET>"
```

The URL is the website origin only; do not append `/api`.

## First administrator

Register and link your Minecraft account, then run:

```bash
npm run admin:promote -- YourMinecraftName
```

## Discord invite

An administrator can set the Discord invite from **Admin > Discord link**. The `/discord` route redirects to that invite and is used by the documentation's Discord buttons.

## Troubleshooting

| Symptom | Check |
|---|---|
| `/api/health` cannot connect to the database | Check `DATABASE_URL` and apply migrations. |
| `serverSecretSet` is false | Set `TOKENSTORE_SERVER_SECRET` to at least 32 characters. |
| Cross-site request is blocked | Make sure `SITE_URL` matches the website origin. |
| Plugin reports an invalid signature | Confirm the website secret and plugin secret/server name match. |
| Plugin requests return 404 | Check that `api.url` is the site origin and the deployment is live. |
