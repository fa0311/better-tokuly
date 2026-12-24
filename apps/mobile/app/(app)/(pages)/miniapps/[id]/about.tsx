import { useLocalSearchParams } from "expo-router";
import { AboutScreen } from "#/features/miniapps/about-screen";

/** `/miniapps/<id>/about`: what a mini app is for and may be given, opening and removing it. */
export default function MiniAppAbout() {
  return <AboutScreen appId={useLocalSearchParams<{ id: string }>().id} />;
}
