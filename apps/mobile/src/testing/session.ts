/**
 * A stand-in for `isActive` in a suite that mocks the session: the account is in use when its
 * request goes out, and another one has taken over when the answer comes.
 */
export function leavesAfterSending(): () => boolean {
  let asked = 0;
  return () => asked++ === 0;
}
