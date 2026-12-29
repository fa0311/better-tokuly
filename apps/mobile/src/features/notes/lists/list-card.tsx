import type { notes } from "@tokuly/api";
import { router } from "expo-router";
import { Globe, Lock } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useNameOf } from "#/components/identity";
import { Row } from "#/components/page";
import { useTheme } from "#/lib/theme";

/** One list as a row: its name, whether it is public, how many people, and whose it is. */
export function ListCard({ list, showOwner }: { list: notes.NoteList; showOwner?: boolean }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("notelists");
  const { colors } = useTheme();
  const Icon = list.public ? Globe : Lock;
  const owner = list.owner && nameOf({ user: list.owner });
  return (
    <Row
      card
      testID={`list-${list.id}`}
      onPress={() => router.push(`/notes/lists/${list.id}`)}
      leading={
        <View className="size-11 items-center justify-center rounded-2xl border-2 border-ink bg-sky">
          <Icon size={20} color={colors.ink} />
        </View>
      }
      title={list.name}
      note={[
        list.public ? t("lists.public") : t("lists.private"),
        t("lists.members", { count: list.memberCount }),
        list.public ? t("lists.followers", { count: list.followerCount }) : null,
        showOwner && owner ? t("lists.by", { name: owner }) : null,
      ]
        .filter(Boolean)
        .join(" · ")}
    />
  );
}
