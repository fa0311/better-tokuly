import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { quest } from "@tokuly/api";
import { profileKeys } from "@tokuly/core/profile";
import { questKeys, SHOWCASE_SIZE, showcaseAfter } from "@tokuly/core/quest";
import { QUEST_ANSWERS } from "@tokuly/core/quest/answers";
import { Check, GripVertical, X } from "lucide-react";
import { toast } from "sonner";
import { UserLink } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { Sortable } from "#/components/ui/sortable";
import { Nothing } from "#/features/create/nothing";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { badgeClient, useLocalized, useUserBadges } from "./api";
import { BadgeFace, BadgeMedal, TitlePill, useBadgeName } from "./parts";

const SHOWCASE = ["quest", "showcase"];

/**
 * `/quest/showcase`: which badges (up to five, in which order) sit on the
 * profile, and which title (称号) is worn next to the name. Every change is
 * saved as it is made.
 */
export function ShowcaseScreen() {
  const { t } = useTranslation("quest");
  const text = useLocalized();
  const badgeName = useBadgeName();
  const me = useMe();
  const queryClient = useQueryClient();
  const query = useUserBadges("");
  const data = query.data;

  const afterChange = () => {
    void queryClient.invalidateQueries({ queryKey: questKeys.progress });
    void queryClient.invalidateQueries({ queryKey: questKeys.profiles });
    void queryClient.invalidateQueries({ queryKey: profileKeys.profiles });
  };
  const onError = (error: unknown) => {
    toast.error(errorMessage(error, { namespace: "quest" }));
    void queryClient.invalidateQueries({ queryKey: questKeys.userBadges("") });
  };
  const patch = (change: Partial<quest.ListUserBadgesResponse>) =>
    queryClient.setQueryData<quest.ListUserBadgesResponse | undefined>(
      questKeys.userBadges(""),
      (known) => (known ? { ...known, ...change } : known),
    );

  const setShowcase = useMutation({
    mutationFn: (badges: quest.Badge[]) =>
      badgeClient().setShowcase({ badgeKeys: badges.map((badge) => badge.key) }),
    // Each choice is sent whole, so they go out one after the other, in the order they were made.
    mutationKey: SHOWCASE,
    scope: { id: SHOWCASE.join() },
    // The row moves under the finger: show the new order before the server answers.
    onMutate: (badges) => {
      // A read that began before this choice would come without it.
      void queryClient.cancelQueries({ queryKey: questKeys.userBadges(""), exact: true });
      patch({ showcase: badges });
    },
    onSuccess: (response) => {
      // The answer to an earlier choice would undo those that follow it.
      if (queryClient.isMutating({ mutationKey: SHOWCASE }) > 1) return;
      patch({ showcase: response.showcase });
      afterChange();
    },
    onError,
  });
  const setTitle = useMutation({
    mutationFn: (badgeKey: string) => badgeClient().setTitle({ badgeKey }),
    onSuccess: (response) => {
      patch({ title: response.title });
      afterChange();
      say(QUEST_ANSWERS, response.title ? "badge.titleOn" : "badge.titleOff");
    },
    onError,
  });

  if (notRead(query) || !data)
    return (
      <Page title={t("showcase.title")} back="/quest/badges">
        <NotRead
          query={query}
          namespace="quest"
          loading={
            <>
              <Skeleton className="h-40" />
              <Skeleton className="mt-4 h-56" />
            </>
          }
        />
      </Page>
    );

  const showcase = data.showcase;
  const shownKeys = new Set(showcase.map((badge) => badge.key));
  const full = showcase.length >= SHOWCASE_SIZE;
  // Every place that can be filled stands from the start, so the badges below stay under the finger.
  const places = Math.min(SHOWCASE_SIZE, data.badges.length);
  const free = Array.from({ length: places - showcase.length }, (_, at) => showcase.length + at);
  const titled = data.badges.filter((badge) => text(badge.title));
  const wearing = data.title?.badgeKey ?? "";
  const toggle = (badge: quest.Badge, shown: boolean) =>
    setShowcase.mutate(showcaseAfter(queryClient, badge, shown));

  return (
    <Page
      title={t("showcase.title")}
      back="/quest/badges"
      actions={
        me?.user && (
          <UserLink user={me.user} className="text-sm font-black text-brand">
            {t("showcase.viewProfile")}
          </UserLink>
        )
      }
    >
      <section aria-label={t("showcase.shown")}>
        <Heading action={t("showcase.slots", { count: showcase.length, max: SHOWCASE_SIZE })}>
          {t("showcase.shown")}
        </Heading>
        <p className="mt-1 text-sm text-ink-soft">{t("showcase.shownHint")}</p>
        {showcase.length > 0 && (
          <Sortable
            items={showcase}
            getKey={(badge) => badge.key}
            onReorder={(badges) => setShowcase.mutate(badges)}
            className="mt-2 flex flex-col gap-2"
          >
            {(badge, { grip, dragging }) => (
              <div
                className={cn(
                  "sticker-sm flex h-15 items-center gap-3 rounded-2xl bg-surface pr-2 pl-1",
                  dragging && "bg-brand-soft",
                )}
              >
                <button
                  type="button"
                  aria-label={t("showcase.move", { name: badgeName(badge) })}
                  className="grid h-10 w-8 shrink-0 place-items-center rounded-xl text-ink-faint hover:bg-surface-2"
                  {...grip}
                >
                  <GripVertical className="size-5" />
                </button>
                <BadgeMedal badge={badge} owned size="sm" />
                <span className="min-w-0 flex-1 truncate font-bold">{text(badge.name)}</span>
                <button
                  type="button"
                  aria-label={t("showcase.remove", { name: badgeName(badge) })}
                  onClick={() => toggle(badge, true)}
                  className="grid size-9 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-2"
                >
                  <X className="size-5" />
                </button>
              </div>
            )}
          </Sortable>
        )}
        {free.map((slot) => (
          <div
            key={slot}
            className="mt-2 flex h-15 items-center justify-center rounded-2xl border-2 border-dashed border-line px-4 text-center text-sm font-bold text-ink-soft"
          >
            {slot === showcase.length && t("showcase.empty")}
          </div>
        ))}
      </section>

      <section aria-label={t("showcase.owned")} className="mt-7">
        <Heading>{t("showcase.owned")}</Heading>
        {data.badges.length === 0 ? (
          <Nothing of="badges" />
        ) : (
          <>
            {data.badges.length > SHOWCASE_SIZE && (
              <p
                aria-hidden={!full}
                className={cn("mt-1 text-sm font-bold text-ink-soft", !full && "invisible")}
              >
                {t("badge.showcaseFull", { count: SHOWCASE_SIZE })}
              </p>
            )}
            <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {data.badges.map((badge) => {
                const shown = shownKeys.has(badge.key);
                return (
                  <li key={badge.key}>
                    <button
                      type="button"
                      aria-pressed={shown}
                      aria-label={badgeName(badge)}
                      disabled={!shown && full}
                      onClick={() => toggle(badge, shown)}
                      className={cn(
                        "pressable relative flex h-full w-full flex-col items-center gap-2 rounded-2xl border-2 px-1 pt-3 pb-2 disabled:opacity-40",
                        shown ? "border-ink bg-brand-soft" : "border-line bg-surface",
                      )}
                    >
                      <BadgeFace badge={badge} />
                      {shown && (
                        <span className="absolute top-1.5 right-1.5 grid size-5 place-items-center rounded-full border-2 border-ink bg-lime text-[#17122b]">
                          <Check className="size-3" strokeWidth={4} />
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>

      <section aria-label={t("showcase.titles")} className="mt-7">
        <Heading>{t("showcase.titles")}</Heading>
        <p className="mt-1 text-sm text-ink-soft">{t("showcase.titlesHint")}</p>
        <ChoiceGroup
          label={t("showcase.titles")}
          value={wearing}
          onChange={(key) => setTitle.mutate(key)}
          disabled={setTitle.isPending}
          className="sticker mt-3 flex flex-col rounded-card bg-surface p-2"
        >
          <TitleOption value="" label={t("showcase.noTitle")} checked={wearing === ""} />
          {titled.map((badge) => (
            <TitleOption
              key={badge.key}
              value={badge.key}
              label={text(badge.title)}
              from={t("showcase.titleFrom", { emoji: badge.emoji, name: badgeName(badge) })}
              pill
              checked={wearing === badge.key}
            />
          ))}
        </ChoiceGroup>
        {titled.length === 0 && (
          <p className="mt-2 text-sm font-bold text-ink-soft">{t("showcase.noTitles")}</p>
        )}
      </section>
    </Page>
  );
}

function TitleOption({
  value,
  label,
  from,
  pill,
  checked,
}: {
  /** The badge's key; "" for none. */
  value: string;
  label: string;
  /** The badge the title comes with. */
  from?: string;
  pill?: boolean;
  checked: boolean;
}) {
  return (
    <Choice
      value={value}
      aria-label={label}
      className={cn(
        "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left",
        checked ? "bg-brand-soft" : "hover:bg-surface-2",
      )}
    >
      <span
        className={cn(
          "grid size-5 shrink-0 place-items-center rounded-full border-2 border-ink",
          checked ? "bg-brand" : "bg-surface",
        )}
        aria-hidden
      >
        {checked && <span className="size-2 rounded-full bg-on-brand" />}
      </span>
      <span className="min-w-0 flex-1">
        {pill ? (
          <TitlePill title={label} className="h-6 px-2 text-xs" />
        ) : (
          <span className="font-bold">{label}</span>
        )}
        {from && <span className="block truncate text-xs font-bold text-ink-faint">{from}</span>}
      </span>
    </Choice>
  );
}
