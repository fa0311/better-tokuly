import { useNavigate } from "@tanstack/react-router";
import type { common, shorts } from "@tokuly/api";
import { shortSubject } from "@tokuly/core/shorts";
import { BarChart3, Columns2, EyeOff, Layers, Pencil, Shuffle } from "lucide-react";
import { useState } from "react";
import { useHandleOf, useNameOf } from "#/components/identity";
import type { MenuAction } from "#/components/ui/menu";
import {
  CommentAction,
  ContentActions,
  LikeAction,
  MoreAction,
  SaveAction,
  ShareAction,
  useSubjectLive,
} from "#/features/engagement";
import { useTranslation } from "#/lib/use-translation";
import { useNotInterested, useSaveShort, useShortShareRecord } from "../actions";
import { RemixesDialog } from "../remixes-dialog";

/** Keeps the short's counts live while it is the one on screen. */
function LiveCounts({ short }: { short: shorts.Short }) {
  useSubjectLive(shortSubject(short));
  return null;
}

/**
 * The column of actions on a short, the shared set over the video: like,
 * comments, share, save and the menu ("not interested", remix; edit and
 * numbers for its owner; report).
 */
export function ActionRail({
  short,
  active,
  className,
}: {
  short: shorts.Short;
  /** The short is the one on screen. */
  active: boolean;
  className?: string;
}) {
  const nameOf = useNameOf();
  const handleOf = useHandleOf();
  const { t } = useTranslation("shorts");
  const navigate = useNavigate();
  const subject = shortSubject(short);
  const save = useSaveShort(short);
  const record = useShortShareRecord(short);
  const notInterested = useNotInterested(short);
  const [remixesOpen, setRemixesOpen] = useState(false);
  const own = short.viewer?.isOwner ?? false;
  const channel = short.channel;

  const remix = (kind: "remix" | "duet") =>
    void navigate({ to: "/shorts/new", search: { remix: short.shortId, kind } });
  const moreActions: MenuAction[] = [
    ...(own
      ? [
          {
            label: t("menu.edit"),
            icon: <Pencil />,
            onSelect: () =>
              void navigate({ to: "/shorts/studio/$shortId", params: { shortId: short.shortId } }),
          },
          {
            label: t("menu.analytics"),
            icon: <BarChart3 />,
            onSelect: () =>
              void navigate({ to: "/shorts/studio/analytics", search: { short: short.shortId } }),
          },
        ]
      : [
          {
            label: t("menu.notInterested"),
            icon: <EyeOff />,
            onSelect: () => void notInterested(),
          },
        ]),
    ...(short.allowRemix || own
      ? [{ label: t("menu.remix"), icon: <Shuffle />, onSelect: () => remix("remix") }]
      : []),
    ...(short.allowDuet || own
      ? [{ label: t("menu.duet"), icon: <Columns2 />, onSelect: () => remix("duet") }]
      : []),
    ...(short.remixCount > 0n
      ? [
          {
            label: t("menu.remixes", { count: Number(short.remixCount) }),
            icon: <Layers />,
            onSelect: () => setRemixesOpen(true),
          },
        ]
      : []),
  ];

  return (
    <ContentActions layout="rail" onMedia className={className}>
      {active && <LiveCounts short={short} />}
      <LikeAction subject={subject} data-testid="short-like" />
      <CommentAction
        subject={subject}
        off={!short.commentsEnabled}
        subjectAuthor={channel ? ({ channel } as common.Author) : undefined}
        defaultChannelId={own ? channel?.id : undefined}
        data-testid="short-comments"
      />
      <ShareAction
        subject={subject}
        title={short.caption || nameOf({ channel })}
        record={record}
        count={Number(short.shareCount)}
        showCount
      />
      <SaveAction
        subject={subject}
        own={{
          saved: save.saved,
          count: Number(short.saveCount),
          onChange: () => save.toggle(),
        }}
        showCount
        data-testid="short-save"
      />
      <MoreAction
        subject={subject}
        actions={moreActions}
        label={short.caption || handleOf({ channel })}
        report={!own}
      />
      {remixesOpen && <RemixesDialog short={short} onClose={() => setRemixesOpen(false)} />}
    </ContentActions>
  );
}
