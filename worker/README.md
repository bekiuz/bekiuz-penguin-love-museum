# Penguin Love Museum API

Cloudflare Worker API for public museum sharing.

## Required binding

- D1 binding name: `DB`
- Database name: `bekiuz-penguin-love-museum`

## Setup

1. Create a new D1 database named `bekiuz-penguin-love-museum`.
2. Apply `migrations/0001_init.sql` to that database.
3. Deploy `worker/index.js` as Worker `penguin-love-museum-api`.
4. Bind the D1 database to the Worker as `DB`.
5. Check `GET /api/health`.

The frontend expects:

`https://penguin-love-museum-api.bekiuz67.workers.dev`

The Worker only accepts browser requests from the GitHub Pages origin. Public museum reads are read-only. Uploaded photos are resized and stored as JPEG data URLs in D1; each photo is limited to 900 KB and the whole museum to 5 MB.

No database has been created and no migration or deployment has been run as part of preparing these source files.
