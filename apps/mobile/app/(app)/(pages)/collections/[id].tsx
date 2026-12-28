import { readSavedKind } from "@tokuly/core/engagement";
import { useLocalSearchParams } from "expo-router";
import { CollectionScreen } from "#/features/engagement/collection-screen";

export default function Collection() {
  const { id, kind } = useLocalSearchParams<{ id: string; kind?: string }>();
  return <CollectionScreen key={id} collectionId={id} kind={readSavedKind(kind)} />;
}
