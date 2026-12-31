import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { ask } from "@tokuly/api";
import { askKeys } from "@tokuly/core/ask";
import { Flame, Inbox, MessagesSquare, Send, Settings, Share2, Sparkles, Vote } from "lucide-react";
import { type ComponentType, useState } from "react";
import { CountBadge } from "#/components/ui/badge";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { SteadyText } from "#/components/ui/steady-text";
import { SwitchRow } from "#/components/ui/switch";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import {
  boxClient,
  useBox,
  useFlameSummary,
  useFriendPrompts,
  useInboxCounts,
  useSettings,
} from "./api";
import { toastError } from "./parts";
import { PromptCard } from "./prompt-card";
import { BoxShareSheet } from "./share-sheet";

/** `/ask`: the viewer's own question box and the doors to everything around it. */
export function HubScreen() {
  const { t } = useTranslation("ask");
  const queryClient = useQueryClient();
  const me = useMe();
  const settings = useSettings();
  const countsRead = useInboxCounts();
  const counts = countsRead.data;
  const flamesRead = useFlameSummary();
  const flames = flamesRead.data;
  const friendPrompts = useFriendPrompts();
  const myBox = useBox(me?.user?.id);
  const [sharing, setSharing] = useState(false);
  const handle = me?.user?.handle ?? "";
  const open = settings.data?.boxOpen ?? false;

  const setOpen = useMutation({
    mutationFn: async (boxOpen: boolean) =>
      (await boxClient().updateSettings({ boxOpen })).settings!,
    onMutate: (boxOpen) =>
      queryClient.setQueryData<ask.Settings>(askKeys.settings, (known) =>
        known ? { ...known, boxOpen } : known,
      ),
    onSuccess: (saved) => queryClient.setQueryData(askKeys.settings, saved),
    onError: (error) => {
      toastError(error);
      void queryClient.invalidateQueries({ queryKey: askKeys.settings });
    },
  });
  const prompts = friendPrompts.data?.pages.flatMap((page) => page.prompts).slice(0, 3) ?? [];

  return (
    <Page title={t("tile")} wide back="/me">
      <div className="grid grid-cols-1 items-start gap-x-8 gap-y-5 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <section className="sticker rounded-card bg-surface p-4" data-testid="my-box">
          <div className="flex items-center gap-2 px-1">
            <Heading level={3} oneLine className="flex-1">
              {t("hub.myBox")}
            </Heading>
            {settings.data && (
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-xs font-black",
                  open ? "bg-lime text-[#17122b]" : "bg-surface-3 text-ink-soft",
                )}
                data-testid="box-state"
              >
                {open ? t("hub.open") : t("hub.closed")}
              </span>
            )}
          </div>
          {notRead(settings) ? (
            <NotRead
              query={settings}
              compact
              // The words a new box shows (it starts closed): an open one has a question of its own.
              loading={
                <Held>
                  <Skeleton className="mt-3 border-2 border-transparent px-4 py-3 text-lg leading-snug font-black">
                    💌 {t("settings.promptPlaceholder")}
                  </Skeleton>
                  <Skeleton className="mt-3 px-1 text-sm font-bold">{t("hub.closedLead")}</Skeleton>
                </Held>
              }
            />
          ) : (
            <>
              <p
                className={cn(
                  "sticker-sm mt-3 rounded-2xl px-4 py-3 text-lg leading-snug font-black break-words",
                  open ? "bg-sun text-[#17122b]" : "bg-surface-2 text-ink-soft",
                )}
              >
                <span aria-hidden className="mr-1.5">
                  💌
                </span>
                {settings.data?.boxPrompt || t("settings.promptPlaceholder")}
              </p>
              <p className="mt-3 px-1 text-sm font-bold text-ink-soft">
                <SteadyText others={[t("hub.closedLead"), t("share.lead")]}>
                  {open ? t("share.lead") : t("hub.closedLead")}
                </SteadyText>
              </p>
            </>
          )}
          <div className="mt-2">
            <SwitchRow
              label={t("hub.openSwitch")}
              hint={t("hub.openHint")}
              checked={open}
              disabled={!settings.data}
              onChange={(next) => setOpen.mutate(next)}
            />
          </div>
          <div className="mt-2 flex gap-2">
            {/* A closed box is not shared: nobody could ask it anything. */}
            {open ? (
              <Button
                className="flex-1"
                icon={<Share2 className="size-4" />}
                onClick={() => setSharing(true)}
              >
                {t("hub.share")}
              </Button>
            ) : (
              <Button
                className="flex-1"
                data-testid="ask-start"
                disabled={!settings.data}
                loading={setOpen.isPending}
                onClick={() => setOpen.mutate(true)}
              >
                {t("hub.startTaking")}
              </Button>
            )}
            <Link
              to="/ask/settings"
              className="pressable sticker inline-flex h-11 items-center gap-2 rounded-full bg-surface px-5 font-bold"
            >
              <Settings className="size-4" />
              {t("hub.settings")}
            </Link>
          </div>
        </section>

        <div className="beside-lg">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <HubTile
              to="/ask/inbox"
              icon={Inbox}
              tint="bg-pink"
              label={t("hub.inbox")}
              lead={
                counts?.unread ? t("hub.inboxNew", { count: counts.unread }) : t("hub.inboxLead")
              }
              badge={counts?.unread}
            />
            <HubTile
              to="/ask/polls"
              icon={Vote}
              tint="bg-lime"
              label={t("hub.polls")}
              lead={t("hub.pollsLead")}
            />
            <HubTile
              to="/ask/flames"
              icon={Flame}
              tint="bg-coral"
              label={t("hub.flames")}
              lead={
                flames?.total ? t("hub.flamesCount", { count: flames.total }) : t("hub.flamesLead")
              }
              badge={flames?.unseen}
            />
            <HubTile
              to="/ask/prompts"
              icon={Sparkles}
              tint="bg-sun"
              label={t("hub.prompts")}
              lead={t("hub.promptsLead")}
            />
            <HubTile
              to="/ask/sent"
              icon={Send}
              tint="bg-sky"
              label={t("hub.sent")}
              lead={t("hub.sentLead")}
            />
            {handle && (
              <HubTile
                to="/ask/u/$handle"
                params={{ handle }}
                icon={MessagesSquare}
                tint="bg-mint"
                label={t("hub.myAnswers")}
                lead={t("hub.myAnswersLead", {
                  count: myBox.data?.answerCount ?? counts?.answered ?? 0,
                })}
              />
            )}
          </ul>

          <Heading
            oneLine
            className="mt-7 mb-3 px-1"
            action={
              <Link to="/ask/prompts" className="text-sm font-bold text-brand">
                {t("profile.more")}
              </Link>
            }
          >
            {t("hub.friendPrompts")}
          </Heading>
          {notRead(friendPrompts) ? (
            <NotRead query={friendPrompts} compact loading={<Skeleton className="h-20" />} />
          ) : prompts.length === 0 ? (
            <EmptyState compact emoji="🍃" title={t("hub.friendPromptsEmpty")} />
          ) : (
            <div className="flex flex-col gap-3">
              {prompts.map((prompt) => (
                <PromptCard key={prompt.id} prompt={prompt} />
              ))}
            </div>
          )}
        </div>
      </div>
      {sharing && handle && (
        <BoxShareSheet
          open
          onOpenChange={setSharing}
          handle={handle}
          prompt={settings.data?.boxPrompt ?? ""}
        />
      )}
    </Page>
  );
}

function HubTile({
  to,
  params,
  icon: Icon,
  tint,
  label,
  lead,
  badge = 0,
}: {
  to: "/ask/inbox" | "/ask/polls" | "/ask/flames" | "/ask/prompts" | "/ask/sent" | "/ask/u/$handle";
  params?: { handle: string };
  icon: ComponentType<{ className?: string }>;
  tint: string;
  label: string;
  lead: string;
  badge?: number;
}) {
  return (
    <li>
      <Link
        to={to}
        params={params}
        className="pressable sticker flex h-full min-h-32 flex-col justify-between gap-1 rounded-card bg-surface p-4"
      >
        <span className="flex items-start justify-between">
          <span
            className={cn(
              "grid size-11 place-items-center rounded-2xl border-2 border-ink text-[#17122b]",
              tint,
            )}
          >
            <Icon className="size-6" />
          </span>
          <CountBadge count={badge} />
        </span>
        <span className="min-w-0">
          <span className="block leading-tight font-black">{label}</span>
          <span className="line-clamp-2 min-h-8 text-xs font-bold text-ink-soft">{lead}</span>
        </span>
      </Link>
    </li>
  );
}
