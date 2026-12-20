// The one place that reads import.meta.env: the rest of the app imports from here.
// Exception: router/index.tsx reads import.meta.env.DEV inline so production builds leave out the dev pages.

/** True under `vite dev`, false in production builds. */
export const IS_DEV = import.meta.env.DEV
