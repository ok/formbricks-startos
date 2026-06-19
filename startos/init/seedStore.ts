import { sdk } from '../sdk'
import { storeJson } from '../fileModels/store.json'
import { generateHex, generatePassword } from '../utils'

// Generate the long-lived secrets once, on install. They are persisted to the
// volume so they survive restarts and updates. Formbricks has no preset admin
// account — the first user to sign up via the web UI becomes the owner.
export const seedStore = sdk.setupOnInit(async (effects, kind) => {
  if (kind !== 'install') return
  await storeJson.merge(effects, {
    dbPassword: generatePassword(),
    nextauthSecret: generateHex(),
    encryptionKey: generateHex(),
    cronSecret: generateHex(),
    cubejsSecret: generateHex(),
    smtp: { selection: 'disabled', value: {} },
  })
})
