import type { notes } from "@tokuly/api";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { useTranslation } from "react-i18next";
import { PeoplePickerSheet } from "#/components/people-picker";
import { say } from "#/lib/say";
import { useAddMembers } from "./actions";

/** The sheet for finding people by name and putting them on the list. */
export function AddMembers({
  list,
  taken,
  visible,
  onClose,
}: {
  list: notes.NoteList;
  /** Who is on it. */
  taken: string[];
  visible: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation("notelists");
  const add = useAddMembers();
  return (
    <PeoplePickerSheet
      visible={visible}
      onClose={onClose}
      testID="add-members"
      title={t("add.title")}
      description={t("add.lead")}
      from="everybody"
      withMe
      taken={taken}
      loading={add.isPending}
      onConfirm={(users) => {
        if (users.length === 0) return onClose();
        add.mutate(
          { listId: list.id, users },
          {
            onSuccess: (done) => {
              if (!done) return;
              say(NOTES_ANSWERS, "notelists:toast.addedPeople", { count: users.length });
              onClose();
            },
          },
        );
      }}
    />
  );
}
