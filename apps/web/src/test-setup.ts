import { loadAllStrings } from "#/lib/i18n";

// Outside a browser the app's `i18n` is the server's: every string, once loaded.
await loadAllStrings();

// jsdom has no layout and no animations, and leaves these out.
if (typeof Element !== "undefined") {
  Element.prototype.scrollIntoView ??= () => {};
  Element.prototype.getAnimations ??= () => [];
}
