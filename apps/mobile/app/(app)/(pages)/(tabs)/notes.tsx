import { View } from "react-native";
import { PostsPill } from "#/features/media/posts-pill";
import { SectionSwitcher } from "#/features/navigation/section-switcher";
import { NotesScreen } from "#/features/notes/notes-screen";
import { StoryTray } from "#/features/stories/tray";

/** ノート: the timelines with the friends' stories, and the section's sub-pages above them (lists, channels, drafts…). */
export default function Notes() {
  return (
    <View className="flex-1 bg-bg">
      <SectionSwitcher parent="notes" path="/notes" />
      <View className="flex-1">
        <NotesScreen top={<StoryTray />} over={<PostsPill kind="story" aboveButton />} />
      </View>
    </View>
  );
}
