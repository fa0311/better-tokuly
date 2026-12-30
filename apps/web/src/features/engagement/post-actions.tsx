import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, geo } from "@tokuly/api";
import { deletable, type Offers, offers, type Said, type Surface } from "@tokuly/core/actions";
import { draftKey } from "@tokuly/core/drafts";
import { postSubject } from "@tokuly/core/engagement";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import { takeOffMap } from "@tokuly/core/happenings";
import type { PostRef } from "@tokuly/core/map";
import { momentReply } from "@tokuly/core/moments";
import { storyReply } from "@tokuly/core/stories";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { onDemand } from "#/components/on-demand";
import { useFriendReach } from "#/features/map/data";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { loadNow } from "#/lib/load-module";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useVisitSheet } from "#/lib/visit";
import { useMe } from "#/stores/session";
import type { ActionRuns } from "./action-tiles";
import { useBookmark, useEngagement } from "./api";
import { ReportDialog } from "./report-dialog";
import { useShareEntries } from "./sharing";

const AnswerDialog = onDemand(
  () => import("./answer-dialog").then((module) => module.AnswerDialog),
  "toast",
  "nothing",
);
const DeletePostDialog = onDemand(
  () => import("./delete-post").then((module) => module.DeletePostDialog),
  "toast",
  "nothing",
);
const CommentsSheet = onDemand(
  () => import("#/features/comments").then((module) => module.CommentsSheet),
  "toast",
  "nothing",
);

/** A post as far as its actions need it: a row of any list has this much. */
export interface PostAtHand {
  post: PostRef;
  author: common.UserSummary | undefined;
  /** Its own words, or "". */
  title: string;
  /** Its place in the directory, if it was at one. */
  placeId?: string;
  /** The ID of its `Where`, while the viewer's map shows it there. */
  whereId?: string;
  locked?: Said["post"]["locked"];
}

/**
 * What can be done with a post, for any surface that has only the post at hand (the map's card, a
 * moment's page): the slots of `@tokuly/core/actions`, what each does, and the dialogs they open,
 * to be rendered once beside them. Reacting is a control of its own on these (`PostReactions`).
 */
export function usePostActions(
  { post, author, title, placeId, whereId, locked }: PostAtHand,
  surface: Surface,
): { offers: Offers; runs: ActionRuns; dialogs: ReactNode } {
  const nameOf = useNameOf();
  const { t } = useTranslation(["map", "engagement"]);
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id;
  const { kind, id } = post;
  const subject = postSubject(kind, id);
  const { data } = useEngagement(kind === "moment" ? undefined : subject);
  const reach = useFriendReach(kind === "story" || kind === "moment" ? author?.id : undefined);
  const bookmark = useBookmark(subject);
  const share = useShareEntries(subject, { title });
  const [open, setOpen] = useState<"answer" | "delete" | "report">();
  const comments = useVisitSheet<true>(`comments of ${kind} ${id}`);
  const close = () => setOpen(undefined);
  const complain = (error: unknown) => toast.error(errorMessage(error, { namespace: "map" }));
  const takeOff = useMutation({
    mutationFn: () => takeOffMap(queryClient, () => api().service(geo.WhereService), whereId ?? ""),
    onSuccess: () => say(ENGAGEMENT_ANSWERS, "map:happenings.takenOff"),
    onError: complain,
  });

  return {
    offers: offers(
      "post",
      { ...post, onMap: Boolean(whereId), placeId, author: author && { handle: author.handle } },
      {
        mine: Boolean(myId) && author?.id === myId,
        // Where they are off, the sheet itself says so and still lists what is there.
        comments: true,
        saved: data?.bookmarked,
        whereId,
        locked,
        reach,
      },
      { surface, client: "web" },
    ),
    runs: {
      answer:
        kind === "note"
          ? () =>
              void loadNow(() => import("#/features/notes"))
                .then(({ answerNote }) => answerNote(id))
                .catch(complain)
          : () => setOpen("answer"),
      comments: () => comments.show(true),
      share: share.actions,
      save: () => void (data?.bookmarked ? bookmark.remove() : bookmark.save()),
      takeOff: () => {
        if (!takeOff.isPending) takeOff.mutate();
      },
      delete: () => setOpen("delete"),
      report: () => setOpen("report"),
    },
    dialogs: (
      <>
        {share.sheets}
        {open === "answer" && author && (
          <AnswerDialog
            to={author}
            draft={draftKey.passing(kind, id)}
            words={(text) =>
              kind === "moment"
                ? momentReply({ caption: title }, text)
                : storyReply({ title }, text)
            }
            onClose={close}
          />
        )}
        {comments.shown && (
          <CommentsSheet
            open
            subject={subject}
            place={comments.place}
            onOpenChange={() => comments.show(undefined)}
          />
        )}
        {open === "delete" && deletable(kind) && (
          <DeletePostDialog
            post={{ kind, id }}
            title={title || t("engagement:subjects.untitled")}
            onClose={close}
          />
        )}
        <ReportDialog
          subject={subject}
          open={open === "report"}
          onOpenChange={close}
          label={title || nameOf({ user: author })}
        />
      </>
    ),
  };
}
