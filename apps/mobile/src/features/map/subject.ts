import { useQueryClient } from "@tanstack/react-query";
import { STEP_SHOWN_MS } from "@tokuly/core/actions";
import {
  type FoundSubject,
  findSubject,
  type MapSubject,
  mapSubject,
  NO_SUBJECT,
  type PostRef,
} from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { useLocalSearchParams, useNavigation } from "expo-router";
import { type RefObject, useEffect, useRef, useState } from "react";
import { staysFor, toast } from "#/components/toast";
import { planClient } from "#/features/plans/data";
import { useMe } from "#/features/session/store";
import { spaceClient } from "#/features/spaces/data";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";
import {
  conversationClient,
  dropClient,
  friendClient,
  locationClient,
  placeClient,
  safetyClient,
} from "./data";
import { findPostHere } from "./happenings";
import { useLocations } from "./locations-store";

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
 * Opens what the map's address is about, once (`/map?sos=<id>` of a push; see
 * `mapSubject`). The address is the plain map again afterwards, so that the same
 * link opens it again. What is over, or not this account's to see (the push was
 * another's), is one line; what could not be read is one too, with another try.
 */
export function useMapSubject({
  shown,
  onFound,
  onPins,
  onAnswered,
}: {
  /** Whose card is open, or who is in the list that is. */
  shown: readonly string[];
  onFound(found: FoundSubject): void;
  /** As soon as one of the friends just opened has a pin: whose pins to look at. */
  onPins(userIds: string[]): void;
  /** What the address was about is open, or there is nothing to open. */
  onAnswered(): void;
}): RefObject<boolean> {
  const queryClient = useQueryClient();
  const navigation = useNavigation();
  const myId = useMe()?.user?.id;
  const subject = mapSubject(useLocalSearchParams());
  /** The newest subject: an answer about one before it opens nothing any more. */
  const asked = useRef<MapSubject | null>(null);
  /** Whose pins the map goes to as soon as one is there (a cold start reads the pins after the link). */
  const [following, follow] = useState<string[] | null>(null);
  const located = useLocations((state) =>
    Boolean(following?.some((id) => state.friends[id]?.position)),
  );
  const now = useRef({ onFound, onPins, onAnswered });
  now.current = { onFound, onPins, onAnswered };
  const seeking = useRef(subject !== null);

  const kind = subject?.kind;
  const id = subject?.id;
  const seek = (subject: MapSubject) => {
    asked.current = subject;
    seeking.current = true;
    navigation.setParams(NO_SUBJECT as never);
    const post = (ref: PostRef) => findPostHere(queryClient, ref, myId ?? "");
    void findSubject(queryClient, { ...clients, post }, subject, myId)
      .then(
        (found) => {
          if (asked.current !== subject) return;
          if (!found) return void say(MAP_ANSWERS, "subject.gone");
          now.current.onFound(found);
          if (found.kind === "friend") follow([found.userId]);
          if (found.kind === "group") follow(found.userIds);
        },
        (error) => {
          if (asked.current !== subject) return;
          toast.error(errorMessage(error, { namespace: "map" }), {
            duration: staysFor(STEP_SHOWN_MS),
            action: {
              label: i18n.t("common:actions.retry"),
              // Unless another was asked for, or the map was left, since.
              onClick: () => asked.current === subject && seek(subject),
            },
          });
        },
      )
      .finally(() => {
        if (asked.current !== subject) return;
        seeking.current = false;
        now.current.onAnswered();
      });
  };
  // A subject is opened once, when the address names it.
  useEffect(() => {
    if (subject) seek(subject);
  }, [kind, id]);
  useEffect(
    () => () => {
      asked.current = null;
    },
    [],
  );

  const open = shown.join();
  useEffect(() => {
    if (!following) return;
    // Put away, or something else opened, before their place was known.
    if (open !== following.join()) return follow(null);
    if (!located) return;
    follow(null);
    now.current.onPins(following);
  }, [following, located, open]);
  return seeking;
}
