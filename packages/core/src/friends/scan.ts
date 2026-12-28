import { isOwnLink } from "../links";

/**
 * What a scanned QR code names, as a path of this instance: an invite (`/invite/<code>`), a
 * profile (`/u/<handle>`) or an invite to a group (`/join/group/<code>`) or another room (`/join/room/<code>`), from an address of
 * the instance (`origin`) or the app's own address (`tokuly://invite/<code>`). Anything else
 * (another site, another page, text that is no address) is `null`: a scanned code is never
 * opened unless it is one of these.
 */
export function scannedFriendPath(value: string, origin: string): string | null {
  const text = value.trim();
  let link: URL;
  try {
    link = new URL(text);
  } catch {
    return null;
  }
  let path: string;
  if (link.protocol === "tokuly:") path = `/${text.slice("tokuly:".length).replace(/^\/+/, "")}`;
  else if (isOwnLink(text, origin)) path = link.pathname;
  else return null;
  const match = /^\/(invite|u|join\/group|join\/room)\/([A-Za-z0-9_.~-]+)\/?(?:[?#].*)?$/.exec(
    path,
  );
  return match ? `/${match[1]}/${match[2]}` : null;
}
