import type { common, notes } from "@tokuly/api";
import { type DayPost, daySegments } from "@tokuly/core/stories/segments";
import { create } from "zustand";

/** What one person posted (their day, or the stories of one highlight), in the order it plays. */
export interface ViewerReel {
  user: common.UserSummary | undefined;
  posts: DayPost[];
  /** Set when the reel is a highlight: its title is shown, and its owner can edit it from the viewer. */
  highlight?: notes.Highlight;
}

interface ViewerStore {
  reels: ViewerReel[] | null;
  /** Counts what was opened: what is opened over something that plays starts from its own beginning. */
  opening: number;
  /** Which reel plays first… */
  reelIndex: number;
  /** …and from which of its posts (by ID; default: the first one not watched yet). */
  postId?: string;
  /** Called when the viewer closes (a deep link page goes back to where it came from). */
  onClose?: () => void;
  /** People whose posts must no longer play (a friendship ended, a block went up), until their posts are read again. */
  removedUserIds: ReadonlySet<string>;
}

/** Where the viewer was left for another page (`useVisitMemory`), to go on there after back. */
export interface LeftStory {
  /** The piece on the stage (`DaySegment.key`). */
  piece: string;
  /** What was playing, and whose; nothing where the page itself opens the viewer (`/stories/<id>`). */
  playing?: { reels: ViewerReel[]; reelIndex: number };
}

const NOBODY: ReadonlySet<string> = new Set();

/** The one story viewer of the app: the tray, a profile ring, a highlight or a link opens it through `openStoryViewer`. */
export const useStoryViewer = create<ViewerStore>(() => ({
  reels: null,
  opening: 0,
  reelIndex: 0,
  removedUserIds: NOBODY,
}));

export function openStoryViewer(
  reels: ViewerReel[],
  options: { reelIndex?: number; postId?: string; onClose?: () => void } = {},
): void {
  const playable = reels.filter((reel) => daySegments(reel.posts).length > 0);
  if (playable.length === 0) return;
  const wanted = reels[options.reelIndex ?? 0];
  // Read again, so theirs to play.
  const removedUserIds = new Set(useStoryViewer.getState().removedUserIds);
  for (const { user } of reels) removedUserIds.delete(user?.id ?? "");
  useStoryViewer.setState({
    reels: playable,
    opening: useStoryViewer.getState().opening + 1,
    reelIndex: Math.max(0, playable.indexOf(wanted!)),
    postId: options.postId,
    onClose: options.onClose,
    removedUserIds,
  });
}

/** Opens it with what was playing when the page was left from it, without those who have gone since. */
export function returnToStories({ reels, reelIndex }: NonNullable<LeftStory["playing"]>): void {
  const { reels: open, removedUserIds } = useStoryViewer.getState();
  if (open || removedUserIds.has(reels[reelIndex]?.user?.id ?? "")) return;
  useStoryViewer.setState({ reels, reelIndex, postId: undefined, onClose: undefined });
}

/** Closes it for a page opened from it: that page comes, whatever closing it would lead to. */
export function leaveStoryViewer(): void {
  useStoryViewer.setState({ onClose: undefined });
  closeStoryViewer();
}

export function closeStoryViewer(): void {
  const { onClose } = useStoryViewer.getState();
  useStoryViewer.setState({
    reels: null,
    reelIndex: 0,
    postId: undefined,
    onClose: undefined,
  });
  onClose?.();
}

/** Takes a person's reels out of the viewer: open, it closes if it is showing one of them and skips them otherwise. */
export function dropFromStoryViewer(userId: string): void {
  const { removedUserIds } = useStoryViewer.getState();
  useStoryViewer.setState({ removedUserIds: new Set(removedUserIds).add(userId) });
}
