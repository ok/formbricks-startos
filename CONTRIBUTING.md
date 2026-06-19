# Contributing

This repo packages [Formbricks](https://www.formbricks.com/) for StartOS, built
from the upstream [`ghcr.io/formbricks/formbricks`](https://github.com/formbricks/formbricks)
image with bundled PostgreSQL (pgvector) and Redis.

## Documentation — keep it in sync

- **`README.md`** — what this package is and how it's built (images, volumes,
  interfaces, env vars). For developers and AI assistants.
- **`instructions.md`** — the user-facing instructions packed into the `.s9pk`
  and shown on the **Instructions** tab in StartOS, for the person running the
  service.
- **`CONTRIBUTING.md`** — this file.
- **`CLAUDE.md`** — operating rules for AI developers working in this repo.

**Any code change that warrants it must update `README.md` and `instructions.md`
in the same change** — a new or renamed action, an added or removed volume / port
/ interface / dependency, a changed default, a new limitation, any altered
user-visible behavior. A package that ships with stale docs is not done.

## Building

See the [StartOS Packaging Guide](https://docs.start9.com/packaging/) for
environment setup, then:

```bash
npm ci    # install dependencies
make      # build the universal .s9pk (x86_64 + aarch64)
```

A first build pulls the three images for both architectures, so it can take a
while; subsequent builds reuse the local Docker cache. Building also requires a
git commit to exist (the packer embeds the commit hash).

## Updating the upstream version

Formbricks runs the `ghcr.io/formbricks/formbricks` image. To track a new
upstream release:

1. Bump the `formbricks` `dockerTag` in `startos/manifest/index.ts` to the new
   version, and verify the `postgres`/`redis` tags are still appropriate.
2. Add a new file under `startos/versions/` for the new upstream version (reset
   the downstream revision to 0) and point `startos/versions/index.ts` at it —
   see [Versions](https://docs.start9.com/packaging/versions.html).
3. Re-check the env contract against upstream's `.env.example` and
   `apps/web/lib/env.ts` (especially any newly-required variables).
4. Rebuild (`make`), sideload the `.s9pk`, and confirm it starts and migrates.
5. Review `README.md` and `instructions.md` for anything the bump changed.

## Notes on this package's design

- **Cube and Hub are intentionally omitted.** Formbricks v5 expects a Cube
  analytics service and a Hub service; both `CUBEJS_API_URL`/`HUB_API_URL` (and
  their secret/key) are required by the env schema and the server refuses to
  boot without them. They are stubbed to well-formed but unused local URLs plus
  a reused generated secret (validated for format, contacted lazily). Core
  survey features work without them.
- **Redis is bundled** because `apps/web/lib/env.ts` requires `REDIS_URL` in
  production (the `.env.example` "optional" note is stale).
- **PostgreSQL must be pgvector-enabled** — Formbricks' migrations create the
  `vector` extension, which needs superuser (`POSTGRES_USER` is the init
  superuser).

## How to contribute

1. Fork the repository and create a branch from `master`.
2. Make your changes — including the doc updates above.
3. Open a pull request to `master`.
