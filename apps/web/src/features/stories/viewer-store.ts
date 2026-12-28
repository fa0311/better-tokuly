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
  /** Which reel plays first… */
  reelIndex: number;
  /** …and from which of its posts (by ID; default: the first one not watched yet). */
  postId?: string;
  /** Called when the viewer closes (a deep link page goes back to where it came from). */
  onClose?: () => void;
  /** People whose posts must no longer play (a friendship ended, a block went up) while the viewer is open. */
  removedUserIds: ReadonlySet<string>;
}

const NOBODY: ReadonlySet<string> = new Set();

/** The one story viewer of the app: the tray, a profile ring, a highlight or a link opens it through `openStoryViewer`. */
export const useStoryViewer = create<ViewerStore>(() => ({
  reels: null,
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
  useStoryViewer.setState({
    reels: playable,
    reelIndex: Math.max(0, playable.indexOf(wanted!)),
    postId: options.postId,
    onClose: options.onClose,
    removedUserIds: NOBODY,
  });
}

export function closeStoryViewer(): void {
  const { onClose } = useStoryViewer.getState();
  useStoryViewer.setState({
    reels: null,
    reelIndex: 0,
    postId: undefined,
    onClose: undefined,
    removedUserIds: NOBODY,
  });
  onClose?.();
}

/** Takes a person's reels out of an open viewer: it closes if it is showing one of them and skips them otherwise. */
export function dropFromStoryViewer(userId: string): void {
  const { reels, removedUserIds } = useStoryViewer.getState();
  if (reels?.some((reel) => reel.user?.id === userId))
    useStoryViewer.setState({ removedUserIds: new Set(removedUserIds).add(userId) });
}
