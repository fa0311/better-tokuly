import { useLocalSearchParams } from "expo-router";
import { HashtagScreen } from "#/features/shorts/hashtag-screen";

export default function Hashtag() {
  const { tag } = useLocalSearchParams<{ tag: string }>();
  return <HashtagScreen key={tag} tag={tag} />;
}
