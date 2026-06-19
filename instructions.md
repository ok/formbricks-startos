# Formbricks

Formbricks is an open-source experience management platform for building surveys,
forms, and feedback workflows — a self-hosted alternative to Qualtrics and
Typeform.

## First-run setup

1. Wait for the **Web Interface** health check to turn green. The **first start
   can take several minutes** while the database is created and all migrations
   run — this is normal.
2. Open the **Web UI** interface. There is **no preset admin account**: the
   **first account you create becomes the owner/administrator** of this instance.
3. Sign up with your email and a password, then start building surveys.

Email verification is **disabled** so you can sign up before configuring email.
After your account exists, you can invite teammates from within Formbricks.

## Datastores

This package is fully self-contained. It bundles and manages its own
**PostgreSQL** database (pgvector-enabled, as Formbricks requires) and a
**Redis** instance (caching, rate limiting, audit logging) as internal
components. You do **not** need to install any other StartOS service.

## Email

By default no SMTP server is configured, so email features (sign-up
verification, teammate invitations, password resets) are unavailable. To enable
them, run the **Configure SMTP** action and provide your SMTP details (or select
your StartOS system SMTP settings). Surveys and response collection work with or
without email.

## Accessing on multiple addresses

StartOS can serve Formbricks on several addresses at once (LAN IP, `.local`, Tor
`.onion`, custom domains). **Signing in works on all of them.** However, links
that Formbricks generates — survey share URLs and email links — use a single
canonical address (the first one StartOS assigns).

## Actions

- **Configure SMTP** — set or change the SMTP server used for outgoing email
  (disabled / StartOS system / custom).

## Limitations

- The v5 **analytics layer (Cube)** is not bundled in this package to keep it
  lightweight. Survey building and response collection work normally;
  Cube-backed analytics/insights are unavailable.
- **Enterprise Edition** features require a Formbricks license key and are not
  configured here.

## Documentation

- [Formbricks documentation](https://formbricks.com/docs) — setup and usage.
- [Upstream repository](https://github.com/formbricks/formbricks).
