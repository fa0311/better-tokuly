/**
 * Which comes first where both the app and the home screen are offered: the home screen (the
 * PWA) while the native app is not finished enough to be the main way in. Set it to `false` once
 * the app catches up; the floating offer and the app page (`/pwa`) both follow it.
 */
export const PREFER_PWA = true;

/**
 * What the floating offer of the app holds: the app where the deployment says where this phone
 * gets it, and putting Tokuly on the home screen where this browser can (its own dialog, else a
 * guide). Both when both are there, one never hiding the other, `first` as the main button.
 */
export interface InstallOffer {
  /** The app's store page or APK. */
  app: boolean;
  /** Adding to the home screen: the browser's dialog, or the guide to do it by hand. */
  home: "prompt" | "guide" | null;
  /** The main button: the only one, or, with both, the one `PREFER_PWA` puts first. */
  first: "app" | "home" | null;
}

export function installOffer(
  store: string | null,
  prompt: boolean,
  guide: boolean,
  preferPwa = PREFER_PWA,
): InstallOffer {
  const app = Boolean(store);
  const home = prompt ? "prompt" : guide ? "guide" : null;
  const first = app && home ? (preferPwa ? "home" : "app") : app ? "app" : home ? "home" : null;
  return { app, home, first };
}
