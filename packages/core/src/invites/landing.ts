/**
 * How what is behind an invite link is read, whatever the room: anew each time the link is opened,
 * and nothing kept of it. The link may have ended since, and whoever joined by it is in now: an
 * answer of half a minute ago would offer to join again.
 */
export const READ_AS_OPENED = { staleTime: 0, gcTime: 0 } as const;
