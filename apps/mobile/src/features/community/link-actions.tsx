import type { LinkActions, LinkActionsProps } from "#/seams/link-actions";
import { useCommunity, useEvent } from "./data";
import { EventActionRow } from "./event-actions";

/** An event's actions under its card in a conversation. */
function EventLinkActions({ id }: LinkActionsProps) {
  const { data: event } = useEvent(id);
  const { data: c } = useCommunity(event?.communityId ?? "");
  return event && c ? <EventActionRow event={event} community={c} /> : null;
}

export default { communityEvent: EventLinkActions } satisfies LinkActions;
