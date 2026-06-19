export const DEFAULT_LANG = 'en_US'

const dict = {
  // interfaces.ts
  'Web UI': 0,
  'The Formbricks web interface': 1,

  // main.ts — health checks
  Database: 2,
  'PostgreSQL is ready': 3,
  'PostgreSQL is not responding': 4,
  Cache: 5,
  'Redis is ready': 6,
  'Redis is not responding': 7,
  'Web Interface': 8,
  'Formbricks is ready': 9,
  'Formbricks is starting': 10,

  // actions — SMTP
  'Configure SMTP': 11,
  'Add SMTP credentials so Formbricks can send verification, invitation, and notification emails. Without SMTP, email-based features are unavailable.': 12,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
