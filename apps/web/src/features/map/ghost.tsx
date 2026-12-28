import { useMutation, useQueryClient } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import {
  GHOST_MODES,
  GHOST_SEARCH_FROM,
  GHOST_TIMERS,
  ghostForEveryone,
  ghostModeKey,
  ghostRows,
  ghostSummary,
} from "@tokuly/core/map";
import { Ghost, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UserRow } from "#/components/identity";
import { Choice, ChoiceChips, ChoiceGroup } from "#/components/ui/choice-chips";
import { TextField } from "#/components/ui/field";
import { Skeleton } from "#/components/ui/page";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { compactDuration } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import {
  locationClient,
  mapKeys,
  useFriendName,
  useFriendsById,
  useFriendsKnown,
  useGhostSettings,
  useNow,
} from "./data";
import { GhostQuickPick } from "./friend-sheet";
import { SheetSection } from "./sheet";
import { useMapUi } from "./ui-store";

/** What ghost mode hides, from whom and for how much longer; `null` while it is off. */
export function useGhostText(): { mode: string; text: string } | null {
  const { t } = useTranslation("map");
  const { data } = useGhostSettings();
  const now = useNow(30_000);
  const summary = ghostSummary(data, now);
  if (!summary) return null;
  const mode = ghostModeKey(summary.mode);
  const text = [
    t(`ghost.on.${mode}`),
    summary.scope === "everyone"
      ? t("ghost.scopeEveryone")
      : t("ghost.scopeSome", { count: summary.hiddenCount }),
    summary.until && summary.until > now
      ? t("ghost.timeLeft", { time: compactDuration(summary.until - now) })
      : "",
  ];
  return { mode, text: text.filter(Boolean).join(" · ") };
}

/**
 * Always on the map while ghost mode hides me from anyone: what is on, for
 * whom, and for how much longer. One tap opens the switch.
 */
export function GhostIndicator() {
  const ghost = useGhostText();
  const open = useMapUi((state) => state.open);
  if (!ghost) return null;
  return (
    <button
      type="button"
      data-testid="ghost-indicator"
      data-mode={ghost.mode}
      onClick={() => open({ kind: "me", part: "ghost" })}
      className="sticker-sm pressable pointer-events-auto flex h-9 max-w-full items-center gap-1.5 rounded-full bg-ink px-3 text-xs font-black text-surface"
    >
      <Ghost className="size-4 shrink-0" />
      <span className="truncate">{ghost.text}</span>
    </button>
  );
}

/** Ghost mode: how precisely friends see me — everyone, or one by one, with a timer. */
export function GhostPart() {
  const friendName = useFriendName();
  const { t } = useTranslation("map");
  const queryClient = useQueryClient();
  const { data: settings, isPending } = useGhostSettings();
  const friends = useFriendsById();
  const friendsKnown = useFriendsKnown();
  const now = useNow(30_000);
  const [timer, setTimer] = useState(0);
  const [search, setSearch] = useState("");

  const setFor = useMutation({
    mutationFn: ({ userId, mode }: { userId: string; mode: geo.GhostMode }) =>
      locationClient().setGhostMode({ userIds: [userId], mode, durationSeconds: timer }),
    onSuccess: (response) =>
      response.settings && queryClient.setQueryData(mapKeys.ghost, response.settings),
    onError: (error) => {
      toast.error(errorMessage(error, { namespace: "map" }));
      void queryClient.invalidateQueries({ queryKey: mapKeys.ghost });
    },
  });

  const { mode: everyone, until: everyoneUntil } = ghostForEveryone(settings, now);
  const rows = ghostRows(Object.values(friends), settings, now, search, (friend) =>
    friendName(friend, friend.user),
  );

  return (
    <div data-testid="ghost-panel">
      {isPending ? (
        <Skeleton className="h-24" />
      ) : (
        <>
          <SheetSection title={t("ghost.everyone")}>
            <GhostQuickPick userIds={[]} current={everyone} durationSeconds={timer} />
            <p
              className="mt-2 rounded-2xl bg-surface-2 px-3 py-2 text-xs leading-relaxed font-bold text-ink-soft"
              data-testid="ghost-explain"
            >
              {t(`ghost.explain.${ghostModeKey(everyone)}`)}
              {everyone !== geo.GhostMode.PRECISE && everyoneUntil > now && (
                <span className="mt-1 block text-ink">
                  {t("ghost.backIn", { time: compactDuration(everyoneUntil - now) })}
                </span>
              )}
            </p>
          </SheetSection>

          <SheetSection title={t("ghost.timer")}>
            <ChoiceChips
              rail
              label={t("ghost.timer")}
              value={timer}
              onChange={setTimer}
              options={GHOST_TIMERS.map((option) => ({
                value: option.seconds,
                label: t(`ghost.timers.${option.key}`),
              }))}
            />
            <p className="mt-1.5 text-[11px] font-bold text-ink-faint">{t("ghost.timerHint")}</p>
          </SheetSection>

          <SheetSection title={t("ghost.perFriend")}>
            {Object.keys(friends).length >= GHOST_SEARCH_FROM && (
              <TextField
                className="mb-2"
                aria-label={t("list.search")}
                placeholder={t("list.search")}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                trailing={<Search className="mr-3 size-4 text-ink-faint" />}
              />
            )}
            {!friendsKnown ? null : rows.length === 0 ? (
              <p className="py-4 text-center text-sm text-ink-soft">{t("ghost.noFriends")}</p>
            ) : (
              <ul className="space-y-1">
                {rows.map(({ friend, userId, name, mode: rule, exception, until }) => (
                  <li key={userId}>
                    <UserRow
                      data-testid="ghost-friend-row"
                      user={friend.user}
                      nickname={friend.nickname}
                      size="sm"
                      link={false}
                      hideHandle
                      note={
                        exception && (
                          <span className="block truncate text-[11px] font-bold text-brand">
                            {t("ghost.exception")}
                            {until > now &&
                              ` · ${t("ghost.timeLeft", { time: compactDuration(until - now) })}`}
                          </span>
                        )
                      }
                      className="rounded-2xl px-2 py-1.5"
                    >
                      <ChoiceGroup
                        label={t("ghost.forThisFriend", { name })}
                        value={rule}
                        onChange={(mode) => setFor.mutate({ userId, mode })}
                        className="flex gap-0.5 rounded-full bg-surface-2 p-0.5"
                      >
                        {GHOST_MODES.map(({ mode, key, emoji }) => (
                          <Choice
                            key={key}
                            value={mode}
                            aria-label={t(`ghost.mode.${key}`)}
                            title={t(`ghost.mode.${key}`)}
                            className={cn(
                              "grid size-8 place-items-center rounded-full text-base",
                              rule === mode && "sticker-sm bg-brand",
                            )}
                          >
                            <span aria-hidden>{emoji}</span>
                          </Choice>
                        ))}
                      </ChoiceGroup>
                    </UserRow>
                  </li>
                ))}
              </ul>
            )}
          </SheetSection>
        </>
      )}
    </div>
  );
}
