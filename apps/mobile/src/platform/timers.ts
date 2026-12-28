/**
 * Keeps JavaScript's timers running while the app is paused, until the function it returns is
 * called. Android only (`timers.android.ts`): iOS stops them only with the whole app.
 */
export const keepTimers = (): (() => void) => () => {};
