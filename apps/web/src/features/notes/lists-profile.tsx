import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { listKeys, NO_PUBLIC_LISTS_EMOJI } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { Check, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { listClient, resetListTimeline, storeList, useLists } from "./lists-api";
import { ListCard } from "./lists-card";
import { LISTS_NS, ListEditor } from "./lists-editor";

/** "リストに追加" from a profile's more menu: puts the person on one or more of the viewer's lists. */
export function AddToListDialog({
  user,
  open,
  onOpenChange,
}: {
  user: common.UserSummary;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("notelists");
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("profile.addTitle", { name: nameOf({ user }) })}
      description={t("profile.addLead")}
    >
      {open && <ListChoices user={user} />}
    </Dialog>
  );
}

function ListChoices({ user }: { user: common.UserSummary }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("notelists");
  const queryClient = useQueryClient();
  const lists = useLists();
  const [creating, setCreating] = useState(false);
  const [added, setAdded] = useState<ReadonlySet<string>>(new Set());
  const add = useMutation({
    mutationFn: (listId: string) => listClient().addListMembers({ listId, userIds: [user.id] }),
    onSuccess: async (response, listId) => {
      setAdded((current) => new Set(current).add(listId));
      storeList(queryClient, response.list);
      say(NOTES_ANSWERS, "notelists:toast.added", { name: nameOf({ user }) });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: listKeys.members(listId) }),
        resetListTimeline(queryClient, listId),
      ]);
    },
    onError: (error) => toast.error(errorMessage(error, LISTS_NS)),
  });
  if (notRead(lists)) return <NotRead query={lists} compact loading={null} />;
  const rows = lists.data ?? [];
  return (
    <div className="flex flex-col gap-1">
      {rows.length === 0 ? (
        <EmptyState
          emoji="📋"
          title={t("profile.noLists")}
          action={
            <Button icon={<Plus className="size-4" />} onClick={() => setCreating(true)}>
              {t("profile.createFirst")}
            </Button>
          }
        />
      ) : (
        rows.map((list) => (
          <Row
            key={list.id}
            title={list.name}
            note={t("lists.members", { count: list.memberCount })}
          >
            {added.has(list.id) ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-3 py-1 text-xs font-bold text-ink-soft">
                <Check className="size-3.5" aria-hidden />
                {t("add.added")}
              </span>
            ) : (
              <Button
                size="sm"
                icon={<Plus className="size-4" />}
                disabled={add.isPending}
                aria-label={`${t("add.add")}: ${list.name}`}
                onClick={() => add.mutate(list.id)}
              >
                {t("add.add")}
              </Button>
            )}
          </Row>
        ))
      )}
      <ListEditor open={creating} onOpenChange={setCreating} />
    </div>
  );
}

/** A person's public lists, near the bottom of their profile. Renders nothing while they have none. */
export function ProfileLists({ user }: { user: common.UserSummary }) {
  const { t } = useTranslation("notelists");
  const lists = useLists(user.id);
  const shown = (lists.data ?? []).filter((list) => list.public);
  if (notRead(lists)) return <NotRead query={lists} loading={<Skeleton className="h-24" />} />;
  if (shown.length === 0)
    return <EmptyState emoji={NO_PUBLIC_LISTS_EMOJI} title={t("profile.noPublicLists")} />;
  return (
    <section data-testid="profile-lists" aria-label={t("profile.publicLists")}>
      <div className="flex flex-col gap-2">
        {shown.map((list) => (
          <ListCard key={list.id} list={list} />
        ))}
      </div>
    </section>
  );
}
