import { type geo, toMillis } from "@tokuly/api";
import { gatheringOffers } from "@tokuly/core/actions";
import { UserHandle, UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { ActionTiles, useWayThere } from "#/features/engagement";
import { compactDuration } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";
import { useGatherings, useNow } from "./data";
import { ReactionBar } from "./reaction-bar";
import { MapSheet, SheetSection } from "./sheet";
import { useMapUi } from "./ui-store";

/** What to do with everyone in a gathering at once, who they are and for how long, and things to throw at them. */
export function GatheringSheet({ id }: { id: string }) {
  const { t } = useTranslation("map");
  const { data } = useGatherings();
  const myId = useMe()?.user?.id;
  const now = useNow(30_000);
  const { stack, back, close, push } = useMapUi();
  const gathering = data?.find((entry) => entry.id === id);

  if (!gathering) {
    return (
      <MapSheet
        testId="gathering-sheet"
        title={t("gathering.over")}
        onBack={stack.length > 1 ? back : undefined}
        onClose={close}
      >
        <p className="py-6 text-center text-sm text-ink-soft">{t("gathering.overBody")}</p>
      </MapSheet>
    );
  }
  const others = gathering.members.filter((member) => member.user && member.user.id !== myId);
  return (
    <MapSheet
      testId="gathering-sheet"
      title={t("gathering.count", { count: gathering.members.length })}
      subtitle={[
        gathering.placeName,
        t("gathering.since", { duration: compactDuration(now - toMillis(gathering.startedAt)) }),
      ]
        .filter(Boolean)
        .join(" · ")}
      leading={<span className="text-2xl">{gathering.atPrivatePlace ? "🏠" : "🔥"}</span>}
      onBack={stack.length > 1 ? back : undefined}
      onClose={close}
    >
      <GatheringActions gathering={gathering} />
      <SheetSection title={t("gathering.members")}>
        <ul className="space-y-1">
          {gathering.members.map((member) => {
            const user = member.user;
            if (!user) return null;
            const me = user.id === myId;
            return (
              <li key={user.id}>
                <button
                  type="button"
                  disabled={me}
                  onClick={() => push({ kind: "friend", userId: user.id })}
                  className="flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left enabled:hover:bg-surface-2"
                >
                  <Avatar user={user} size="md" outlined />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">
                      {me ? t("you") : <UserName user={user} link={false} />}
                    </span>
                    <UserHandle user={user} className="block text-xs text-ink-soft" />
                  </span>
                  <span className="shrink-0 text-xs font-bold text-ink-soft">
                    {t("gathering.here", {
                      duration: compactDuration(now - toMillis(member.arrivedAt)),
                    })}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </SheetSection>
      {others.length > 0 && (
        <SheetSection title={t("gathering.reactAll")}>
          <ReactionBar userIds={others.map((member) => member.user?.id ?? "")} />
        </SheetSection>
      )}
    </MapSheet>
  );
}

/** The gathering's actions of `@tokuly/core/actions`; the bar to throw things stands below. */
function GatheringActions({ gathering }: { gathering: geo.Gathering }) {
  const { t } = useTranslation("map");
  const myId = useMe()?.user?.id;
  const own = useLocations((state) => state.own);
  const { center, members, placeName } = gathering;
  const wayThere = useWayThere(
    center && { lat: center.lat, lng: center.lng, name: placeName || t("spot.title") },
  );
  return (
    <div className="pt-1">
      <ActionTiles
        offers={gatheringOffers(gathering, myId, own, "web")}
        about={t("gathering.count", { count: members.length })}
        runs={{ wayThere: wayThere.open }}
      />
      {wayThere.dialog}
    </div>
  );
}
