import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const v_5_1_2_0_a0 = VersionInfo.of({
  version: '5.1.2:0-alpha.0',
  releaseNotes: {
    en_US: 'Initial release of Formbricks for StartOS',
    es_ES: 'Versión inicial de Formbricks para StartOS',
    de_DE: 'Erstveröffentlichung von Formbricks für StartOS',
    pl_PL: 'Pierwsze wydanie Formbricks dla StartOS',
    fr_FR: 'Version initiale de Formbricks pour StartOS',
  },
  migrations: {
    up: async () => {},
    down: IMPOSSIBLE,
  },
})
