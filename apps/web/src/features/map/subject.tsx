import { useQueryClient } from "@tanstack/react-query";
import { STEP_SHOWN_MS } from "@tokuly/core/actions";
import { planMark } from "@tokuly/core/happenings";
import { findSubject, type MapSubject } from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { planClient } from "#/features/plans/api";
import { spaceClient } from "#/features/spaces/api";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { loadNow } from "#/lib/load-module";
import { say } from "#/lib/say";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";
import { useFlyTo, useFlyToUsers } from "./camera";
import {
  conversationClient,
  dropClient,
  friendClient,
  locationClient,
  placeClient,
  safetyClient,
} from "./data";
import { startMeet } from "./meet-store";
import { type Panel, useMapUi } from "./ui-store";

const clients = {
  safety: safetyClient,
  friends: friendClient,
  locations: locationClient,
  places: placeClient,
  plans: planClient,
  drops: dropClient,
  conversations: conversationClient,
  spaces: spaceClient,
};

/**
 * Opens what the address is about, once: the friend's sheet with the map on
 * their pin, for an SOS the person in need, for one's own the panel that ends it,
 * a gathering's, a place's or a point's sheet, somebody's reel, a friend picked to
 * meet halfway, the list of a group's friends with the map around
 * them.
 * The page's address is the plain map again afterwards (`onTaken`), so that the same
 * link opens it again; a sheet with an address of its own (`MapSheet`) says it while it is open.
 * Only then does anything open: a sheet over the old address would leave it in the history, and back
 * would open the sheet again instead of leaving the map. What is over, or not this account's to see, is one line;
 * what could not be read is one too, with another try.
 *
 * What a panel asks for (`ask` of `useMapUi`) opens in the same way, but on top of that panel, which back leads to,
 * and the address has no part in it.
 */
export function OpenSubject({
  subject,
  onTaken,
  onFound,
}: {
  subject: MapSubject | null;
  onTaken(): Promise<void>;
  /** The map is on its way there, or stays where it is. */
  onFound(): void;
}) {
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id;
  const flyTo = useFlyTo();
  const flyToUsers = useFlyToUsers();
  /** Whose pins the map goes to as soon as one is there, while their panel is open. */
  const [following, follow] = useState<{ panel: Panel; userIds: string[] } | null>(null);
  const known = useLocations((state) =>
    Boolean(following?.userIds.some((id) => state.friends[id]?.position)),
  );
  /** The newest subject: an answer about one before it opens nothing any more. */
  const asked = useRef<MapSubject | null>(null);

  const kind = subject?.kind;
  const id = subject?.id;
  const seek = (subject: MapSubject, over = false) => {
    asked.current = subject;
    if (!over) useMapUi.getState().close();
    const finding = findSubject(
      queryClient,
      {
        ...clients,
        post: async (post) =>
          (await loadNow(() => import("./happenings"))).findPostHere(queryClient, post, myId ?? ""),
      },
      subject,
      myId,
    );
    void Promise.all([finding, over || onTaken()])
      .then(
        ([found]) => {
          if (asked.current !== subject) return;
          const { push, open: replace } = useMapUi.getState();
          const open = over ? push : replace;
          const openAnd = (panel: Panel, userIds: string[]) => {
            open(panel);
            follow({ panel, userIds });
          };
          switch (found?.kind) {
            case undefined:
              say(MAP_ANSWERS, "subject.gone");
              break;
            case "mySos":
              open({ kind: "sos" });
              break;
            case "friend":
              openAnd({ kind: "friend", userId: found.userId }, [found.userId]);
              break;
            case "group":
              openAnd({ kind: "friends", memberIds: found.userIds }, found.userIds);
              break;
            case "meet":
              startMeet(found.userId);
              flyToUsers([found.userId]);
              break;
            case "reel":
              // It moves the map itself.
              open({ kind: "story", userId: found.userId });
              break;
            case "gathering": {
              const { id, center } = found.gathering;
              open({ kind: "gathering", id });
              if (center) flyTo(center.lng, center.lat, 16);
              break;
            }
            case "place": {
              const { center } = found.place;
              open({ kind: "place", place: found.place });
              if (center) flyTo(center.lng, center.lat, 16);
              break;
            }
            case "post":
              open({ kind: "post", thing: found.thing, post: found.post, point: found.point });
              flyTo(found.point.lng, found.point.lat, 16);
              break;
            case "plan": {
              const { plan, point } = found;
              open({
                kind: "flag",
                flag: { kind: "plan", id: plan.id },
                spot: { point, emoji: planMark(plan) },
              });
              flyTo(point.lng, point.lat, 16);
              break;
            }
            case "drop":
              open({ kind: "drop", id: found.drop.id });
              flyTo(found.point.lng, found.point.lat, 16);
              break;
            case "at":
              open({ kind: "point", point: found.point, name: found.name });
              flyTo(found.point.lng, found.point.lat, 16);
          }
        },
        (error) => {
          if (asked.current !== subject) return;
          toast.error(errorMessage(error, { namespace: "map" }), {
            duration: STEP_SHOWN_MS,
            action: {
              label: i18n.t("actions.retry"),
              // Unless another was asked for, or the map was left, since.
              onClick: () => asked.current === subject && seek(subject, over),
            },
          });
        },
      )
      .finally(onFound);
  };
  useEffect(() => {
    if (subject) seek(subject);
  }, [kind, id]);

  const over = useMapUi((state) => state.asked);
  useEffect(() => {
    if (!over) return;
    useMapUi.setState({ asked: null });
    seek(over, true);
  }, [over]);

  useEffect(() => {
    if (!following || !known) return;
    follow(null);
    // Unless they were put away, or something else was opened, before their place was known.
    if (useMapUi.getState().stack.at(-1) === following.panel) flyToUsers(following.userIds);
  }, [following, known]);

  // Left the map: nothing opens behind the next page.
  useEffect(
    () => () => {
      asked.current = null;
    },
    [],
  );
  return null;
}
