// The one place that reads import.meta.env: the rest of the app imports from here.
// Exception: router/index.tsx reads import.meta.env.DEV inline so production builds leave out the dev pages.

/** Reads an env variable and throws at startup if it's missing or empty, rather than failing later. */
const env = <K extends keyof ImportMetaEnv>(key: K): ImportMetaEnv[K] => {
  const value = import.meta.env[key]
  // Only missing or empty: false (DEV in production) is a real value.
  if (value === undefined || value === "") {
    throw new Error(`Missing env variable ${String(key)}. Add it to client/.env.`)
  }
  return value
}

/** True under `vite dev`, false in production builds. */
export const IS_DEV = env("DEV")
