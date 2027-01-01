import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { social } from "@tokuly/api";
import { circleBg, circlesQuery } from "@tokuly/core/friends";
import { FRIENDS_ANSWERS } from "@tokuly/core/friends/answers";
import { GripVertical, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Row } from "#/components/ui/row";
import { Sortable } from "#/components/ui/sortable";
import { Nothing } from "#/features/create/nothing";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { CircleEditor } from "./circle-editor";
import { circleClient, circleKeys, isCloseFriends } from "./follow-data";
import { RowsSkeleton } from "./parts";

/** A part of the page of groups. The button that makes a new group is in the page's header. */
export interface GroupPartProps {
  creating: boolean;
  onCreating(creating: boolean): void;
}

const NS = { namespace: "circles" };

export const useCircles = () => useQuery(circlesQuery(circleClient));

/** The circle's bubble: the green star for close friends, its emoji (or initial) otherwise. */
export function CircleBadge({ circle, className }: { circle: social.Circle; className?: string }) {
  if (isCloseFriends(circle))
    return (
      <span
        className={cn(
          "sticker-sm grid size-11 shrink-0 place-items-center rounded-full bg-success text-[#17122b]",
          className,
        )}
        aria-hidden
      >
        <Star className="size-6 fill-current" />
      </span>
    );
  return (
    <span
      className={cn(
        "sticker-sm grid size-11 shrink-0 place-items-center rounded-full text-xl font-black text-[#17122b]",
        circleBg(circle.color),
        className,
      )}
      aria-hidden
    >
      {circle.emoji || [...circle.name][0] || "•"}
    </span>
  );
}

/** What a circle is called: close friends has the app's own words for it. */
export function useCircleName() {
  const { t } = useTranslation("circles");
  return (circle: social.Circle) => (isCloseFriends(circle) ? t("closeFriends") : circle.name);
}

/** The circles of the page of groups: 親しいともだち first, then the viewer's own lists, which can be dragged into a new order (by their grip) and deleted. */
export function CirclesPart({ creating, onCreating: setCreating }: GroupPartProps) {
  const { t } = useTranslation("circles");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const circles = useCircles();
  const nameOf = useCircleName();
  const [deleting, setDeleting] = useState<social.Circle>();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const closeFriends = circles.data?.find(isCloseFriends);
  const custom = circles.data?.filter((circle) => !isCloseFriends(circle)) ?? [];

  const reorder = useMutation({
    mutationFn: (next: social.Circle[]) =>
      circleClient().reorderCircles({ circleIds: next.map((circle) => circle.id) }),
    onMutate: (next) =>
      queryClient.setQueryData<social.Circle[]>(circleKeys.list, (data) =>
        data ? [...data.filter(isCloseFriends), ...next] : data,
      ),
    onSuccess: (response) => queryClient.setQueryData(circleKeys.list, response.circles),
    onError: (error) => {
      toast.error(errorMessage(error, NS));
      return queryClient.invalidateQueries({ queryKey: circleKeys.list });
    },
  });

  const remove = useMutation({
    mutationFn: (circle: social.Circle) => circleClient().deleteCircle({ circleId: circle.id }),
    onSuccess: (_, circle) => {
      say(FRIENDS_ANSWERS, "circles:toast.deleted", { name: circle.name });
      return queryClient.invalidateQueries({ queryKey: circleKeys.all });
    },
    onError: (error) => {
      toast.error(errorMessage(error, NS));
    },
  });

  return (
    <>
      <p className="mb-4 px-1 text-sm leading-relaxed text-ink-soft">{t("lead")}</p>
      {notRead(circles) ? (
        <NotRead query={circles} loading={<RowsSkeleton />} namespace={NS.namespace} />
      ) : (
        <div className="flex flex-col gap-6">
          {closeFriends && (
            <Row
              card
              link={{ to: "/circles/$circleId", params: { circleId: closeFriends.id } }}
              data-testid="circle-row"
              leading={<CircleBadge circle={closeFriends} />}
              title={t("closeFriends")}
              note={t("members", { count: closeFriends.memberCount })}
            />
          )}
          <section>
            <Heading level={4} className="px-3 pb-1">
              {t("custom")}
            </Heading>
            {custom.length === 0 ? (
              <Nothing of="circles" runs={{ circle: () => setCreating(true) }} />
            ) : (
              <Sortable
                items={custom}
                getKey={(circle) => circle.id}
                onReorder={(next) => reorder.mutate(next)}
                disabled={reorder.isPending}
                className="flex flex-col gap-2"
              >
                {(circle, { grip }) => (
                  // The grip beside the row, never in its link: letting go of it would open the circle.
                  <div
                    className="sticker flex items-center rounded-card bg-surface py-1.5 ps-2"
                    data-testid="circle-row"
                  >
                    <Button
                      {...grip}
                      size="icon-sm"
                      variant="ghost"
                      aria-label={t("move", { name: circle.name })}
                      className="cursor-grab text-ink-faint"
                    >
                      <GripVertical className="size-5" />
                    </Button>
                    <Row
                      className="min-w-0 flex-1"
                      link={{ to: "/circles/$circleId", params: { circleId: circle.id } }}
                      leading={<CircleBadge circle={circle} />}
                      title={nameOf(circle)}
                      note={t("members", { count: circle.memberCount })}
                    >
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={t("delete", { name: circle.name })}
                        onClick={() => {
                          setDeleting(circle);
                          setConfirmOpen(true);
                        }}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </Row>
                  </div>
                )}
              </Sortable>
            )}
          </section>
        </div>
      )}
      <CircleEditor
        open={creating}
        onOpenChange={setCreating}
        // To put people in it, as a new note list opens.
        onSaved={({ id }) => void navigate({ to: "/circles/$circleId", params: { circleId: id } })}
      />
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t("deleteConfirm.title", { name: deleting?.name ?? "" })}
        description={t("deleteConfirm.body")}
        confirmLabel={t("deleteConfirm.confirm")}
        danger
        send={async () => deleting && remove.mutateAsync(deleting)}
      />
    </>
  );
}
