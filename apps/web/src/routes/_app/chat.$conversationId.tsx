import { createFileRoute, useRouterState } from "@tanstack/react-router";
import { ConversationScreen } from "#/features/chat/conversation-screen";

// `?message=<id>` opens the conversation at that message (search hits, reports, notifications),
// `?find=<words>` with its search open on them.
export const Route = createFileRoute("/_app/chat/$conversationId")({
  validateSearch: (search): { message?: string; find?: string } => ({
    message: typeof search.message === "string" ? search.message : undefined,
    // A number typed into the search comes back as one from the address.
    find:
      typeof search.find === "string" || typeof search.find === "number"
        ? String(search.find)
        : undefined,
  }),
  component: Page,
});

function Page() {
  const { conversationId } = Route.useParams();
  const { message, find } = Route.useSearch();
  const askedAt = useRouterState({ select: (state) => state.location.state.askedAt });
  const settled = useRouterState({
    select: ({ location, resolvedLocation }) =>
      resolvedLocation?.state.__TSR_key === location.state.__TSR_key,
  });
  return (
    <ConversationScreen
      key={conversationId}
      conversationId={conversationId}
      opening={{ messageId: message, find, askedAt, settled }}
    />
  );
}
