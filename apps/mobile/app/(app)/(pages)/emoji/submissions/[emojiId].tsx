import { useLocalSearchParams } from "expo-router";
import { EditSubmissionScreen } from "#/features/emoji/submit-screen";

export default function EditSubmission() {
  const { emojiId = "" } = useLocalSearchParams<{ emojiId: string }>();
  return <EditSubmissionScreen key={emojiId} emojiId={emojiId} />;
}
