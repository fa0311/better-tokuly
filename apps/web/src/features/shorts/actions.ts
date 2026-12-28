import { type QueryKey, useQueryClient } from "@tanstack/react-query";
import { engagement, type shorts } from "@tokuly/api";
import { SHORT_SHARE_TARGET, shortSubject } from "@tokuly/core/shorts";
import { toast } from "sonner";
import { type ShareWay, useEngagement, useReact } from "#/features/engagement";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import {
  feedClient,
  patchShortEverywhere,
  patchViewer,
  removeShortEverywhere,
  shortClient,
  shortKeys,
} from "./api";

/**
 * The like of a short. Likes belong to the engagement feature: its cache is
 * what every like button of the app reads, so a like made here shows there
 * and the other way round.
 */
export function useShortLike(short: shorts.Short) {
  const subject = shortSubject(short);
  const { data } = useEngagement(subject);
  const react = useReact(subject);
  const liked = data
    ? data.viewerReaction?.kind === engagement.ReactionKind.LIKE
    : (short.viewer?.liked ?? false);
  return {
    liked,
    count: data ? data.likeCount : Number(short.likeCount),
    comments: data ? data.commentCount : Number(short.commentCount),
    /** False while the short takes no likes (comments are off, or it is not published). */
    enabled: data?.interactionsEnabled ?? false,
    like: () => {
      if (!liked) void react({ kind: engagement.ReactionKind.LIKE, emoji: "" });
    },
    toggle: () => void react(liked ? undefined : { kind: engagement.ReactionKind.LIKE, emoji: "" }),
  };
}

/**
 * How a short's shares are recorded for `ShareAction`: shorts count their
 * own shares (ranking), and the server answers with the link to pass on.
 */
export function useShortShareRecord(short: shorts.Short): (way: ShareWay) => Promise<string> {
  const queryClient = useQueryClient();
  return async (way) => {
    const response = await shortClient().shareShort({
      shortId: short.id,
      target: SHORT_SHARE_TARGET[way],
    });
    patchShortEverywhere(queryClient, short.id, (current) => ({
      ...current,
      shareCount: response.shareCount,
    }));
    return response.url;
  };
}

/**
 * "Not interested": the short leaves every list at once, and the toast
 * offers to take it back, which puts the lists back as they were.
 */
export function useNotInterested(short: shorts.Short) {
  const { t } = useTranslation("shorts");
  const queryClient = useQueryClient();
  return async () => {
    const before: [QueryKey, unknown][] = queryClient.getQueriesData({ queryKey: shortKeys.all });
    // Marked on the short's own entry (a feed opened on it drops it), then gone from every list.
    patchViewer(queryClient, short.id, { notInterested: true });
    removeShortEverywhere(queryClient, short.id);
    const restore = () => {
      for (const [key, data] of before) queryClient.setQueryData(key, data);
    };
    try {
      await feedClient().markNotInterested({ shortId: short.id });
      toast.message(t("notInterested.done"), {
        action: {
          label: t("notInterested.undo"),
          onClick: () => {
            restore();
            feedClient()
              .undoNotInterested({ shortId: short.id })
              .catch((error: unknown) => {
                patchViewer(queryClient, short.id, { notInterested: true });
                removeShortEverywhere(queryClient, short.id);
                toast.error(errorMessage(error, { namespace: "shorts" }));
              });
          },
        },
      });
    } catch (error) {
      restore();
      toast.error(errorMessage(error, { namespace: "shorts" }));
    }
  };
}
