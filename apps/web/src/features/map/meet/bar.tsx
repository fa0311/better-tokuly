import { peopleAtHand } from "@tokuly/core/friends";
import { isBlurred } from "@tokuly/core/map";
import { MEET_LEAST, MEET_MOST, meetNote, middleOf, pickable, stillThere } from "@tokuly/core/meet";
import { Plus } from "lucide-react";
import { useRef, useState } from "react";
import { PeoplePickerDialog, PersonChip } from "#/components/people-picker";
import { Button } from "#/components/ui/button";
import { useRailEdges } from "#/components/ui/scroller";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { useFlyToPoints } from "../camera";
import { useFriendsById, useFriendsKnown } from "../data";
import { endMeet, meetWith, pickToMeet, useMeet } from "../meet-store";
import { MapStateBar } from "../state-bar";
import { useMapUi } from "../ui-store";

/**
 * Who meets halfway, in the place of the friends' row: picked on the map or from everybody with a pin,
 * and what looks for places once two are. It has one size, whoever is picked.
 */
export function MeetBar() {
  const { t } = useTranslation("map");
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
  const rail = useRef<HTMLDivElement>(null);
  useRailEdges(rail, picked.join());

  const find = () => {
    const middle = middleOf(pins, picked, own);
    if (!middle) return;
    useMapUi.getState().open({ kind: "meet", middle });
    // What stands for an area is not looked at more closely than that.
    const coarse = picked.some((id) => pins[id] && isBlurred(pins[id]));
    flyToPoints(middle.points, coarse ? 12.5 : 15);
  };

  return (
    <MapStateBar
      state="meet"
      note={note ? t(`meet.note.${note}`, { count: picked.length + (own ? 1 : 0) }) : undefined}
      data-state={note ?? "loading"}
      onLeave={endMeet}
    >
      <div className="flex h-14 items-center gap-2 pr-3">
        <div
          ref={rail}
          className="rail-fade scrollbar-none flex h-full min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pl-4"
        >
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
        <Button
          size="sm"
          variant="lime"
          className="shrink-0"
          data-testid="meet-find"
          disabled={picked.length < MEET_LEAST}
          onClick={find}
        >
          {t("meet.find")}
        </Button>
      </div>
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
    </MapStateBar>
  );
}
