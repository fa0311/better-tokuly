/**
 * What the floating offer of the app holds: the app where the deployment says where this phone
 * gets it, and putting Tokuly on the home screen where this browser can (its own dialog, else a
 * guide). Both when both are there: one never hides the other.
 */
export interface InstallOffer {
  /** The app's store page or APK: the main button. */
  app: boolean;
  /** Adding to the home screen: the browser's dialog, or the guide to do it by hand. */
  home: "prompt" | "guide" | null;
}

export function installOffer(store: string | null, prompt: boolean, guide: boolean): InstallOffer {
  return { app: Boolean(store), home: prompt ? "prompt" : guide ? "guide" : null };
}
