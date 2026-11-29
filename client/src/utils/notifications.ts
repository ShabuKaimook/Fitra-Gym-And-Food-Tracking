// Notifications from the installed app (PWA). iPhone only allows them once Fitra is added to the Home
// Screen (iOS 16.4+); in a Safari tab there is no Notification API at all.

export type NotifySupport = "ok" | "install" | "unsupported"

export const notifySupport = (): NotifySupport => {
  if (typeof window === "undefined") return "unsupported"
  if ("Notification" in window && "serviceWorker" in navigator) return "ok"
  // iPhone / iPad in a browser tab: works after Add to Home Screen.
  return /iPhone|iPad/.test(navigator.userAgent) ? "install" : "unsupported"
}

/** Asks for permission (call it from a tap). True when notifications are allowed. */
export const askToNotify = async () => {
  if (notifySupport() !== "ok") return false
  if (Notification.permission === "granted") return true
  if (Notification.permission === "denied") return false
  return (await Notification.requestPermission()) === "granted"
}

/** Shows a notification through the service worker (works on phones, where `new Notification` doesn't).
 * shortcut: for the rest timer to call when it's built. It needs the app still running: a rest that ends
 * while the phone is locked needs a push sent from the server (Web Push), which the API doesn't do yet. */
export const notify = async (title: string, body: string) => {
  if (notifySupport() !== "ok" || Notification.permission !== "granted") return
  const registration = await navigator.serviceWorker.ready
  await registration.showNotification(title, { body, icon: "/fitra-favicon/favicon-192x192.png", tag: "rest" })
}
