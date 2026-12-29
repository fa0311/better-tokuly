import { createFileRoute, redirect } from "@tanstack/react-router";
import { groupPage } from "#/features/chat/opening";

// The page of a group, by the address both apps have for it: here its details beside its talk.
export const Route = createFileRoute("/_app/chat/$conversationId_/info")({
  beforeLoad: ({ params }) => {
    throw redirect({ ...groupPage(params.conversationId), replace: true });
  },
});
