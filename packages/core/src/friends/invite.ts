/**
 * A friend invite link: `<instance>/invite/<code>` on the web, and the same
 * screen in the app, which a phone without the app's verified link opens from
 * the web page (`appUrl` of `#/links`).
 */
const segment = (code: string) => encodeURIComponent(code);

/** The web page of an invite, on the instance it came from. */
export const friendInviteHref = (code: string): string => `/invite/${segment(code)}`;
