import { GROUP_KINDS, GROUP_LABELS, type GroupKind } from "@tokuly/core/friends";
import { useState } from "react";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { NewButton } from "#/components/ui/new-button";
import { Page } from "#/components/ui/page";
import { BestFriendsPart } from "#/features/friends/best-friends-part";
import { CirclesPart } from "#/features/friends/circles-part";
import { NoteListsPart } from "#/features/notes/lists-screen";
import { useTranslation } from "#/lib/use-translation";

/**
 * The one page of a person's own groups of people, with the kinds as chips
 * (docs/develop/ui.md). `/circles` opens it in ともだち and `/notes/lists` in ノート, each on its own
 * kind; the chips change the kind and leave the section as it is.
 */
export function GroupsScreen({
  section,
  kind,
  onKind,
}: {
  section: "friends" | "notes";
  kind: GroupKind;
  onKind(kind: GroupKind): void;
}) {
  const { t } = useTranslation(["circles", "notelists", "audience", "common"]);
  const [creating, setCreating] = useState(false);
  const part = { creating, onCreating: setCreating };
  return (
    <Page
      title={t(`common:nav.${section}`)}
      section={section}
      actions={
        kind !== "bestFriends" && (
          <NewButton onClick={() => setCreating(true)}>{t("circles:create")}</NewButton>
        )
      }
    >
      <ChoiceChips<GroupKind>
        className="mb-4"
        rail
        label={t("circles:title")}
        value={kind}
        onChange={onKind}
        options={GROUP_KINDS.map((value) => ({ value, label: t(GROUP_LABELS[value]) }))}
      />
      {kind === "circles" && <CirclesPart {...part} />}
      {kind === "noteLists" && <NoteListsPart {...part} />}
      {kind === "bestFriends" && <BestFriendsPart />}
    </Page>
  );
}
