/**
 * Inline script for <head>: has the browser look up the faces of "Tokuly Fallback" (`styles.css`) at once.
 * Firefox starts no other face of a line's typefaces while the first is on its way, so text waiting for
 * M PLUS Rounded 1c was drawn in neither. They are the device's own: nothing is fetched. It has to run
 * after the stylesheet, which React puts first and a script waits for.
 */
export const FALLBACK_FACES_SCRIPT = `[400,700,900].forEach(function(w){document.fonts.load(w+' 16px "Tokuly Fallback"',"あAa0 ").catch(function(){})});`;
