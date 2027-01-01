import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { LinkProps } from "@tanstack/react-router";
import type { ask } from "@tokuly/api";
import { type AskPage, askKeys, askPageRows } from "@tokuly/core/ask";
import { ASK_PAGE_ICON_SHAPES } from "@tokuly/core/ask/icons";
import { drawn } from "@tokuly/core/icons";
import { createLucideIcon, Settings, Share2 } from "lucide-react";
import { useState } from "react";
import { CountBadge } from "#/components/ui/badge";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { Row, Section } from "#/components/ui/row";
import { SeeAll } from "#/components/ui/see-all";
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

const PAGE_ICONS = drawn(createLucideIcon, ASK_PAGE_ICON_SHAPES);

const LINKS: Record<Exclude<AskPage, "myAnswers">, LinkProps> = {
  inbox: { to: "/ask/inbox" },
  sent: { to: "/ask/sent" },
  polls: { to: "/ask/polls" },
  prompts: { to: "/ask/prompts" },
  flames: { to: "/ask/flames" },
};

/** `/ask`: the viewer's own question box and the doors to everything around it. */
export function HubScreen() {
  const { t } = useTranslation("ask");
  const queryClient = useQueryClient();
  const me = useMe();
  const settings = useSettings();
  // Unread is quiet: the rows lead on without their numbers, and each page says it itself.
  const counts = useInboxCounts().data;
  // Unread is quiet: as the counts.
  const flames = useFlameSummary().data;
  // Unread is quiet: as the counts.
  const myBox = useBox(me?.user?.id).data;
  const friendPrompts = useFriendPrompts();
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

  const rows = askPageRows({ counts, answers: myBox?.answerCount, flames });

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
          <div className="mt-2">
            {/* A closed box is not shared: nobody could ask it anything. */}
            {open ? (
              <Button block icon={<Share2 className="size-4" />} onClick={() => setSharing(true)}>
                {t("hub.share")}
              </Button>
            ) : (
              <Button
                block
                data-testid="ask-start"
                disabled={!settings.data}
                loading={setOpen.isPending}
                onClick={() => setOpen.mutate(true)}
              >
                {t("hub.startTaking")}
              </Button>
            )}
          </div>
        </section>

        <div className="beside-lg">
          <Section aria-label={t("tile")}>
            {rows.map(({ page, note, count, badge = 0 }) => {
              const Icon = PAGE_ICONS[page];
              return (
                <Row
                  key={page}
                  link={
                    page === "myAnswers"
                      ? { to: "/ask/u/$handle", params: { handle } }
                      : LINKS[page]
                  }
                  leading={<Icon className="size-5 shrink-0" />}
                  title={t(`hub.${page}`)}
                  // Not read yet: the line has its room.
                  note={
                    note === "myAnswersLead" && count === undefined
                      ? "\u00a0"
                      : t(`hub.${note}`, { count })
                  }
                  trailing={<CountBadge count={badge} />}
                />
              );
            })}
            <Row
              link={{ to: "/ask/settings" }}
              leading={<Settings className="size-5 shrink-0" />}
              title={t("settings.title")}
            />
          </Section>

          <Heading oneLine className="mt-7 mb-3 px-1" action={<SeeAll to="/ask/prompts" />}>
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
