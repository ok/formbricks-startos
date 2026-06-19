import { setupManifest } from '@start9labs/start-sdk'
import { long, short, alertInstall } from './i18n'

export const manifest = setupManifest({
  id: 'formbricks',
  title: 'Formbricks',
  license: 'AGPL-3.0-only',
  packageRepo: 'https://github.com/Start9Labs/formbricks-startos',
  upstreamRepo: 'https://github.com/formbricks/formbricks',
  marketingUrl: 'https://www.formbricks.com/',
  donationUrl: null,
  description: { short, long },
  volumes: ['main'],
  // Formbricks ships multi-arch (amd64 + arm64) images on GHCR. It has no
  // embedded datastore: it needs a pgvector-enabled PostgreSQL and a Redis for
  // caching/rate-limiting/audit logging, both run as bundled subcontainers.
  // Cube (the v5 analytics layer) is intentionally not bundled — see main.ts.
  images: {
    formbricks: {
      source: { dockerTag: 'ghcr.io/formbricks/formbricks:5.1.2' },
      arch: ['x86_64', 'aarch64'],
    },
    postgres: {
      source: { dockerTag: 'pgvector/pgvector:pg18' },
      arch: ['x86_64', 'aarch64'],
    },
    redis: {
      source: { dockerTag: 'redis:7-alpine' },
      arch: ['x86_64', 'aarch64'],
    },
  },
  alerts: {
    install: alertInstall,
    update: null,
    uninstall: null,
    restore: null,
    start: null,
    stop: null,
  },
  dependencies: {},
})
