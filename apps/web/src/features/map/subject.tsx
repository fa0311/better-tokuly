import { useQueryClient } from "@tanstack/react-query";
import { findSos, type MapSubject } from "@tokuly/core/map";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";
import { useFlyToUser } from "./camera";
import { safetyClient } from "./data";
import { useMapUi } from "./ui-store";

/**
 * Opens what the address is about, once: the friend's sheet with the map on
 * their pin, for an SOS the person in need, for one's own the panel that ends it.
 * The address is the plain map again afterwards (`onTaken`), so that the same
 * link opens it again. What is over, or not this account's to see, is one line.
 */
export function OpenSubject({ subject, onTaken }: { subject: MapSubject | null; onTaken(): void }) {
  const { t } = useTranslation("map");
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id;
  const flyToUser = useFlyToUser();
  /** Whose pin the map goes to as soon as it is there. */
  const [following, follow] = useState<string | null>(null);
  const known = useLocations((state) => Boolean(following && state.friends[following]?.position));
  /** The newest subject: an answer about one before it opens nothing any more. */
  const asked = useRef<MapSubject | null>(null);

  const show = (userId: string) => {
    useMapUi.getState().open({ kind: "friend", userId });
    follow(userId);
  };
  const kind = subject?.kind;
  const id = subject?.id;
  useEffect(() => {
    if (!subject) return;
    asked.current = subject;
    onTaken();
    if (subject.kind === "friend") return show(subject.id);
    void findSos(queryClient, safetyClient, subject.id).then(
      (sos) => {
        if (asked.current !== subject) return;
        if (!sos?.user) toast(t("subject.gone"));
        else if (sos.user.id === myId) useMapUi.getState().open({ kind: "safety" });
        else show(sos.user.id);
      },
      (error) => {
        if (asked.current === subject) toast.error(errorMessage(error, { namespace: "map" }));
      },
    );
  }, [kind, id]);

  useEffect(() => {
    if (!following || !known) return;
    follow(null);
    // Unless they were put away, or something else was opened, before their place was known.
    const top = useMapUi.getState().stack.at(-1);
    if (top?.kind === "friend" && top.userId === following) flyToUser(following);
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
