---
paths:
  - "**/*.tsx"
---

# React UI in this app

Components, layout, toasts and test ids are in `kit/components.md`; styling in `kit/styling.md`. In this app:

- Shared components go in `src/components/` only when more than one module uses them, exported from `src/components/index.ts`. Feature components stay in `modules/<feature>/components/`.
- Components are function components with typed props, built on Radix UI (the `radix-ui` package) and Tailwind. Base components are controlled (`value` + `onValueChange`); where Vue would use a slot, a prop takes a `ReactNode` or a render function. Do not add another component library.
- React Compiler lint rules are on: no ref reads or writes during render (update refs in an effect), and hold DOM elements in state (`ref={setElement}`).
- The app shell uses `components/ui/sidebar`; pages render inside it through the router layouts.
- This is a Vite SPA, not SSR. Persist auth values through the Zustand `persist` store in `stores/auth.ts`; do not read `localStorage` directly in components.
