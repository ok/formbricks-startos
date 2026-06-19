import { smtpPrefill } from '@start9labs/start-sdk'
import { i18n } from '../i18n'
import { storeJson } from '../fileModels/store.json'
import { sdk } from '../sdk'

const { InputSpec } = sdk

export const inputSpec = InputSpec.of({
  smtp: sdk.inputSpecConstants.smtpInputSpec,
})

export const manageSmtp = sdk.Action.withInput(
  'manage-smtp',

  async () => ({
    name: i18n('Configure SMTP'),
    description: i18n(
      'Add SMTP credentials so Formbricks can send verification, invitation, and notification emails. Without SMTP, email-based features are unavailable.',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),

  inputSpec,

  // Pre-fill the form with the currently stored selection.
  async ({ effects }) => ({
    smtp: smtpPrefill(await storeJson.read((s) => s.smtp).once()),
  }),

  // Persist the new selection; main.ts reads store.smtp reactively and restarts
  // Formbricks with the updated SMTP_* settings.
  async ({ effects, input }) => {
    await storeJson.merge(effects, { smtp: input.smtp })
  },
)
