import { useQuery } from "@tanstack/react-query";
import { postSubject } from "@tokuly/core/engagement";
import {
  type FoundPost,
  type Happening,
  momentOnMap,
  postIn,
  postListing,
} from "@tokuly/core/happenings";
import { type PostRef, postOnMapPath } from "@tokuly/core/map";
import { momentQueries, reactionBlocker } from "@tokuly/core/moments";
import { useEffect } from "react";
import { ActionTiles, ReactionBar } from "#/features/engagement";
import { usePostActions } from "#/features/engagement/post-actions";
import { ReactionPicker } from "#/features/moments/reactions";
import { StoryReactions } from "#/features/stories/reactions";
import { useTranslation } from "#/lib/use-translation";
import { MapSheet } from "../sheet";
import { useMapUi } from "../ui-store";
import { postClients } from "./find";
import { HappeningFace } from "./row";
import { useStanding } from "./standing";

/** The post as the map has it now; `null` once it is not on it any more, `undefined` until that is known. */
function usePostNow(post: PostRef): FoundPost | null | undefined {
  const moment = post.kind === "moment";
  const standing = useStanding();
  const listed = useQuery({ ...postListing(postClients, post), enabled: !moment });
  const taken = useQuery({
    ...momentQueries.moment(postClients.moments, post.id),
    enabled: moment,
  });
  if (moment) return taken.data && momentOnMap(taken.data);
  return listed.data && postIn(listed.data, post.id, standing);
}

/**
 * One post at its place on the map: what it is, reacting to it, and everything else that can be
 * done with it, in the model's order. A link to a post on the map opens this. When the post leaves
 * the map, the card does too.
 */
export function PostCard({ thing: handed, post }: { thing: Happening; post: PostRef }) {
  const { t } = useTranslation("map");
  const { stack, back, close } = useMapUi();
  const now = usePostNow(post);
  const thing = now?.thing ?? handed;
  const gone = now === null;
  useEffect(() => {
    if (gone) close();
  }, [gone, close]);
  // Its own words are in the line below.
  const kind = t(`happenings.kinds.${thing.kind}`);
  const { offers, runs, dialogs } = usePostActions(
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
    <MapSheet
      title={kind}
      address={postOnMapPath(post)}
      onBack={stack.length > 1 ? back : undefined}
      onClose={close}
      testId="post-card"
    >
      <HappeningFace thing={thing} />
      {offers.own.some(({ id }) => id === "react") && (
        <div className="min-h-11" data-testid="post-react">
          <PostReactions post={post} />
        </div>
      )}
      <div className="mt-2">
        <ActionTiles offers={offers} about={thing.title || kind} runs={runs} />
      </div>
      {dialogs}
    </MapSheet>
  );
}

/** Reacting, as each kind takes it: a story and a moment have services and faces of their own. */
function PostReactions({ post: { kind, id } }: { post: PostRef }) {
  const moment = useQuery({
    ...momentQueries.moment(postClients.moments, id),
    enabled: kind === "moment",
  }).data;
  if (kind === "story") return <StoryReactions storyId={id} />;
  if (kind === "moment")
    return moment && reactionBlocker(moment) === null ? <ReactionPicker moment={moment} /> : null;
  // A like has its own count where the post is shown; here is what the model calls reacting.
  return <ReactionBar subject={postSubject(kind, id)} like={false} />;
}
