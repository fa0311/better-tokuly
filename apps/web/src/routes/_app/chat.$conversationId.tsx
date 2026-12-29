import { createFileRoute, useRouterState } from "@tanstack/react-router";
import { ConversationScreen } from "#/features/chat/conversation-screen";
import { parseConversationSearch } from "#/features/chat/conversation-search";

export const Route = createFileRoute("/_app/chat/$conversationId")({
  validateSearch: parseConversationSearch,
  component: Page,
});

function Page() {
  const { conversationId } = Route.useParams();
  const { message, find, panel } = Route.useSearch();
  const askedAt = useRouterState({ select: (state) => state.location.state.askedAt });
  const settled = useRouterState({
    select: ({ location, resolvedLocation }) =>
      resolvedLocation?.state.__TSR_key === location.state.__TSR_key,
  });
  return (
    <ConversationScreen
      key={conversationId}
      conversationId={conversationId}
      opening={{ messageId: message, find, panel, askedAt, settled }}
    />
  );
}
