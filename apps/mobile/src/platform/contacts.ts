import type { PermissionState } from "./permissions";

/**
 * The phone's address book: read only, and only the email addresses (that is what accounts are
 * matched by). The library is loaded when it is first needed: an installed build from before it
 * was added has no such module, and says "unsupported" instead of failing to start.
 */
type Library = typeof import("expo-contacts");

let library: Promise<Library | null> | undefined;
function contacts(): Promise<Library | null> {
  library ??= import("expo-contacts").catch(() => null);
  return library;
}

function ofResponse(response: { granted: boolean; canAskAgain: boolean }): PermissionState {
  if (response.granted) return "granted";
  return response.canAskAgain ? "ask" : "denied";
}

/** The permission's state, without prompting. */
export async function contactsState(): Promise<PermissionState> {
  try {
    const module = await contacts();
    return module ? ofResponse(await module.getPermissionsAsync()) : "unsupported";
  } catch {
    return "unsupported";
  }
}

/** The system's prompt (only `requestPermission` calls this). */
export async function requestContacts(): Promise<PermissionState> {
  try {
    const module = await contacts();
    return module ? ofResponse(await module.requestPermissionsAsync()) : "unsupported";
  } catch {
    return "unsupported";
  }
}

/** Every email address in the address book (on iOS, of the contacts the person let the app see). */
export async function readContactEmails(): Promise<string[]> {
  const module = await contacts();
  if (!module) return [];
  const all = await module.Contact.getAllDetails([module.ContactField.EMAILS]);
  return all.flatMap((contact) => (contact.emails ?? []).map((email) => email.address ?? ""));
}
