import { shorts, type video } from "@tokuly/api";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { NewLink } from "#/components/ui/new-button";
import { EmptyState } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import type { ChannelTab } from "#/features/video";
import { useTranslation } from "#/lib/use-translation";
import { useVisitState } from "#/lib/visit";
import { ShortList } from "./short-tile";

const { ChannelShortSort } = shorts;

/** The channel page's shorts: pinned ones first, then the newest; or the most viewed. */
function ChannelShorts({ channel }: { channel: video.Channel }) {
  const { t } = useTranslation("shorts");
  const [sort, setSort] = useVisitState<shorts.ChannelShortSort>(
    `channel shorts ${channel.summary?.id}`,
    ChannelShortSort.LATEST,
  );
  const handle = channel.summary?.handle ?? "";
  const own = channel.viewer?.isOwner ?? false;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <ChoiceChips
          label={t("channel.sortLabel")}
          value={sort}
          onChange={(next) => setSort(next)}
          options={[
            { value: ChannelShortSort.LATEST, label: t("channel.sort.latest") },
            { value: ChannelShortSort.POPULAR, label: t("channel.sort.popular") },
          ]}
        />
        {own && <NewLink to="/shorts/new">{t("channel.post")}</NewLink>}
      </div>
      <ShortList
        context={{ kind: "channel", key: handle }}
        options={{ sort }}
        empty={
          own ? <Nothing of="ownShorts" /> : <EmptyState emoji="⚡" title={t("channel.empty")} />
        }
      />
    </div>
  );
}

export default {
  id: "shorts",
  order: 20,
  label: "shorts:channel.tab",
  Component: ChannelShorts,
} satisfies ChannelTab;
