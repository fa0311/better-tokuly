import { useLocalized, useQuestProfile } from "./api";
import { LevelPill, TitlePill } from "./parts";

/**
 * A person's level, small enough to sit next to their name. Nothing while it
 * loads, and nothing for someone who keeps their progress off their profile.
 */
export function LevelChip({ userId, className }: { userId: string; className?: string }) {
  const { data } = useQuestProfile(userId);
  if (!data || data.hidden || data.level <= 0) return null;
  return <LevelPill level={data.level} className={className} />;
}

/** The title (称号) a person wears, as a small label; nothing when they wear none. */
export function TitleBadge({ userId, className }: { userId: string; className?: string }) {
  const text = useLocalized();
  const { data } = useQuestProfile(userId);
  const title = data && !data.hidden ? text(data.title?.text) : "";
  if (!title) return null;
  return <TitlePill title={title} className={className} />;
}
