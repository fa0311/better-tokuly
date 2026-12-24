import { runKeepOnly } from "#/seams/lifecycle";
import { accountsOnDevice } from "./account";
import { sweepKept } from "./kept";

/**
 * What the device kept of accounts that are no longer on it goes: their files (`./kept`) and what the
 * features keep (`keepOnly` of `#/seams/lifecycle`). Run at a start and each time a session leaves the
 * device. A failure waits for the next start.
 */
export async function sweepAccounts(): Promise<void> {
  try {
    const held = await accountsOnDevice();
    // The server could not say who is signed in here.
    if (!held) return;
    sweepKept(held);
    await runKeepOnly(held);
  } catch (error) {
    console.warn(
      "Could not remove what is kept of accounts that left; the next start tries.",
      error,
    );
  }
}
