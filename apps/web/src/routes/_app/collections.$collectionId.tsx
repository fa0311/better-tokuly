import { createFileRoute } from "@tanstack/react-router";
import { readSavedKind, type SavedKind } from "@tokuly/core/engagement/saved-kinds";
import { CollectionScreen } from "#/features/engagement/collection-screen";

// `/collections/<id>`: the address the server uses for a collection.
export const Route = createFileRoute("/_app/collections/$collectionId")({
  validateSearch: (search: Record<string, unknown>): { kind?: SavedKind } => ({
    kind: readSavedKind(search.kind),
  }),
  component: Collection,
});

function Collection() {
  const { collectionId } = Route.useParams();
  const { kind } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <CollectionScreen
      key={collectionId}
      collectionId={collectionId}
      kind={kind}
      onKindChange={(next) => void navigate({ search: { kind: next }, replace: true })}
    />
  );
}
