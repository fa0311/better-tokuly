import { useQueryClient } from "@tanstack/react-query";
import { notes } from "@tokuly/api";
import { refreshChannel } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { Pin, PinOff, Trash2 } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { useWrite } from "#/features/session/use-write";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";

/** Under a note of a channel, for those who run it: pin it on top, or take it out of the channel. */
export function ChannelNoteTools({
  channelId,
  note,
  pinned,
}: {
  channelId: string;
  note: notes.Note;
  pinned: boolean;
}) {
  const { t } = useTranslation("channels");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const about = {
    scope: `channel-note-${note.id}`,
    namespace: "channels",
    once: true,
  };
  const pin = useWrite({
    ...about,
    send: (account, on: boolean): Promise<unknown> => {
      const client = account.api.service(notes.NoteChannelService);
      const which = { channelId, noteId: note.id };
      return on ? client.pinChannelNote(which) : client.unpinChannelNote(which);
    },
    done: (_, on) => {
      say(NOTES_ANSWERS, on ? "channels:mod.pinnedDone" : "channels:mod.unpinnedDone");
      void refreshChannel(queryClient, channelId);
    },
  });
  const remove = useWrite({
    ...about,
    send: (account, _: null) =>
      account.api
        .service(notes.NoteChannelService)
        .removeChannelNote({ channelId, noteId: note.id }),
    done: () => {
      say(NOTES_ANSWERS, "channels:mod.removedDone");
      void refreshChannel(queryClient, channelId);
    },
  });
  const PinIcon = pinned ? PinOff : Pin;
  return (
    <View className="flex-row justify-end gap-1 border-b border-line bg-surface px-3 pb-2">
      <Button
        testID={`channel-pin-${note.id}`}
        variant="ghost"
        size="sm"
        icon={<PinIcon size={16} color={colors.ink} />}
        loading={pin.isPending}
        onPress={() => pin.write(!pinned)}
      >
        {t(pinned ? "mod.unpin" : "mod.pin")}
      </Button>
      <Button
        testID={`channel-remove-${note.id}`}
        variant="ghost"
        size="sm"
        icon={<Trash2 size={16} color={colors.ink} />}
        loading={remove.isPending}
        onPress={() =>
          remove.ask(
            {
              title: t("mod.removeTitle"),
              description: t("mod.removeBody"),
              confirmLabel: t("mod.remove"),
              danger: true,
            },
            null,
          )
        }
      >
        {t("mod.remove")}
      </Button>
    </View>
  );
}
