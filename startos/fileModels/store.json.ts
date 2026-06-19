import { FileHelper, smtpShape, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const shape = z.object({
  // Password for the bundled PostgreSQL 'formbricks' role.
  dbPassword: z.string().catch(''),
  // NextAuth session-signing secret.
  nextauthSecret: z.string().catch(''),
  // Encrypts 2FA secrets and single-use URLs. Losing it makes that data
  // unreadable, so it is generated once and persisted for the instance's life.
  encryptionKey: z.string().catch(''),
  // Authorizes Formbricks' internal cron endpoints.
  cronSecret: z.string().catch(''),
  // Shared secret for the Cube analytics API. Cube is not bundled in this
  // package, but Formbricks' env validation still requires the value to be set.
  cubejsSecret: z.string().catch(''),
  // SMTP selection (disabled / system / custom). Drives Formbricks' SMTP_* env.
  smtp: smtpShape.catch({ selection: 'disabled', value: {} }),
})

export const storeJson = FileHelper.json(
  { base: sdk.volumes.main, subpath: 'store.json' },
  shape,
)

export type StoreShape = z.infer<typeof shape>
