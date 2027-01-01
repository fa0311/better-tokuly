/**
 * Which kind of phone this is, from the browser's name. No React, no globals: everything is passed in.
 * Kept out of the install feature so that a screen asking only "is there an app for this phone"
 * does not load the install flow with it.
 */

/** Whether this is an iPhone, iPod touch or iPad (an iPad calls itself a Mac, but has a touch screen). */
export function isIos(userAgent: string, maxTouchPoints: number): boolean {
  return (
    /iPhone|iPad|iPod/.test(userAgent) || (userAgent.includes("Macintosh") && maxTouchPoints > 1)
  );
}

/** Which store's app fits this device: a phone or tablet only. */
export function storePlatform(userAgent: string, maxTouchPoints: number): "ios" | "android" | null {
  if (isIos(userAgent, maxTouchPoints)) return "ios";
  return /Android/.test(userAgent) ? "android" : null;
}

/** Safari, and every browser of an iPhone or iPad: the engine is WebKit. Chrome names it too, and itself. */
export function isWebKit(userAgent: string): boolean {
  return userAgent.includes("AppleWebKit/") && !userAgent.includes("Chrome/");
}
