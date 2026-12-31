import { placeOf } from "@tokuly/core/miniapps";
import { useLocalSearchParams } from "expo-router";
import { MiniAppScreen } from "#/features/miniapps/screen";

/**
 * `/miniapps/<id>?p=<card path>` with `c=<conversation>` or `t=<thread>`: an approved mini app, opened from a card or a command;
 * with `draft=1` the developer's own draft, from its link on the web.
 */
export default function MiniApp() {
  const { id, p, draft, ...search } = useLocalSearchParams<{
    id: string;
    p?: string;
    c?: string;
    t?: string;
    draft?: string;
  }>();
  return <MiniAppScreen appId={id} path={p} place={placeOf(search)} draft={draft === "1"} />;
}
