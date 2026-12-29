import type { QueryClient } from "@tanstack/react-query";
import type { notify } from "@tokuly/api";
import { announcedForMs, announcementId } from "@tokuly/core/notifications/announce";
import { X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
// In a sheet's window only this library's buttons can be pressed (`ToastArea`).
import { Pressable } from "react-native-gesture-handler";
import { staysFor, toast } from "#/components/toast";
import { noteAnnounced } from "#/lib/announced";
import { sticker, useTheme } from "#/lib/theme";
import { EntryFace } from "./entry-face";
import { EntryText } from "./entry-text";
import { openEntry } from "./open-entry";

/** Says a new entry in a toast, one per entry: a grouped entry that grows updates its toast. */
export function announce(queryClient: QueryClient, entry: notify.Notification): void {
  noteAnnounced(entry);
  const id = announcementId(entry.id);
  const close = () => void toast.dismiss(id);
  const open = () => {
    close();
    openEntry(queryClient, entry);
  };
  toast.custom(<Announcement entry={entry} onOpen={open} onClose={close} />, {
    id,
    duration: staysFor(announcedForMs(entry)),
  });
}

/** The web's `NotificationToast`: the entry, which opens as it is pressed, and what puts it away. */
export function Announcement({
  entry,
  onOpen,
  onClose,
}: {
  entry: notify.Notification;
  onOpen(): void;
  onClose(): void;
}) {
  const { t } = useTranslation("notifications");
  const { colors } = useTheme();
  return (
    <View style={[styles.card, sticker(colors, "sm"), { backgroundColor: colors.surface }]}>
      <Pressable
        testID="announcement"
        accessibilityRole="button"
        onPress={onOpen}
        style={styles.entry}
      >
        <EntryFace entry={entry} />
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="font-black text-[15px] text-ink">
            <EntryText entry={entry} text={entry.title} size={15} />
          </Text>
          {entry.body ? (
            <Text numberOfLines={2} className="text-sm text-ink-soft">
              <EntryText entry={entry} text={entry.body} size={14} />
            </Text>
          ) : null}
        </View>
      </Pressable>
      <Pressable
        testID="announcement-close"
        accessibilityRole="button"
        accessibilityLabel={t("toast.dismiss")}
        onPress={onClose}
        hitSlop={6}
        style={styles.close}
      >
        <X size={16} color={colors["ink-soft"]} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  // The place and the corners of every other toast.
  card: {
    marginHorizontal: 16,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 4,
    padding: 8,
  },
  entry: { flex: 1, minWidth: 0, flexDirection: "row", gap: 12, padding: 6 },
  close: { width: 32, height: 32, alignItems: "center", justifyContent: "center" },
});
