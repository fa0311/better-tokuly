import { useLocalSearchParams } from "expo-router";
import { ClipEditorScreen } from "#/features/live/clip-editor";

export default function NewClip() {
  const {
    stream = "",
    video = "",
    at,
  } = useLocalSearchParams<{
    stream?: string;
    video?: string;
    at?: string;
  }>();
  return (
    <ClipEditorScreen
      key={`${stream}:${video}`}
      streamId={stream}
      videoId={video}
      at={Math.max(0, Number(at) || 0)}
    />
  );
}
