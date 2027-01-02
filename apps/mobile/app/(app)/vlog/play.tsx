import { useLocalSearchParams } from "expo-router";
import { VlogViewerScreen } from "#/features/stories/viewer-screen";

export default function VlogPlay() {
  const { group, day, vlog } = useLocalSearchParams<{
    group?: string;
    day?: string;
    vlog?: string;
  }>();
  return (
    <VlogViewerScreen
      list={
        group
          ? { of: "group", conversationId: group }
          : day
            ? { of: "day", date: day }
            : { of: "friends" }
      }
      vlogId={vlog}
    />
  );
}
