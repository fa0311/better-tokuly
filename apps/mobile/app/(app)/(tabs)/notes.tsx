import { View } from "react-native";
import { SectionSwitcher } from "#/features/navigation/section-switcher";
import { NotesScreen } from "#/features/notes/notes-screen";

/** ノート: the timeline, with the section's sub-pages above it (lists, channels, drafts…). */
export default function Notes() {
  return (
    <View className="flex-1 bg-bg">
      <SectionSwitcher parent="notes" path="/notes" />
      <View className="flex-1">
        <NotesScreen />
      </View>
    </View>
  );
}
