import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { common, type geo, isNotFound, toMillis } from "@tokuly/api";
import {
  dropEndsOn,
  dropOpeningsQuery,
  dropQuery,
  openDrop,
  seemsThere,
  takeBackDrop,
  whomKey,
} from "@tokuly/core/drops";
import { dropPath } from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { MapPin, PackageOpen, Trash2 } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { toast } from "sonner";
import { UserRow, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { LoadFailed } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { OfflineInstead } from "#/components/ui/offline-line";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { ReportButton } from "#/features/engagement";
import { ImageViewer } from "#/features/notes";
import { StampImage } from "#/features/stamps";
import { errorMessage, useErrorWords } from "#/lib/errors";
import { compactAge } from "#/lib/format";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { dropClient, useServerNow } from "../data";
import { reportFreshFix, useSharingState } from "../own-location";
import { MapSheet, SheetSection } from "../sheet";
import { useMapUi } from "../ui-store";
import { GiftNote, OwnGift } from "./gift";

/**
 * A drop, as its reader has it: sealed, with who left it and how to open it; opened, with what is in
 * it and which of their friends opened it too; or their own, with who opened it. One that is gone, or
 * no longer theirs to see, closes.
 */
export function DropSheet({ id }: { id: string }) {
  const { t, i18n } = useTranslation("map");
  const nameOf = useNameOf();
  const { stack, back, close } = useMapUi();
  const now = useServerNow(60_000);
  const read = useQuery(dropQuery(dropClient, id));
  const gone = isNotFound(read.error) || read.data === null;
  useEffect(() => {
    if (!gone) return;
    say(MAP_ANSWERS, "drops.gone");
    close();
  }, [gone, close]);
  const drop = gone ? undefined : read.data;
  const author = drop?.author;
  const when = drop && compactAge(i18n, toMillis(drop.placedAt), now);
  const place = drop?.where?.placeName;
  return (
    <MapSheet
      testId="drop-sheet"
      tall
      title={
        drop?.mine
          ? t("drops.mine")
          : author
            ? t("drops.title", { name: nameOf({ user: author }) })
            : t("drops.any")
      }
      subtitle={
        <OfflineInstead>
          {drop ? (place ? t("drops.at", { place, when }) : t("drops.left", { when })) : "\u00a0"}
        </OfflineInstead>
      }
      leading={
        author ? (
          <Avatar user={author} size="md" outlined />
        ) : (
          <Skeleton className="size-11 rounded-2xl" />
        )
      }
      address={dropPath(id)}
      onBack={stack.length > 1 ? back : undefined}
      onClose={close}
    >
      {drop ? (
        drop.content ? (
          <Opened drop={drop} content={drop.content} />
        ) : (
          <Sealed drop={drop} />
        )
      ) : read.isLoadingError && !gone ? (
        <LoadFailed error={read.error} retry={() => void read.refetch()} namespace="map" />
      ) : (
        <Skeleton className="h-36" />
      )}
    </MapSheet>
  );
}

/** What opening asks for and what it tells, then the way to do it, in one place whatever that is. */
function Sealed({ drop }: { drop: geo.Drop }) {
  const { t } = useTranslation("map");
  const errorWords = useErrorWords();
  const nameOf = useNameOf();
  const queryClient = useQueryClient();
  const own = useLocations((state) => state.own);
  const sharing = useSharingState();
  const shares = sharing === "sharing" || sharing === "starting" || sharing === "undelivered";
  const there = shares && seemsThere(own, drop);
  const open = useMutation({
    mutationFn: () => openDrop(queryClient, dropClient, drop.id, reportFreshFix),
    onSuccess: () => say(MAP_ANSWERS, "drops.opened"),
  });
  const refused = open.error && errorWords.message(open.error, { namespace: "map" });
  const says = shares ? t(there ? "drops.here" : "drops.goThere") : t("drops.needLocation");
  return (
    <div className="flex flex-col items-center gap-1 pt-2 text-center" data-testid="drop-sealed">
      <span className="text-5xl" aria-hidden>
        📦
      </span>
      <p className="text-base font-black">{t("drops.sealed")}</p>
      <p
        role={refused ? "alert" : undefined}
        className="min-h-10 max-w-xs text-sm font-bold text-balance text-ink-soft"
        data-testid="drop-says"
      >
        {refused || says}
      </p>
      <GiftNote drop={drop} />
      <div className="mt-1 flex h-12 w-full max-w-xs items-center justify-center">
        {!shares ? (
          <Button
            block
            variant="secondary"
            icon={<MapPin className="size-5" />}
            onClick={() => useMapUi.getState().push({ kind: "me", part: "sharing" })}
          >
            {t("drops.toSharing")}
          </Button>
        ) : there ? (
          <Button
            block
            variant="lime"
            icon={<PackageOpen className="size-5" />}
            loading={open.isPending}
            onClick={() => open.mutate()}
          >
            {t("drops.open")}
          </Button>
        ) : null}
      </div>
      <p className="text-xs font-bold text-ink-soft">
        {t("drops.tellsThem", { name: nameOf({ user: drop.author }) })}
      </p>
      <Until drop={drop} />
    </div>
  );
}

function Opened({ drop, content }: { drop: geo.Drop; content: geo.DropContent }) {
  const { t } = useTranslation("map");
  const [shown, setShown] = useState<number | null>(null);
  const { text, pictures, stamp } = content;
  return (
    <div data-testid="drop-opened">
      <div className="flex flex-col gap-3 pt-1">
        {drop.mine ? drop.gift && <OwnGift gift={drop.gift} /> : <GiftNote drop={drop} />}
        {text && <p className="text-base font-bold break-words whitespace-pre-wrap">{text}</p>}
        {pictures.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            {pictures.map((picture, index) => (
              <button
                key={picture.assetId}
                type="button"
                onClick={() => setShown(index)}
                aria-label={t("drops.picture", { index: index + 1 })}
                className="pressable aspect-square overflow-hidden rounded-2xl bg-surface-2"
              >
                <img src={pictureUrl(picture, 180)} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
        )}
        {stamp && <StampImage stamp={stamp} size={112} />}
      </div>
      <Openers drop={drop} />
      <div className="mt-4 flex flex-col items-center gap-2">
        {drop.mine && (
          <p className="text-xs font-bold text-ink-soft">
            {t("drops.for", { whom: t(`audience:who.${whomKey(drop)}.label`) })}
          </p>
        )}
        <Until drop={drop} />
        {drop.mine ? (
          <DeleteDrop drop={drop} />
        ) : (
          <ReportButton
            subject={{ type: common.SubjectType.DROP, id: drop.id }}
            label={text || t("drops.any")}
          />
        )}
      </div>
      {shown !== null && (
        <ImageViewer
          images={pictures}
          start={shown}
          mine={drop.mine}
          onClose={() => setShown(null)}
        />
      )}
    </div>
  );
}

/** Who opened it: everybody to its author, to an opener those of their friends who did. */
function Openers({ drop }: { drop: geo.Drop }) {
  const { t, i18n } = useTranslation("map");
  const now = useServerNow(60_000);
  const read = useInfiniteQuery(dropOpeningsQuery(dropClient, drop.id));
  const openings = read.data?.pages.flatMap((page) => page.openings) ?? [];
  let list: ReactNode;
  if (read.isPending) list = <Skeleton className="h-14" />;
  else if (read.isLoadingError)
    list = <LoadFailed error={read.error} retry={() => void read.refetch()} namespace="map" />;
  else if (openings.length === 0)
    list = (
      <EmptyState
        compact
        emoji="👀"
        title={t(drop.mine ? "drops.nobodyYet" : "drops.noFriendYet")}
      />
    );
  else
    list = (
      <ul className="flex flex-col gap-1">
        {openings.map(({ user, openedAt }) =>
          user ? (
            <li key={user.id}>
              <UserRow user={user}>
                <span className="shrink-0 text-xs font-bold text-ink-soft">
                  {compactAge(i18n, toMillis(openedAt), now)}
                </span>
              </UserRow>
            </li>
          ) : null,
        )}
      </ul>
    );
  return (
    <SheetSection title={t(drop.mine ? "drops.openers" : "drops.friendsToo")}>
      <div data-testid="drop-openers">{list}</div>
      {read.hasNextPage && <LoadMore query={read} />}
    </SheetSection>
  );
}

function Until({ drop }: { drop: geo.Drop }) {
  const { t, i18n } = useTranslation("map");
  return (
    <p className="text-xs font-bold text-ink-soft">
      {t("drops.until", { date: dropEndsOn(i18n.language, drop) })}
    </p>
  );
}

function DeleteDrop({ drop }: { drop: geo.Drop }) {
  const { t } = useTranslation("map");
  const queryClient = useQueryClient();
  const [asking, setAsking] = useState(false);
  const remove = useMutation({
    mutationFn: () => takeBackDrop(queryClient, dropClient, drop),
    onSuccess: () => {
      say(MAP_ANSWERS, "drops.deleted");
      useMapUi.getState().close();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });
  return (
    <>
      <Button
        variant="ghost"
        icon={<Trash2 className="size-4" />}
        className="text-danger"
        onClick={() => setAsking(true)}
      >
        {t("drops.delete")}
      </Button>
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title={t("drops.deleteTitle")}
        description={t(drop.gift ? "drops.gift.deleteBody" : "drops.deleteBody")}
        confirmLabel={t("drops.delete")}
        danger
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </>
  );
}
