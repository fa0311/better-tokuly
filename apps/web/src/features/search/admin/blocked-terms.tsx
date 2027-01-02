import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { searchKeys } from "@tokuly/core/search";
import {
  blockedTermNoteRule,
  blockedTermRule,
  SEARCH_NOTE_MAX,
  SEARCH_TERM_MAX,
} from "@tokuly/core/search/rules";
import { Ban, X } from "lucide-react";
import { toast } from "sonner";
import { UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { sentFields, showRefusal, useAppForm } from "#/components/ui/form";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { formatDateTime, Section } from "#/features/admin/console";
import { useTranslation } from "#/lib/use-translation";
import { searchAdminClient } from "../api";
import { staffErrorMessage } from "./error-message";

/**
 * Terms that keep a query out of trending and out of the typeahead's popular
 * completions. They do not hide search results: content is removed in its own
 * domain (or, for the moment, under "documents").
 */
export function BlockedTerms() {
  const { t, i18n } = useTranslation("search");
  const queryClient = useQueryClient();
  const list = useInfiniteQuery({
    queryKey: searchKeys.admin.blockedTerms,
    queryFn: ({ pageParam }) =>
      searchAdminClient().listBlockedTerms({ page: { cursor: pageParam, limit: 50 } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
  // What trends and completions show changes with the list.
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: searchKeys.admin.blockedTerms }),
      queryClient.invalidateQueries({ queryKey: searchKeys.trending }),
      queryClient.invalidateQueries({ queryKey: searchKeys.suggestions }),
    ]);
  const form = useAppForm({
    defaultValues: { term: "", note: "" },
    onSubmit: async ({ value, formApi }) => {
      const term = value.term.trim();
      try {
        const response = await searchAdminClient().addBlockedTerm({
          term,
          note: value.note.trim(),
        });
        toast.success(t("staff.blocked.added", { term: response.term?.term ?? term }));
      } catch (error) {
        return showRefusal(
          formApi,
          error,
          { TERM_INVALID: "term", NOTE_TOO_LONG: "note" },
          "search",
        );
      }
      sentFields(formApi, value, ["term", "note"]);
      await refresh();
    },
  });
  const remove = useMutation({
    mutationFn: (value: string) => searchAdminClient().removeBlockedTerm({ term: value }),
    onSuccess: (_response, value) => {
      toast.success(t("staff.blocked.removed", { term: value }));
      return refresh();
    },
    onError: (error) => toast.error(staffErrorMessage(error)),
  });
  const terms = list.data?.pages.flatMap((page) => page.terms) ?? [];

  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[22rem_minmax(0,1fr)]">
      <Section flush title={t("staff.blocked.addTitle")}>
        <form.AppForm>
          <form.Form className="flex flex-col gap-3 p-4">
            <p className="text-sm leading-relaxed text-ink-soft">{t("staff.blocked.lead")}</p>
            <form.AppField name="term" validators={{ onChange: blockedTermRule }}>
              {(field) => (
                <field.TextField
                  kind="verbatim"
                  namespace="search"
                  label={t("staff.blocked.term")}
                  maxLength={SEARCH_TERM_MAX}
                  autoComplete="off"
                />
              )}
            </form.AppField>
            <form.AppField name="note" validators={{ onChange: blockedTermNoteRule }}>
              {(field) => (
                <field.TextField
                  namespace="search"
                  label={t("staff.blocked.note")}
                  hint={t("staff.blocked.noteHint")}
                  maxLength={SEARCH_NOTE_MAX}
                  autoComplete="off"
                />
              )}
            </form.AppField>

            <form.Subscribe selector={(state) => state.values.term.trim() === ""}>
              {(empty) => (
                <form.SubmitButton disabled={empty} icon={<Ban className="size-4" />}>
                  {t("staff.blocked.add")}
                </form.SubmitButton>
              )}
            </form.Subscribe>
          </form.Form>
        </form.AppForm>
      </Section>
      <Section flush title={t("staff.blocked.listTitle")}>
        {notRead(list) ? (
          <NotRead
            query={list}
            namespace="search"
            loading={
              <div className="flex flex-col gap-2 p-4" aria-busy>
                <Skeleton className="h-12" />
                <Skeleton className="h-12" />
              </div>
            }
            compact
          />
        ) : terms.length === 0 ? (
          <EmptyState
            emoji="🕊️"
            title={t("staff.blocked.empty")}
            body={t("staff.blocked.emptyBody")}
          />
        ) : (
          <>
            <ul aria-label={t("staff.blocked.listTitle")} className="divide-y-2 divide-line">
              {terms.map((entry) => (
                <li key={entry.term}>
                  <Row
                    data-testid="blocked-term"
                    title={entry.term}
                    note={entry.note}
                    below={
                      <span className="flex min-w-0 items-center gap-1.5 text-xs text-ink-faint">
                        {entry.addedBy && (
                          <>
                            <Avatar user={entry.addedBy} size="xs" />
                            <span className="truncate">
                              <UserName user={entry.addedBy} link={false} />
                            </span>
                            <span aria-hidden>·</span>
                          </>
                        )}
                        <span className="shrink-0">
                          {formatDateTime(i18n.language, entry.createdAt)}
                        </span>
                      </span>
                    }
                  >
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={t("staff.blocked.remove", { term: entry.term })}
                      onClick={() => remove.mutate(entry.term)}
                      icon={<X className="size-4" />}
                      loading={remove.isPending && remove.variables === entry.term}
                    />
                  </Row>
                </li>
              ))}
            </ul>
            <LoadMore query={list} />
          </>
        )}
      </Section>
    </div>
  );
}
