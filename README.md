# BEKIUZ Penguin Love Museum

A small 3D memory museum built with Three.js, Vite, Cloudflare Workers, D1 and R2.

## Features in this starter
- 3D museum scene with automatically walking penguins.
- Responsive photo gallery and image lightbox.
- Cloudflare Worker API for reading museum records and serving R2 photos.
- Telegram bot webhook with /start and /create commands.
- D1 schema and Wrangler configuration.

## Local development
```bash
npm install
npm run dev
```

## Current status
This is an early scaffold. Telegram photo upload to R2, owner-side photo management, and real photo textures in the 3D frames are the next implementation tasks.

## Cloudflare setup
1. Create a D1 database and an R2 bucket.
2. Apply `worker/schema.sql` to D1.
3. Replace the placeholder D1 ID, bot username and site URL in `worker/wrangler.toml`.
4. Set `BOT_TOKEN` and `WEBHOOK_SECRET` as Worker secrets.
5. Deploy only after reviewing the configuration and approving production setup.

No production deployment, database migration, secret change, or webhook registration has been performed.
