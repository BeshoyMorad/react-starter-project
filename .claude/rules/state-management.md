---
paths:
  - "src/stores/**"
  - "**/stores/**"
  - "src/hooks/**"
---

# State management

- **Zustand** holds client, session, and UI state only:
  - Auth in `src/stores/auth.ts`: access and refresh tokens and the user, persisted with the Zustand `persist` middleware. Read it in components with a selector (`useAuthStore((s) => s.user)`) and outside React (interceptors, guards) with `useAuthStore.getState()`.
  - Module UI state in `modules/<feature>/stores/`.
- **TanStack Query** owns all API-backed state: lists, details, mutations, and infinite queries. Caching, refetch, and staleness belong there.
- Do not copy API entity data into Zustand. Read it through a query in a hook.
- Keep storage keys as constants, as `auth.ts` does.
- Logout goes through `useAuthStore.getState().clearAuth()`, which clears the query cache. Keep that path intact.
- Local component state uses `useState` and `useReducer`; derive values while rendering instead of copying them into state. Share state across components with a store or context.
