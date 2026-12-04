# Minecraft plugin: installation and setup

## Get the plugin jar

The plugin jar is distributed through Realtotim's Discord server. Join using the **Join Discord** button on the [developer docs](/dev/docs), then DM **@yt_realtotim** to request the jar.

This website repository/fork does not include the plugin jar.

## Install on Paper

1. Upload the jar to your server's `plugins/` directory.
2. Start the server once to create `plugins/TokenStore/config.yml`, then stop it.
3. Configure the website URL, server name, and shared secret:

   ```yaml
   api:
     url: "https://your-store.example"
     server-name: "main"
     secret: "<same TOKENSTORE_SERVER_SECRET>"
   ```

4. Start the server and check the console for the plugin's startup status.
5. Confirm the website's **Admin > Connected servers** section shows your server after its first contact.

The server needs outbound HTTPS access to the website. `api.url` must be the website origin only, without `/api` or a trailing path. Keep the secret private and never post it in Discord or commit it to GitHub.

## Account linking

Register on the website, then follow the in-game linking prompt. On an online-mode server, players use `/rconfirmt <code>` to confirm the link.

## Player commands and features

The plugin provides token balances, leaderboards, transaction history, voucher redemption, voting, events, and shop commands. PlaceholderAPI placeholders are available when PlaceholderAPI is installed. Exact commands and permissions may vary by plugin release; check the configuration and release notes supplied with the jar.

## Credits and support

TokenStore was created by **Realtotim (Realtotim +YT)**. For the plugin jar or setup help, join the Discord server and DM **@yt_realtotim**.
