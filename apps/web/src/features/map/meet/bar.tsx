import { peopleAtHand } from "@tokuly/core/friends";
import { isBlurred } from "@tokuly/core/map";
import { MEET_LEAST, MEET_MOST, meetNote, middleOf, pickable, stillThere } from "@tokuly/core/meet";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import { PeoplePickerDialog, PersonChip } from "#/components/people-picker";
import { Button } from "#/components/ui/button";
import { OfflineInstead } from "#/components/ui/offline-line";
import { cn } from "#/lib/cn";
import { useBackToClose } from "#/lib/overlay-history";
import { useStandsOnBottom } from "#/lib/toast-room";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { useFlyToPoints } from "../camera";
import { useFriendsById, useFriendsKnown } from "../data";
import { endMeet, meetWith, pickToMeet, useMeet } from "../meet-store";
import { useCoveredInset, useIsWide } from "../sheet";
import { useMapUi } from "../ui-store";

/**
 * Who meets halfway, in the place of the friends' row: picked on the map or from everybody with a pin,
 * and what looks for places once two are. It has one size, whoever is picked.
 */
export function MeetBar() {
  const { t } = useTranslation("map");
  const wide = useIsWide();
  const flyToPoints = useFlyToPoints();
  const friends = useFriendsById();
  const friendsKnown = useFriendsKnown();
  const pins = useLocations((state) => state.friends);
  const pinsKnown = useLocations((state) => state.applied > 0);
  const own = useLocations((state) => state.own);
  const picked = stillThere(useMeet((state) => state.picked) ?? [], pins);

  const there = pickable(pins, friends, own);
  const note = meetNote(there, picked, friendsKnown && pinsKnown);
  const [picking, setPicking] = useState(false);
  const covered = useMapUi(({ stack }) => stack.length > 0) && !wide;
  const ref = useCoveredInset<HTMLElement>("bottom", !covered);
  // Toasts stop above it: what is picked is read off it.
  const stands = useStandsOnBottom(ref);
  useBackToClose(true, endMeet);

  const find = () => {
    const middle = middleOf(pins, picked, own);
    if (!middle) return;
    useMapUi.getState().open({ kind: "meet", middle });
    // What stands for an area is not looked at more closely than that.
    const coarse = picked.some((id) => pins[id] && isBlurred(pins[id]));
    flyToPoints(middle.points, coarse ? 12.5 : 15);
  };

  return (
    <section
      ref={covered ? ref : stands}
      aria-label={t("meet.open")}
      data-testid="meet-bar"
      data-state={note ?? "loading"}
      // A sheet over it on a phone lies where it is.
      inert={covered}
      className={cn(
        "glass sticker absolute inset-x-3 bottom-[5.5rem] z-20 mx-auto max-w-xl rounded-3xl pt-2 pb-2 md:right-24 md:bottom-12 md:left-[26.5rem]",
        covered && "invisible",
      )}
    >
      <div className="flex items-center gap-2 pr-2 pl-4">
        <h2 className="min-w-0 flex-1 truncate text-sm font-black">{t("meet.title")}</h2>
        <Button
          size="sm"
          variant="lime"
          data-testid="meet-find"
          disabled={picked.length < MEET_LEAST}
          onClick={find}
        >
          {t("meet.find")}
        </Button>
        <button
          type="button"
          aria-label={t("meet.close")}
          title={t("meet.close")}
          data-testid="meet-close"
          onClick={endMeet}
          className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-surface-2"
        >
          <X className="size-5" />
        </button>
      </div>
      <div className="scrollbar-none flex h-14 items-center gap-1.5 overflow-x-auto px-4">
        <Button
          size="sm"
          variant="secondary"
          className="shrink-0"
          icon={<Plus className="size-4" />}
          data-testid="meet-pick"
          onClick={() => setPicking(true)}
        >
          {t("meet.pick")}
        </Button>
        {picked.map((id) => {
          const user = friends[id]?.user;
          return (
            user && (
              <div key={id} className="shrink-0">
                <PersonChip user={user} onRemove={() => pickToMeet([id])} />
              </div>
            )
          );
        })}
      </div>
      <OfflineInstead className="px-4 text-xs">
        <p
          role="status"
          data-testid="meet-note"
          className="h-5 truncate px-4 text-xs leading-5 font-bold text-ink-soft"
        >
          {note && t(`meet.note.${note}`, { count: picked.length + (own ? 1 : 0) })}
        </p>
      </OfflineInstead>
      <PeoplePickerDialog
        open={picking}
        onOpenChange={setPicking}
        title={t("meet.title")}
        from={peopleAtHand(
          "meet",
          there.flatMap((id) => {
            const { user, nickname, online } = friends[id] ?? {};
            return user ? [{ user, nickname, online }] : [];
          }),
        )}
        limit={MEET_MOST}
        initial={picked.flatMap((id) => friends[id]?.user ?? [])}
        onConfirm={(users) => {
          meetWith(users.map(({ id }) => id));
          setPicking(false);
        }}
      />
    </section>
  );
}
