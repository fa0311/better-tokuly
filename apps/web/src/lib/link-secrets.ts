/** `?token=…`: what a link in a mail proves (the address, a new password). */
export function parseTokenSearch(search: Record<string, unknown>): { token?: string } {
  return { token: typeof search.token === "string" ? search.token : undefined };
}

/** `?code=ABCD-EFGH`: what a device that wants to sign in shows, in its link or QR code. */
export function parseDeviceSearch(search: Record<string, unknown>): { code?: string } {
  return { code: typeof search.code === "string" ? search.code : undefined };
}
