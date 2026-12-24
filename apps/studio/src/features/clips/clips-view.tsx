import { useTranslation } from "react-i18next";
import { ClipGrid } from "./clip-grid";

/** Every clip cut from the channel's streams and videos, by the streamer and by viewers. */
export function ClipsView({
  channelId,
  onOpen,
}: {
  channelId: string;
  onOpen(clipId: string): void;
}) {
  const { t } = useTranslation("live");
  return (
    <main className="min-h-0 flex-1 overflow-y-auto p-5" data-testid="clips-view">
      <h1 className="mb-4 text-xl font-black">{t("clip.listTitle")}</h1>
      <ClipGrid kind="channel" id={channelId} onOpen={onOpen}>
        <div className="rounded-card bg-surface px-6 py-12 text-center">
          <p className="font-black">{t("clip.emptyTitle")}</p>
          <p className="mt-1 text-sm text-ink-soft">{t("clip.emptyMineBody")}</p>
        </div>
      </ClipGrid>
    </main>
  );
}
