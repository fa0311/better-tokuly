import { type QueryKey, useMutation, useQueryClient } from "@tanstack/react-query";
import { engagement, shorts } from "@tokuly/api";
import { shortSubject } from "@tokuly/core/shorts";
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

const { ShareTarget } = shorts;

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

/** Saves a short to the viewer's private list, or takes it out; shown at once. */
export function useSaveShort(short: shorts.Short) {
  const { t } = useTranslation("shorts");
  const queryClient = useQueryClient();
  const saved = short.viewer?.saved ?? false;
  const mutation = useMutation({
    mutationFn: async (save: boolean): Promise<bigint> =>
      (
        await (save
          ? shortClient().saveShort({ shortId: short.id })
          : shortClient().unsaveShort({ shortId: short.id }))
      ).saveCount,
    onMutate: (save) => {
      const before = { saved, saveCount: short.saveCount };
      patchViewer(
        queryClient,
        short.id,
        { saved: save },
        { saveCount: short.saveCount + (save ? 1n : short.saveCount > 0n ? -1n : 0n) },
      );
      return before;
    },
    onSuccess: (saveCount, save) => {
      patchViewer(queryClient, short.id, { saved: save }, { saveCount });
      void queryClient.invalidateQueries({ queryKey: ["shorts", "list", "saved"] });
      if (save) toast.success(t("save.done"));
    },
    onError: (error, _save, before) => {
      if (before)
        patchViewer(
          queryClient,
          short.id,
          { saved: before.saved },
          { saveCount: before.saveCount },
        );
      toast.error(errorMessage(error, { namespace: "shorts" }));
    },
  });
  return { saved, toggle: () => mutation.mutate(!saved) };
}

/**
 * How a short's shares are recorded for `ShareAction`: shorts count their
 * own shares (ranking), and the server answers with the link to pass on.
 */
export function useShortShareRecord(short: shorts.Short): (way: ShareWay) => Promise<string> {
  const queryClient = useQueryClient();
  return async (way) => {
    const target =
      way === "chat"
        ? ShareTarget.CHAT
        : way === "copy" || way === "embed"
          ? ShareTarget.COPY_LINK
          : way === "note"
            ? ShareTarget.NOTE
            : ShareTarget.SYSTEM;
    const response = await shortClient().shareShort({ shortId: short.id, target });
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
