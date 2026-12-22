import { create } from "@bufbuild/protobuf";
import { live } from "@tokuly/api";
import { useTranslation } from "#/lib/use-translation";
import { useGiftTiers } from "../api";
import { AlertWidget, ChatBoxWidget, GoalWidget, PollWidget } from "./widgets";

const { AlertKind, ChatMessageKind, ChatRole } = live;

/** What a widget shows in the preview: made-up chat, a sample alert, a goal half reached, a poll under way. */
export function SampleWidget({ settings }: { settings: live.OverlaySettings }) {
  const { t } = useTranslation("live");
  const tiers = useGiftTiers().data?.tiers ?? [];
  const widget = settings.widget;
  if (widget.case === "alertBox")
    return (
      <AlertWidget
        settings={widget.value}
        alert={create(live.AlertSchema, {
          kind: AlertKind.GIFT,
          name: t("overlays.sample.name"),
          coins: 500n,
          tier: 5,
          message: t("overlays.sample.giftMessage"),
          test: true,
        })}
      />
    );
  if (widget.case === "goal")
    return (
      <GoalWidget
        settings={widget.value}
        goal={create(live.GoalProgressSchema, {
          kind: widget.value.kind,
          title: widget.value.title,
          current: widget.value.target / 2n,
          target: widget.value.target,
        })}
      />
    );
  if (widget.case === "poll")
    return (
      <PollWidget
        settings={widget.value}
        poll={create(live.PollSchema, {
          id: "sample",
          question: t("overlays.sample.question"),
          options: [
            { text: t("overlays.sample.optionA"), voteCount: 12n },
            { text: t("overlays.sample.optionB"), voteCount: 7n },
          ],
          totalVotes: 19n,
        })}
      />
    );
  const line = (id: string, name: string, text: string, role = ChatRole.VIEWER) =>
    create(live.ChatMessageSchema, {
      id,
      kind: ChatMessageKind.TEXT,
      role,
      text,
      author: { user: { id, displayName: name } },
      offsetMs: BigInt(id.length),
    });
  return (
    <ChatBoxWidget
      tiers={tiers}
      settings={widget.case === "chatBox" ? widget.value : undefined}
      messages={[
        line("a", t("overlays.sample.name"), t("overlays.sample.chatA")),
        line("bb", t("overlays.sample.moderator"), t("overlays.sample.chatB"), ChatRole.MODERATOR),
        create(live.ChatMessageSchema, {
          id: "ccc",
          kind: ChatMessageKind.GIFT,
          text: t("overlays.sample.giftMessage"),
          author: { user: { id: "ccc", displayName: t("overlays.sample.name") } },
          gift: { coins: 500n, tier: 5 },
          offsetMs: 3n,
        }),
      ]}
    />
  );
}
