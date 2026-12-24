import { useQuery } from "@tanstack/react-query";
import { postSubject } from "@tokuly/core/engagement";
import {
  type FoundPost,
  type Happening,
  momentOnMap,
  postIn,
  postListing,
} from "@tokuly/core/happenings";
import type { PostRef } from "@tokuly/core/map";
import { reactionBlocker } from "@tokuly/core/moments";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { ActionTiles } from "#/features/engagement/action-tiles";
import { usePostActions } from "#/features/engagement/post-actions";
import { ReactionBar } from "#/features/engagement/reactions";
import { useMoment } from "#/features/moments/data";
import { MomentReactionPicker } from "#/features/moments/reactions";
import { StoryReactions } from "#/features/stories/reactions";
import { postClients } from "./find";
import { HappeningFace } from "./row";
import { useStanding } from "./standing";

/** The post as the map has it now; `null` once it is not on it any more, `undefined` until that is known. */
function usePostNow(post: PostRef): FoundPost | null | undefined {
  const moment = post.kind === "moment";
  const standing = useStanding();
  const listed = useQuery({ ...postListing(postClients, post), enabled: !moment });
  const taken = useMoment(moment ? post.id : "");
  if (moment) return taken.data && momentOnMap(taken.data);
  return listed.data && postIn(listed.data, post.id, standing);
}

/**
 * One post at its place on the map, as the web's: what it is, reacting to it, and everything else
 * that can be done with it, in the model's order. A link to a post on the map opens this. When the
 * post leaves the map, the card does too.
 */
export function PostCard({
  thing: handed,
  post,
  onGone,
}: {
  thing: Happening;
  post: PostRef;
  onGone(): void;
}) {
  const { t } = useTranslation("map");
  const now = usePostNow(post);
  const thing = now?.thing ?? handed;
  const gone = now === null;
  useEffect(() => {
    if (gone) onGone();
  }, [gone, onGone]);
  const { offers, runs, sheets } = usePostActions(
    {
      post,
      author: thing.user,
      title: thing.title,
      placeId: thing.where?.placeId,
      whereId: thing.where?.id,
    },
    "mapCard",
  );
  return (
    <View testID="post-card" className="gap-2">
      <HappeningFace thing={thing} />
      {offers.own.some(({ id }) => id === "react") && (
        <View testID="post-reactions" className="min-h-12">
          <PostReactions post={post} />
        </View>
      )}
      <ActionTiles
        offers={offers}
        about={thing.title || t(`happenings.kinds.${thing.kind}`)}
        runs={runs}
      />
      {sheets}
    </View>
  );
}

/** Reacting, as each kind takes it: a story and a moment have services and faces of their own. */
function PostReactions({ post: { kind, id } }: { post: PostRef }) {
  const moment = useMoment(kind === "moment" ? id : "").data;
  if (kind === "story") return <StoryReactions storyId={id} />;
  if (kind === "moment")
    return moment && reactionBlocker(moment) === null ? (
      <MomentReactionPicker moment={moment} />
    ) : null;
  // A like has its own count where the post is shown; here is what the model calls reacting.
  return <ReactionBar subject={postSubject(kind, id)} like={false} testID="post" />;
}
