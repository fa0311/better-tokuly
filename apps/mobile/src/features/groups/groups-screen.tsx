import { useQueryClient } from "@tanstack/react-query";
import {
  circleKeys,
  friendKeys,
  GROUP_KINDS,
  GROUP_LABELS,
  type GroupKind,
  groupKind,
} from "@tokuly/core/friends";
import { listKeys } from "@tokuly/core/notes";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ChoiceChips } from "#/components/choice-chips";
import { NewButton } from "#/components/new-button";
import { Page } from "#/components/page";
import { BestFriendsPart } from "#/features/friends/best-friends-part";
import { CirclesPart } from "#/features/friends/circles-part";
import { NoteListsPart } from "#/features/notes/lists/lists-part";

const KEYS = {
  circles: circleKeys.all,
  noteLists: listKeys.all,
  bestFriends: friendKeys.best,
} satisfies Record<GroupKind, readonly unknown[]>;

/**
 * The one page of a person's own groups of people, with the kinds as chips, as the web's
 * (docs/develop/ui.md): `/circles` opens it in ともだち and `/notes/lists` in ノート, each on its own
 * kind (`own`); the chips change the kind (`?kind=`) and leave the section as it is.
 */
export function GroupsScreen({ own }: { own: GroupKind }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const kind = groupKind(useLocalSearchParams<{ kind?: string }>().kind) ?? own;
  const [creating, setCreating] = useState(false);
  const part = { creating, onCreating: setCreating };
  return (
    <Page
      testID="groups-screen"
      refresh={() => queryClient.invalidateQueries({ queryKey: KEYS[kind] })}
    >
      <NewButton
        testID={kind === "noteLists" ? "lists-new" : "circles-create"}
        shown={kind !== "bestFriends"}
        onPress={() => setCreating(true)}
      >
        {t("circles:create")}
      </NewButton>
      <ChoiceChips<GroupKind>
        testID="group-kind"
        rail
        label={t("circles:kinds")}
        value={kind}
        onChange={(next) => router.setParams({ kind: next })}
        options={GROUP_KINDS.map((value) => ({ value, label: t(GROUP_LABELS[value]) }))}
      />
      {kind === "circles" && <CirclesPart {...part} />}
      {kind === "noteLists" && <NoteListsPart {...part} />}
      {kind === "bestFriends" && <BestFriendsPart />}
    </Page>
  );
}
