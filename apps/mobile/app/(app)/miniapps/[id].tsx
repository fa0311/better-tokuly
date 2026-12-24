import { useLocalSearchParams } from "expo-router";
import { MiniAppScreen } from "#/features/miniapps/screen";

/**
 * `/miniapps/<id>?p=<card path>&c=<conversation>`: an approved mini app, opened from a card;
 * with `draft=1` the developer's own draft, from its link on the web.
 */
export default function MiniApp() {
  const { id, p, c, draft } = useLocalSearchParams<{
    id: string;
    p?: string;
    c?: string;
    draft?: string;
  }>();
  return <MiniAppScreen appId={id} path={p} conversationId={c} draft={draft === "1"} />;
}
