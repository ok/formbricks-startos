import { randomBytes } from 'node:crypto'

// All subcontainers share the package's network namespace, so every component
// talks to the others over 127.0.0.1 on these ports. They must be distinct.
export const uiPort = 3000 // Formbricks Next.js server — the web UI we expose
export const postgresPort = 5432
export const redisPort = 6379

// The bundled PostgreSQL role/database Formbricks connects to. POSTGRES_USER
// becomes a superuser on init, which the migrations need for CREATE EXTENSION
// vector (Formbricks runs on a pgvector-enabled Postgres image).
export const postgresUser = 'formbricks'
export const postgresDb = 'formbricks'

// Alphanumeric only: dbPassword lands inside the DATABASE_URL connection string,
// so we avoid characters that would otherwise need percent-encoding.
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'

export function generatePassword(length = 24): string {
  const bytes = randomBytes(length)
  let out = ''
  for (let i = 0; i < length; i++) {
    out += alphabet[bytes[i] % alphabet.length]
  }
  return out
}

// Formbricks' docs generate its secrets with `openssl rand -hex 32`, i.e. a
// 32-byte (64-char) hex string. ENCRYPTION_KEY in particular must be this shape.
export function generateHex(bytes = 32): string {
  return randomBytes(bytes).toString('hex')
}
