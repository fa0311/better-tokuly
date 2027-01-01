import { useQueryClient } from "@tanstack/react-query";
import { type common, geo } from "@tokuly/api";
import { deletable, type Offers, offers, type Said, type Surface } from "@tokuly/core/actions";
import { draftKey } from "@tokuly/core/drafts";
import { postSubject } from "@tokuly/core/engagement";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import { takeOffMap } from "@tokuly/core/happenings";
import type { PostRef } from "@tokuly/core/map";
import { momentReply } from "@tokuly/core/moments";
import { storyReply } from "@tokuly/core/stories";
import { router } from "expo-router";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNameOf } from "#/components/identity";
import { toast } from "#/components/toast";
import { CommentsSheet } from "#/features/comments";
import { useFriendReach } from "#/features/map/data";
import { composeHref } from "#/features/notes/compose-href";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import type { ActionRuns } from "./action-tiles";
import { AnswerSheet } from "./answer-sheet";
import { useBookmark } from "./bookmarks";
import { useEngagement } from "./data";
import { useDeletePost } from "./delete-post";
import { ReportSheet } from "./report-sheet";
import { useShareSheet } from "./share-sheet";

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
 * moment's page), as the web's: the slots of `@tokuly/core/actions`, what each does, and the sheets
 * they open, to be rendered once beside them. Reacting is a control of its own on these
 * (`PostReactions` of the map).
 */
export function usePostActions(
  { post, author, title, placeId, whereId, locked }: PostAtHand,
  surface: Surface,
): { offers: Offers; runs: ActionRuns; sheets: ReactNode } {
  const { t } = useTranslation(["map", "engagement"]);
  const nameOf = useNameOf();
  const myId = useMe()?.user?.id;
  const { kind, id } = post;
  const subject = postSubject(kind, id);
  const { data } = useEngagement(subject, kind !== "moment");
  const reach = useFriendReach(kind === "story" || kind === "moment" ? author?.id : undefined);
  const bookmark = useBookmark(subject);
  const share = useShareSheet(subject, { title });
  const askDelete = useDeletePost();
  const [open, setOpen] = useState<"answer" | "comments" | "report">();
  const close = () => setOpen(undefined);
  const takeOff = useTakeOff();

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
      { surface, client: "app" },
    ),
    runs: {
      answer: () =>
        kind === "note" ? router.push(composeHref({ replyTo: id })) : setOpen("answer"),
      comments: () => setOpen("comments"),
      share: share.open,
      save: () => void (data?.bookmarked ? bookmark.remove() : bookmark.save()),
      takeOff: () => void takeOff(whereId),
      delete: () => {
        if (deletable(kind)) askDelete(kind, id, title || t("engagement:subjects.untitled"));
      },
      report: () => setOpen("report"),
    },
    sheets: (
      <>
        {share.sheet}
        <AnswerSheet
          to={author}
          draft={draftKey.passing(kind, id)}
          words={(text) =>
            kind === "moment" ? momentReply({ caption: title }, text) : storyReply({ title }, text)
          }
          visible={open === "answer"}
          onClose={close}
        />
        <CommentsSheet
          subject={subject}
          subjectAuthor={{ user: author }}
          visible={open === "comments"}
          onClose={close}
        />
        <ReportSheet
          subject={open === "report" ? subject : null}
          label={title || nameOf({ user: author })}
          onClose={close}
        />
      </>
    ),
  };
}

/** Takes one of the viewer's own things off everybody's map, by its `Where`; the thing itself stays. */
export function useTakeOff(): (whereId: string | undefined) => Promise<void> {
  const queryClient = useQueryClient();
  return async (whereId = "") => {
    try {
      const done = await asAccount(async ({ api }) => {
        await takeOffMap(queryClient, () => api.service(geo.WhereService), whereId);
        return true;
      });
      if (done) say(ENGAGEMENT_ANSWERS, "map:happenings.takenOff");
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "map" }));
    }
  };
}
