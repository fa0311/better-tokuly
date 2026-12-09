import { social } from "@tokuly/api";
import { contactCalls, contactEmails, contactsKey } from "@tokuly/core/friends";
import { CryptoDigestAlgorithm, digestStringAsync } from "expo-crypto";
import { create } from "zustand";
import { confirm } from "#/components/confirm";
import { askPermission } from "#/components/permission";
import { isActive } from "#/features/session/account";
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
 * may be found and keeps none of the hashes (`FriendService.MatchContacts`).
 */

/** What this run of the app knows of each account's choice; the rest is read from the device. */
const useChoices = create<Record<string, boolean>>(() => ({}));

const stored = (userId: string) => readSecureNow(contactsKey(userId)) === "1";

/** Whether the account in use agreed to search by its contacts. */
export function useContactsAgreed(): boolean {
  const userId = useMe()?.user?.id;
  const known = useChoices((choices) => (userId ? choices[userId] : undefined));
  return known ?? (userId ? stored(userId) : false);
}

/** The account's choice, kept on the device. Taking it back sends nothing again. */
export function setContactsAgreed(userId: string, agreed: boolean): void {
  useChoices.setState({ [userId]: agreed });
  void writeSecure(contactsKey(userId), agreed ? "1" : null);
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
 */
export function searchContacts(): Promise<ContactSearch | undefined> {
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
  });
}
