import type { video } from "@tokuly/api";
import { PartyPopper } from "lucide-react";
import type { ReactNode } from "react";
import { UserFace, UserName } from "#/components/identity";
import { IconTile } from "#/components/ui/icon-tile";
import { OfflineInstead } from "#/components/ui/offline-line";
import { BarTitle, PageHeader, useDefaultBack } from "#/components/ui/page";
import { Scroller } from "#/components/ui/scroller";
import { Tabs } from "#/components/ui/tabs";
import { cn } from "#/lib/cn";
import { useHeadOfPage, useRoomUnderHead } from "#/lib/under-bar";
import { useTranslation } from "#/lib/use-translation";
import { Thumbnail } from "../video-card";

/** A line of text that has nothing to say yet is as high as one that has. */
const LINE = "\u00a0";

/**
 * How the page of a watch party is laid out from its first frame to its last, while it is read, before somebody
 * joins, in the room and after it: the small player of a call has its place under `head`, wherever they are in it.
 */
export function PartyFrame({
  testId,
  standalone = false,
  item,
  title = item?.title,
  count,
  actions,
  stage,
  head,
  children,
}: {
  testId: string;
  /** Shown without the app's navigation around it (the guest page). */
  standalone?: boolean;
  /** What is playing. */
  item?: video.VideoSummary;
  /** What it is called, where that is not the video's to say. */
  title?: string;
  /** How many are in it. */
  count?: string;
  actions?: ReactNode;
  /** The picture, 16:9 and as wide as the page; the video's own without one. */
  stage?: ReactNode;
  /** The room's tabs; before and after it `InTabsPlace`. */
  head?: ReactNode;
  /** What fills the rest: the chat and its field, the way in. */
  children: ReactNode;
}) {
  const { t } = useTranslation("video");
  const back = useDefaultBack();
  const ref = useHeadOfPage<HTMLDivElement>();
  return (
    <div className="flex h-full flex-col lg:flex-row" data-testid={testId}>
      <Scroller className="flex h-auto min-w-0 flex-col overflow-visible lg:h-full lg:flex-1 lg:overflow-y-auto">
        <PageHeader
          sticky={false}
          width="full"
          back={back ?? false}
          heading={
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <IconTile
                look="raised"
                tint="bg-pink text-white"
                size="sm"
                className="hidden sm:grid"
              >
                <PartyPopper />
              </IconTile>
              <div className="min-w-0 flex-1">
                <BarTitle>{t("party.title")}</BarTitle>
                <OfflineInstead>
                  <span
                    className="block truncate text-xs font-bold text-ink-soft"
                    data-testid="party-count"
                  >
                    {count ?? LINE}
                  </span>
                </OfflineInstead>
              </div>
            </div>
          }
          actions={actions}
        />
        <div className="relative lg:px-4">
          {stage ?? (
            <div className="grid aspect-video w-full overflow-hidden bg-black lg:rounded-card">
              {item && <Thumbnail video={item} sizes={800} className="rounded-none" />}
            </div>
          )}
        </div>
        <div className="hidden items-center gap-3 px-4 py-3 lg:flex">
          {/* Own layout, not UserRow or UserByline: the room leads with the video; its channel is a line beside the player. */}
          {item?.channel && <UserFace channel={item.channel} besideName size="md" />}
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-black">{title}</p>
            <p className="truncate text-sm text-ink-soft">
              <UserName channel={item?.channel} />
            </p>
          </div>
        </div>
        <p className="truncate px-4 py-2 text-sm font-black lg:hidden">{title || LINE}</p>
      </Scroller>
      <aside
        className={cn(
          "flex min-h-0 flex-1 flex-col border-line lg:w-96 lg:flex-none lg:border-l-2",
          !standalone && "pb-24 md:pb-0",
        )}
      >
        <div ref={ref} className="px-3 pt-1 pb-2 lg:pt-3">
          {head ?? <InTabsPlace />}
        </div>
        {children}
      </aside>
    </div>
  );
}

/** A line where the room has its tabs, in as much room as they take. */
export function InTabsPlace({ children }: { children?: ReactNode }) {
  return (
    <div className="grid items-center *:col-start-1 *:row-start-1 *:min-w-0">
      <div className="invisible" aria-hidden>
        <Tabs value="" onChange={() => {}} items={[{ value: "", label: LINE }]} />
      </div>
      {children}
    </div>
  );
}

/** What is said or asked under the head of a party one is not in. */
export function PartyWords({ children }: { children: ReactNode }) {
  const under = useRoomUnderHead();
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4" style={{ paddingTop: 8 + under }}>
      {children}
    </div>
  );
}
