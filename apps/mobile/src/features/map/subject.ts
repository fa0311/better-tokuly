import { useQueryClient } from "@tanstack/react-query";
import {
  type FoundSubject,
  findSubject,
  type MapSubject,
  mapSubject,
  NO_SUBJECT,
  type PostRef,
} from "@tokuly/core/map";
import { useLocalSearchParams, useNavigation } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "#/components/toast";
import { useMe } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { friendClient, locationClient, placeClient, safetyClient } from "./data";
import { findPostHere } from "./happenings";
import { useLocations } from "./locations-store";

const clients = {
  safety: safetyClient,
  friends: friendClient,
  locations: locationClient,
  places: placeClient,
};

/**
 * Opens what the map's address is about, once (`/map?sos=<id>` of a push; see
 * `mapSubject`). The address is the plain map again afterwards, so that the same
 * link opens it again. What is over, or not this account's to see (the push was
 * another's), is one line.
 */
export function useMapSubject({
  shown,
  onFound,
  onPlace,
}: {
  /** Whose card is open. */
  shown: string | null;
  onFound(found: FoundSubject): void;
  /** Where the friend just opened is, as soon as that is known. */
  onPlace(position: { lng: number; lat: number }): void;
}): void {
  const { t } = useTranslation("map");
  const queryClient = useQueryClient();
  const navigation = useNavigation();
  const myId = useMe()?.user?.id;
  const subject = mapSubject(useLocalSearchParams());
  /** The newest subject: an answer about one before it opens nothing any more. */
  const asked = useRef<MapSubject | null>(null);
  /** Whose pin the map goes to as soon as it is there (a cold start reads the pins after the link). */
  const [following, follow] = useState<string | null>(null);
  const position = useLocations((state) =>
    following ? state.friends[following]?.position : undefined,
  );
  const now = useRef({ onFound, onPlace });
  now.current = { onFound, onPlace };

  const kind = subject?.kind;
  const id = subject?.id;
  // biome-ignore lint/correctness/useExhaustiveDependencies: a subject is opened once, when the address names it.
  useEffect(() => {
    if (!subject) return;
    asked.current = subject;
    navigation.setParams(NO_SUBJECT as never);
    const post = (ref: PostRef) => findPostHere(queryClient, ref, myId ?? "");
    void findSubject(queryClient, { ...clients, post }, subject, myId).then(
      (found) => {
        if (asked.current !== subject) return;
        if (!found) return void toast(t("subject.gone"));
        now.current.onFound(found);
        if (found.kind === "friend") follow(found.userId);
      },
      (error) => {
        if (asked.current === subject) toast.error(errorMessage(error, { namespace: "map" }));
      },
    );
  }, [kind, id]);
  useEffect(
    () => () => {
      asked.current = null;
    },
    [],
  );

  useEffect(() => {
    if (!following) return;
    // Put away, or something else opened, before their place was known.
    if (shown !== following) return follow(null);
    if (!position) return;
    follow(null);
    now.current.onPlace(position);
  }, [following, position, shown]);
}
