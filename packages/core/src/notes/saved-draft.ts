import type { notes } from "@tokuly/api";
import type { Audience } from "./audience";
import type { NotePlace } from "./place";

/** What a draft kept on the server gives the composer that goes on with it (its poll: `pollDraftOf`). */

type Content = notes.DraftContent | undefined;

/** Who it was for; nobody was chosen: the account's usual audience. */
export const audienceOfDraft = (content: Content): Audience | undefined =>
  content && content.visibility !== 0
    ? {
        visibility: content.visibility,
        circleId: content.circleId || undefined,
        directUserIds: content.directUserIds.length > 0 ? content.directUserIds : undefined,
      }
    : undefined;

export const placeOfDraft = (content: Content): NotePlace | undefined =>
  content?.place?.location
    ? {
        name: content.place.name,
        lat: content.place.location.lat,
        lng: content.place.location.lng,
        placeId: content.place.placeId || undefined,
      }
    : undefined;

/** What is said about each picture, by its asset: its alt text and whether it is shown blurred. */
export const picturesOfDraft = (
  content: Content,
): Record<string, { alt: string; sensitive: boolean }> =>
  Object.fromEntries(
    (content?.attachmentDetails ?? []).map((about) => [
      about.assetId,
      { alt: about.altText, sensitive: about.sensitive },
    ]),
  );
