/**
 * The question of the settings' "sign out", asked by every app with the same choices: this account on this
 * device, or on all of them. The words are of the `settings` namespace.
 */
export const SIGN_OUT = {
  ask: "home.signOutAsk",
  choices: {
    here: { label: "home.signOut", everywhere: false },
    everywhere: { label: "home.signOutEverywhere", everywhere: true },
  },
} as const;
