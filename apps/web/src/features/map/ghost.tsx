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
import { Ghost } from "lucide-react";
import { useState } from "react";
import { UserRow } from "#/components/identity";
import { Choice, ChoiceChips, ChoiceGroup } from "#/components/ui/choice-chips";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { SearchField } from "#/components/ui/search-field";
import { SteadyText } from "#/components/ui/steady-text";
import { cn } from "#/lib/cn";
import { compactDuration } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import { useFriendName, useFriends, useFriendsById, useGhostSettings, useServerNow } from "./data";
import { GhostQuickPick, useSetGhost } from "./friend-sheet";
import { SheetSection } from "./sheet";
import { StatusChip } from "./status-chip";
import { useMapUi } from "./ui-store";

/** What ghost mode hides, from whom and for how much longer; `null` while it is off. */
export function useGhostText(): { mode: string; text: string } | null {
  const { t, i18n } = useTranslation("map");
  const { data } = useGhostSettings();
  const now = useServerNow(30_000);
  const summary = ghostSummary(data, now);
  if (!summary) return null;
  const mode = ghostModeKey(summary.mode);
  const text = [
    t(`ghost.on.${mode}`),
    summary.scope === "everyone"
      ? t("ghost.scopeEveryone")
      : t("ghost.scopeSome", { count: summary.hiddenCount }),
    summary.until && summary.until > now
      ? t("ghost.timeLeft", { time: compactDuration(i18n.language, summary.until - now) })
      : "",
  ];
  return { mode, text: text.filter(Boolean).join(" · ") };
}

/** Always on the map while ghost mode hides me from anyone: what is on, for whom, and for how much longer. */
export function GhostStatus() {
  const ghost = useGhostText();
  const open = useMapUi((state) => state.open);
  if (!ghost) return null;
  return (
    <StatusChip
      data-testid="ghost-indicator"
      data-mode={ghost.mode}
      tone="strong"
      icon={<Ghost className="size-4 shrink-0" />}
      label={ghost.text}
      onClick={() => open({ kind: "me", part: "ghost" })}
    />
  );
}

/** Ghost mode: how precisely friends see me — everyone, or one by one, with a timer. */
export function GhostPart() {
  const friendName = useFriendName();
  const { t, i18n } = useTranslation("map");
  const read = useGhostSettings();
  const settings = read.data;
  const friends = useFriendsById();
  const friendsRead = useFriends();
  const now = useServerNow(30_000);
  const [timer, setTimer] = useState(0);
  const [search, setSearch] = useState("");

  const set = useSetGhost();

  const { mode: everyone, until: everyoneUntil } = ghostForEveryone(settings, now);
  const rows = ghostRows(Object.values(friends), settings, now, search, (friend) =>
    friendName(friend, friend.user),
  );

  return (
    <div data-testid="ghost-panel">
      {notRead(read) ? (
        <NotRead compact query={read} namespace="map" loading={<Skeleton className="h-24" />} />
      ) : (
        <>
          <SheetSection title={t("ghost.everyone")}>
            <GhostQuickPick userIds={[]} current={everyone} durationSeconds={timer} />
            <p
              className="mt-2 rounded-2xl bg-surface-2 px-3 py-2 text-xs leading-relaxed font-bold text-ink-soft"
              data-testid="ghost-explain"
            >
              <SteadyText others={GHOST_MODES.map(({ key }) => t(`ghost.explain.${key}`))}>
                {t(`ghost.explain.${ghostModeKey(everyone)}`)}
              </SteadyText>
              <span className="mt-1 block min-h-5 text-ink">
                {everyone !== geo.GhostMode.PRECISE &&
                  everyoneUntil > now &&
                  t("ghost.backIn", { time: compactDuration(i18n.language, everyoneUntil - now) })}
              </span>
            </p>
          </SheetSection>

          <SheetSection title={t("ghost.timer")}>
            <ChoiceChips
              wrap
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
              <SearchField
                className="mb-2"
                placeholder={t("list.search")}
                value={search}
                onChange={setSearch}
              />
            )}
            {notRead(friendsRead) ? (
              <NotRead compact query={friendsRead} namespace="map" />
            ) : rows.length === 0 ? (
              <p className="py-4 text-center text-sm text-ink-soft">
                {t(search.trim() ? "list.noMatch" : "ghost.noFriends")}
              </p>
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
                              ` · ${t("ghost.timeLeft", { time: compactDuration(i18n.language, until - now) })}`}
                          </span>
                        )
                      }
                      className="rounded-2xl px-2 py-1.5"
                    >
                      <ChoiceGroup
                        label={t("ghost.forThisFriend", { name })}
                        value={rule}
                        onChange={(mode) =>
                          set.mutate({ userIds: [userId], mode, durationSeconds: timer })
                        }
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
