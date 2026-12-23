import { useQueryClient } from "@tanstack/react-query";
import type { geo } from "@tokuly/api";
import { findSos, type MapSubject, mapSubject } from "@tokuly/core/map";
import { useLocalSearchParams, useNavigation } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "#/components/toast";
import { useMe } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { safetyClient } from "./data";
import { useLocations } from "./locations-store";

/**
 * Opens what the map's address is about, once (`/map?sos=<id>` of a push):
 * a friend, for an SOS the person in need, for one's own the panel that ends it.
 * The address is the plain map again afterwards, so that the same link opens it
 * again. What is over, or not this account's to see (the push was another's), is
 * one line.
 */
export function useMapSubject({
  shown,
  onFriend,
  onMySos,
  onPlace,
}: {
  /** Whose card is open. */
  shown: string | null;
  onFriend(userId: string, sos?: geo.Sos): void;
  onMySos(): void;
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
  const now = useRef({ onFriend, onMySos, onPlace });
  now.current = { onFriend, onMySos, onPlace };

  const kind = subject?.kind;
  const id = subject?.id;
  // biome-ignore lint/correctness/useExhaustiveDependencies: a subject is opened once, when the address names it.
  useEffect(() => {
    if (!subject) return;
    asked.current = subject;
    navigation.setParams({ [subject.kind]: undefined } as never);
    const show = (userId: string, sos?: geo.Sos) => {
      now.current.onFriend(userId, sos);
      follow(userId);
    };
    if (subject.kind === "friend") return show(subject.id);
    void findSos(queryClient, safetyClient, subject.id).then(
      (sos) => {
        if (asked.current !== subject) return;
        if (!sos?.user) toast(t("subject.gone"));
        else if (sos.user.id === myId) now.current.onMySos();
        else show(sos.user.id, sos);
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
