import { type HubEntry, hubSections } from "@tokuly/core/navigation";

/**
 * The hub under the own profile (じぶん): the entries of `@tokuly/core/navigation`, in titled
 * sections, the same as on the web. An area that is not an entry is a sub-page of one, reached
 * through that entry's section switcher; a new one joins an entry there, not here.
 */
export const HUB = hubSections();

export type { HubEntry };
