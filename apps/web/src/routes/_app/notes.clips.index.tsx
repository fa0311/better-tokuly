import { createFileRoute, redirect } from "@tanstack/react-router";

// An earlier address: the clips of notes are collections, among everything else that is saved.
export const Route = createFileRoute("/_app/notes/clips/")({
  validateSearch: (search: Record<string, unknown>): { user?: string } => ({
    user: typeof search.user === "string" && search.user ? search.user : undefined,
  }),
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/collections", search, replace: true });
  },
});
