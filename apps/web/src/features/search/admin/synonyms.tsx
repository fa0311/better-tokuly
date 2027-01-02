import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { search } from "@tokuly/api";
import { listed } from "@tokuly/core/format";
import { searchKeys } from "@tokuly/core/search";
import { parseSynonyms, synonymsRule } from "@tokuly/core/search/rules";
import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { NewButton } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { formatDateTime, Section } from "#/features/admin/console";
import { useTranslation } from "#/lib/use-translation";
import { searchAdminClient } from "../api";
import { staffErrorMessage } from "./error-message";

/** Groups of words that find each other's documents ("スタンプ", "ステッカー", "sticker"). */
export function Synonyms() {
  const { t, i18n } = useTranslation("search");
  const queryClient = useQueryClient();
  /** The group being edited; `{}` for a new one. */
  const [editing, setEditing] = useState<{ group?: search.SynonymGroup }>();
  const [deleting, setDeleting] = useState<search.SynonymGroup>();
  const groups = useQuery({
    queryKey: searchKeys.admin.synonyms,
    queryFn: () => searchAdminClient().listSynonymGroups({}),
  });
  const remove = useMutation({
    mutationFn: (id: string) => searchAdminClient().deleteSynonymGroup({ id }),
    onSuccess: () => {
      toast.success(t("staff.synonyms.deleted"));
      return queryClient.invalidateQueries({ queryKey: searchKeys.admin.synonyms });
    },
    onError: (error) => toast.error(staffErrorMessage(error)),
  });
  const list = groups.data?.groups ?? [];

  return (
    <Section
      flush
      title={t("staff.synonyms.title")}
      aside={<NewButton onClick={() => setEditing({})}>{t("staff.synonyms.add")}</NewButton>}
    >
      <p className="border-b-2 border-line px-4 py-3 text-sm leading-relaxed text-ink-soft">
        {t("staff.synonyms.lead")}
      </p>
      {notRead(groups) ? (
        <NotRead
          query={groups}
          namespace="search"
          loading={
            <div className="flex flex-col gap-2 p-4" aria-busy>
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          }
          compact
        />
      ) : list.length === 0 ? (
        <EmptyState
          emoji="🔗"
          title={t("staff.synonyms.empty")}
          body={t("staff.synonyms.emptyBody")}
        />
      ) : (
        <ul aria-label={t("staff.synonyms.title")} className="divide-y-2 divide-line">
          {list.map((group) => (
            // Drawn by hand: a group of words: all of them are its name, in chips
            <li
              key={group.id}
              data-testid="synonym-group"
              className="flex items-center gap-3 px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <ul className="flex flex-wrap gap-1.5">
                  {group.words.map((word) => (
                    <li
                      key={word}
                      className="max-w-full truncate rounded-full bg-brand-soft px-2.5 py-1 text-sm font-bold text-brand-strong"
                    >
                      {word}
                    </li>
                  ))}
                </ul>
                <p className="mt-1 text-xs text-ink-faint">
                  {t("staff.synonyms.updated", {
                    when: formatDateTime(i18n.language, group.updatedAt),
                  })}
                </p>
              </div>
              <Button
                size="icon-sm"
                variant="ghost"
                aria-label={t("staff.synonyms.edit", { words: listed(i18n.language, group.words) })}
                onClick={() => setEditing({ group })}
              >
                <Pencil className="size-4" />
              </Button>
              <Button
                size="icon-sm"
                variant="ghost"
                aria-label={t("staff.synonyms.delete", {
                  words: listed(i18n.language, group.words),
                })}
                onClick={() => setDeleting(group)}
              >
                <Trash2 className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <GroupDialog
          key={editing.group?.id ?? "new"}
          group={editing.group}
          onClose={() => setEditing(undefined)}
        />
      )}
      <ConfirmDialog
        open={deleting !== undefined}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title={t("staff.synonyms.deleteTitle")}
        description={deleting && listed(i18n.language, deleting.words)}
        confirmLabel={t("staff.synonyms.deleteConfirm")}
        danger
        send={async () => deleting && remove.mutateAsync(deleting.id)}
      />
    </Section>
  );
}

function GroupDialog({ group, onClose }: { group?: search.SynonymGroup; onClose(): void }) {
  const { t } = useTranslation(["search", "common"]);
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: { words: group?.words.join("\n") ?? "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await searchAdminClient().saveSynonymGroup({
          id: group?.id ?? "",
          words: parseSynonyms(value.words),
        });
      } catch (error) {
        return showRefusal(formApi, error, { SYNONYMS_INVALID: "words" }, "search");
      }
      toast.success(t("search:staff.synonyms.saved"));
      if (!group || savedWhole(formApi, value)) onClose();
      await queryClient.invalidateQueries({ queryKey: searchKeys.admin.synonyms });
    },
  });
  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={t(group ? "search:staff.synonyms.editTitle" : "search:staff.synonyms.addTitle")}
        description={t("search:staff.synonyms.dialogLead")}
        submitLabel={t("common:actions.save")}
      >
        <form.AppField name="words" validators={{ onChange: synonymsRule }}>
          {(field) => (
            <field.TextArea
              kind="verbatim"
              namespace="search"
              label={t("search:staff.synonyms.words")}
              hint={t("search:staff.synonyms.wordsHint", {
                count: parseSynonyms(field.state.value).length,
              })}
              rows={6}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}
