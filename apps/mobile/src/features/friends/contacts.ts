import { social } from "@tokuly/api";
import { contactCalls, contactEmails, contactsKey } from "@tokuly/core/friends";
import { CryptoDigestAlgorithm, digestStringAsync } from "expo-crypto";
import { useEffect } from "react";
import { create } from "zustand";
import { confirm } from "#/components/confirm";
import { askPermission } from "#/components/permission";
import { type Account, isActive } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import i18n from "#/lib/i18n";
import { readContactEmails } from "#/platform/contacts";
import { permissionState } from "#/platform/permissions";
import { readSecureNow, writeSecure } from "#/platform/secure-storage";

/**
 * Friends from the phone's contacts. Nothing leaves the phone before the account agreed: the
 * agreement is the account's own (kept on this device under its id), so a second account on a
 * phone that already allows contacts is asked too. It is taken back in the privacy settings.
 *
 * What is sent is the SHA-256 of each email address; the server answers with the accounts that
 * may be found and keeps none of the hashes (`FriendService.MatchContacts`). What it does keep,
 * the people found as suggestions, it forgets when the agreement is taken back
 * (`FriendService.ForgetContactMatches`).
 */

/** Kept in place of the agreement after it was taken back, until the server has forgotten. */
const FORGET_OWED = "forget";

/** What this run of the app knows of each account's choice; the rest is read from the device. */
const useChoices = create<Record<string, boolean>>(() => ({}));

const stored = (userId: string) => readSecureNow(contactsKey(userId)) === "1";

/** Whether the account in use agreed to search by its contacts. */
export function useContactsAgreed(): boolean {
  const userId = useMe()?.user?.id;
  const known = useChoices((choices) => (userId ? choices[userId] : undefined));
  // A withdrawal made offline is still owed to the server.
  useEffect(() => {
    if (userId) void forgetContactsOwed(userId);
  }, [userId]);
  return known ?? (userId ? stored(userId) : false);
}

/** The account's agreement, kept on the device. */
export function setContactsAgreed(userId: string, agreed: boolean): void {
  useChoices.setState({ [userId]: agreed });
  void writeSecure(contactsKey(userId), agreed ? "1" : null);
}

/**
 * Takes the agreement back: nothing is sent again, and the server forgets the people it found.
 * The device remembers that the server is owed this until it answered, so a withdrawal made
 * without a connection reaches it later (`forgetContactsOwed`).
 */
export async function withdrawContacts(userId: string): Promise<void> {
  useChoices.setState({ [userId]: false });
  await writeSecure(contactsKey(userId), FORGET_OWED);
  await forgetContactsOwed(userId);
}

/** Has the server forget, when a withdrawal of `userId` has not reached it yet. */
export async function forgetContactsOwed(userId: string): Promise<void> {
  const key = contactsKey(userId);
  if (readSecureNow(key) !== FORGET_OWED) return;
  try {
    await asAccount(async (account) => {
      if (account.userId !== userId) return;
      await account.api.service(social.FriendService).forgetContactMatches({});
      // Unless the account agreed again meanwhile.
      if (readSecureNow(key) === FORGET_OWED) await writeSecure(key, null);
    });
  } catch {
    // Still owed: asked again the next time the choice is looked at.
  }
}

/**
 * Asks `userId` to agree, from a tap: our explanation first, then the system's prompt. A phone
 * that already allows contacts (another account agreed) still gets the explanation.
 */
export async function agreeToContacts(userId: string): Promise<boolean> {
  const agreed = useChoices.getState()[userId] ?? stored(userId);
  if ((await permissionState("contacts")) !== "granted") {
    if (!(await askPermission("contacts"))) return false;
  } else if (!agreed) {
    const yes = await confirm({
      title: i18n.t("permissions:kinds.contacts.title"),
      description: i18n.t("permissions:kinds.contacts.body"),
      confirmLabel: i18n.t("permissions:allow"),
      cancelLabel: i18n.t("permissions:later"),
    });
    if (!yes) return false;
  }
  if (!agreed) setContactsAgreed(userId, true);
  return true;
}

export interface ContactSearch {
  matches: social.ContactMatch[];
  /** How many different addresses were looked up. */
  searched: number;
  /** How many did not fit in one search. */
  left: number;
}

/**
 * Looks the address book up, as the account that tapped: reading and hashing take a while, and
 * an account that took over meanwhile never agreed, so nothing is sent then (`undefined`).
 * `owner` is taken at the tap, before the person was asked to agree.
 */
export function searchContacts(owner: Account | null): Promise<ContactSearch | undefined> {
  return asAccount(async (account) => {
    const { emails, left } = contactEmails(await readContactEmails());
    const hashes = await Promise.all(
      emails.map((email) => digestStringAsync(CryptoDigestAlgorithm.SHA256, email)),
    );
    const client = account.api.service(social.FriendService);
    const matches: social.ContactMatch[] = [];
    for (const call of contactCalls(hashes)) {
      if (!isActive(account)) break;
      matches.push(...(await client.matchContacts({ contactHashes: call })).matches);
    }
    return { matches, searched: emails.length, left };
  }, owner);
}
