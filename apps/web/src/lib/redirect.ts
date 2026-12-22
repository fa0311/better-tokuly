/**
 * Where to go after signing in or signing up: the `redirect` search parameter
 * of `/login` and `/signup`, kept only when it is a path inside this app.
 * What leaves it is refused by reading it as the browser does: `//host`, `/\host`, and
 * either with a tab or a line break inside, which the browser drops.
 */
export function parseRedirect(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.startsWith("/")) return undefined;
  const app = "https://app.invalid";
  return URL.canParse(value, app) && new URL(value, app).origin === app ? value : undefined;
}
