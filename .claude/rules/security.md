---
paths:
  - "**/*.tsx"
  - "**/*.ts"
---

# Security in this app

The general rules are in `kit/security.md`. In this app:

- Tokens and user data live only in `src/stores/auth.ts`.
- New `VITE_*` variables go in `src/config/env.ts` and `.env.example`; never a secret.
- After login, `handleRedirect` (`@/router/redirect`) returns to the URL the auth guard saved in session storage; it never reads one from the address bar. Keep it that way, and validate any redirect taken from the query string as an internal path before `navigate`.
- Build URLs through `apiRoute()` with params, never by concatenating user input.
