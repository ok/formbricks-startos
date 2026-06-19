import { T } from '@start9labs/start-sdk'
import { i18n } from './i18n'
import { sdk } from './sdk'
import { storeJson } from './fileModels/store.json'
import {
  postgresDb,
  postgresPort,
  postgresUser,
  redisPort,
  uiPort,
} from './utils'

const pgDataMountpoint = '/var/lib/postgresql/data'
// Formbricks writes locally-uploaded files (survey images, response uploads)
// under a `uploads` dir relative to its working directory (/home/nextjs). We
// mount a volume there so uploads survive restarts. The image runs as the
// non-root 'nextjs' user (uid 1001), so a oneshot chowns the mount first.
const uploadsMountpoint = '/home/nextjs/uploads'
const nextjsUid = '1001'

// Map resolved SMTP credentials to Formbricks' SMTP_* env. With no SMTP
// configured, email-based features (verification, invites) are simply disabled.
function smtpEnv(smtp: T.SmtpValue | null): Record<string, string> {
  if (!smtp) return {}
  return {
    MAIL_FROM: smtp.from,
    MAIL_FROM_NAME: 'Formbricks',
    SMTP_HOST: smtp.host,
    SMTP_PORT: `${smtp.port}`,
    SMTP_USER: smtp.username,
    SMTP_PASSWORD: smtp.password ?? '',
    // Implicit TLS (smtps, usually port 465). STARTTLS uses the plain branch.
    SMTP_SECURE_ENABLED: smtp.security === 'tls' ? '1' : '0',
    SMTP_AUTHENTICATED: smtp.username ? '1' : '0',
  }
}

export const main = sdk.setupMain(async ({ effects }) => {
  const store = await storeJson.read((s) => s).const(effects)
  const dbPassword = store?.dbPassword ?? ''
  const nextauthSecret = store?.nextauthSecret ?? ''
  const encryptionKey = store?.encryptionKey ?? ''
  const cronSecret = store?.cronSecret ?? ''
  const cubejsSecret = store?.cubejsSecret ?? ''

  // The first address StartOS assigned to the 'ui' interface. Formbricks bakes
  // this into absolute links (survey share URLs, email links). StartOS serves
  // many origins at once; AUTH_TRUST_HOST lets Auth.js derive callback URLs from
  // the request instead, so sign-in still works on every origin.
  const addresses =
    (await sdk.serviceInterface
      .getOwn(effects, 'ui', (i) => i?.addressInfo?.format('urlstring') ?? [])
      .const()) ?? []
  const webappUrl = addresses[0] ?? `http://127.0.0.1:${uiPort}`

  // Resolve SMTP from the store selection (disabled / system / custom).
  const smtpSel = store?.smtp
  let smtp: T.SmtpValue | null = null
  if (smtpSel?.selection === 'system') {
    smtp = await sdk.getSystemSmtp(effects).const()
    if (smtp && smtpSel.value.customFrom) {
      smtp = { ...smtp, from: smtpSel.value.customFrom }
    }
  } else if (smtpSel?.selection === 'custom') {
    const p = smtpSel.value.provider.value
    smtp = {
      host: p.host,
      port: parseInt(p.security.value.port, 10),
      from: p.from,
      username: p.username,
      password: p.password ?? null,
      security: p.security.selection,
    }
  }

  const appEnv: Record<string, string> = {
    NODE_ENV: 'production',
    DATABASE_URL: `postgresql://${postgresUser}:${dbPassword}@127.0.0.1:${postgresPort}/${postgresDb}`,
    REDIS_URL: `redis://127.0.0.1:${redisPort}`,
    NEXTAUTH_SECRET: nextauthSecret,
    ENCRYPTION_KEY: encryptionKey,
    CRON_SECRET: cronSecret,
    // Cube (analytics semantic layer) and the Formbricks Hub are v5 companion
    // services we do not bundle. Their vars are still required by the env schema
    // (CUBEJS_API_URL/HUB_API_URL are z.url(); the secret/key are non-empty
    // strings) and the server refuses to boot without them — but both are only
    // contacted lazily, so survey building and response collection work without
    // them. We point the URLs at unused local ports and reuse one generated
    // secret for the keys.
    CUBEJS_API_URL: 'http://127.0.0.1:4000',
    CUBEJS_API_SECRET: cubejsSecret,
    HUB_API_URL: 'http://127.0.0.1:3100',
    HUB_API_KEY: cubejsSecret,
    WEBAPP_URL: webappUrl,
    NEXTAUTH_URL: webappUrl,
    AUTH_TRUST_HOST: '1',
    // No SMTP on a fresh install, so don't block the first signup on email
    // verification. SMTP can be added later via the Configure SMTP action.
    EMAIL_VERIFICATION_DISABLED: '1',
    UPLOADS_DIR: uploadsMountpoint,
    PORT: `${uiPort}`,
    HOSTNAME: '0.0.0.0',
    ...smtpEnv(smtp),
  }

  // --- Subcontainers -------------------------------------------------------

  const postgresSub = await sdk.SubContainer.of(
    effects,
    { imageId: 'postgres' },
    sdk.Mounts.of().mountVolume({
      volumeId: 'main',
      subpath: 'postgres',
      mountpoint: pgDataMountpoint,
      readonly: false,
    }),
    'formbricks-postgres',
  )

  // Redis holds only caches, rate-limit counters, and audit-log buffers, so it
  // runs without a volume and rebuilds its state on every boot.
  const redisSub = await sdk.SubContainer.of(
    effects,
    { imageId: 'redis' },
    null,
    'formbricks-redis',
  )

  const appSub = await sdk.SubContainer.of(
    effects,
    { imageId: 'formbricks' },
    sdk.Mounts.of().mountVolume({
      volumeId: 'main',
      subpath: 'uploads',
      mountpoint: uploadsMountpoint,
      readonly: false,
    }),
    'formbricks-app',
  )

  // --- Daemons -------------------------------------------------------------

  return (
    sdk.Daemons.of(effects)
      .addDaemon('postgres', {
        subcontainer: postgresSub,
        exec: {
          command: sdk.useEntrypoint(),
          runAsInit: true,
          env: {
            PGDATA: `${pgDataMountpoint}/pgdata`,
            POSTGRES_DB: postgresDb,
            POSTGRES_USER: postgresUser,
            POSTGRES_PASSWORD: dbPassword,
            POSTGRES_INITDB_ARGS: '--data-checksums',
          },
        },
        ready: {
          display: i18n('Database'),
          fn: () =>
            sdk.healthCheck.checkPortListening(effects, postgresPort, {
              successMessage: i18n('PostgreSQL is ready'),
              errorMessage: i18n('PostgreSQL is not responding'),
            }),
        },
        requires: [],
      })
      .addDaemon('redis', {
        subcontainer: redisSub,
        exec: {
          command: sdk.useEntrypoint(),
          runAsInit: true,
        },
        ready: {
          display: i18n('Cache'),
          fn: () =>
            sdk.healthCheck.checkPortListening(effects, redisPort, {
              successMessage: i18n('Redis is ready'),
              errorMessage: i18n('Redis is not responding'),
            }),
        },
        requires: [],
      })
      // Make the uploads volume writable by the image's non-root user before the
      // app starts. Runs as root; the daemon itself runs as 'nextjs'.
      .addOneshot('prepare-uploads', {
        subcontainer: appSub,
        exec: {
          command: [
            'chown',
            '-R',
            `${nextjsUid}:${nextjsUid}`,
            uploadsMountpoint,
          ],
          user: 'root',
        },
        requires: [],
      })
      // The image's start.sh applies pending database migrations (unless
      // SKIP_STARTUP_MIGRATION=true, which we leave unset) and then starts the
      // Next.js server, so useEntrypoint() covers migrate-then-serve.
      .addDaemon('formbricks', {
        subcontainer: appSub,
        exec: {
          command: sdk.useEntrypoint(),
          runAsInit: true,
          env: appEnv,
        },
        ready: {
          display: i18n('Web Interface'),
          fn: () =>
            sdk.healthCheck.checkPortListening(effects, uiPort, {
              successMessage: i18n('Formbricks is ready'),
              errorMessage: i18n('Formbricks is starting'),
            }),
          // First boot runs all DB migrations (the image allows up to 300s for
          // them) before the Next.js server listens, so give a generous grace
          // period to avoid a spurious "failing" state on slow hardware.
          gracePeriod: 600_000,
        },
        requires: ['postgres', 'redis', 'prepare-uploads'],
      })
  )
})
