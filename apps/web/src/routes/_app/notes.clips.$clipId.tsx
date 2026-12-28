import { createFileRoute, redirect } from "@tanstack/react-router";

// An earlier address: a clip became the collection with its ID.
export const Route = createFileRoute("/_app/notes/clips/$clipId")({
  beforeLoad: ({ params }) => {
    throw redirect({
      to: "/collections/$collectionId",
      params: { collectionId: params.clipId },
      replace: true,
    });
  },
});
