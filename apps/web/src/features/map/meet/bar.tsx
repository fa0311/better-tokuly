import { isBlurred } from "@tokuly/core/map";
import {
  inPlace,
  MEET_LEAST,
  MEET_MOST,
  meetNote,
  middleOf,
  pickable,
  stillThere,
} from "@tokuly/core/meet";
import { Check, X } from "lucide-react";
import { useState } from "react";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { OfflineInstead } from "#/components/ui/offline-line";
import { cn } from "#/lib/cn";
import { useBackToClose } from "#/lib/overlay-history";
import { useStandsOnBottom } from "#/lib/toast-room";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { useFlyToPoints } from "../camera";
import { useFriendName, useFriendsById, useFriendsKnown } from "../data";
import { endMeet, pickToMeet, useMeet } from "../meet-store";
import { useCoveredInset, useIsWide } from "../sheet";
import { useMapUi } from "../ui-store";

/**
 * Who meets halfway, in the place of the friends' row: everybody with a pin, to be picked here or on
 * the map, and what looks for places once two are. It has one size, whoever is picked.
 */
export function MeetBar() {
  const { t } = useTranslation("map");
  const friendName = useFriendName();
  const wide = useIsWide();
  const flyToPoints = useFlyToPoints();
  const friends = useFriendsById();
  const friendsKnown = useFriendsKnown();
  const pins = useLocations((state) => state.friends);
  const pinsKnown = useLocations((state) => state.applied > 0);
  const own = useLocations((state) => state.own);
  const picked = stillThere(useMeet((state) => state.picked) ?? [], pins);

  // Whoever was picked before the bar came is first in it; after that nobody changes places.
  const [shownBefore, setShown] = useState(picked);
  const shown = inPlace(shownBefore, pickable(pins, friends, own));
  if (shown.join() !== shownBefore.join()) setShown(shown);

  const note = meetNote(shown, picked, friendsKnown && pinsKnown);
  const full = picked.length >= MEET_MOST;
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
      <ul className="scrollbar-none flex h-[4.75rem] gap-2 overflow-x-auto px-4 py-1.5">
        {shown.map((id) => {
          const friend = friends[id];
          if (!friend?.user) return null;
          const chosen = picked.includes(id);
          const name = friendName(friend, friend.user);
          return (
            <li key={id} className="shrink-0">
              <button
                type="button"
                aria-label={name}
                aria-pressed={chosen}
                aria-disabled={(full && !chosen) || undefined}
                data-testid="meet-face"
                data-user-id={id}
                onClick={() => pickToMeet([id])}
                className={cn(
                  "pressable flex w-14 flex-col items-center gap-0.5",
                  full && !chosen && "opacity-40",
                )}
              >
                <span className={cn("relative rounded-[0.85rem]", chosen && "ring-4 ring-lime")}>
                  <Avatar user={friend.user} size="md" outlined className="block" />
                  {chosen && (
                    <span
                      className="absolute -right-1.5 -bottom-1.5 grid size-5 place-items-center rounded-full border-2 border-ink bg-lime text-[#17122b]"
                      aria-hidden
                    >
                      <Check className="size-3" strokeWidth={4} />
                    </span>
                  )}
                </span>
                <span className="w-full truncate text-center text-[10px] font-black">{name}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <OfflineInstead className="px-4 text-xs">
        <p
          role="status"
          data-testid="meet-note"
          className="h-5 truncate px-4 text-xs leading-5 font-bold text-ink-soft"
        >
          {note && t(`meet.note.${note}`, { count: picked.length + (own ? 1 : 0) })}
        </p>
      </OfflineInstead>
    </section>
  );
}
