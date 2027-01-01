import type { VersionMismatch } from "@tokuly/api";
import { Sparkles, X } from "lucide-react";
import { useEffect } from "react";
import { create } from "zustand";
import { Button } from "#/components/ui/button";
import { IconTile } from "#/components/ui/icon-tile";
import { ABOVE_TAB_BAR } from "#/components/ui/toaster";
import { loadNewBuild } from "#/lib/deploy";
import { useMediaQuery } from "#/lib/media-query";
import { noticeOffset, useComesToFoot, useFloatsOverPage, useTaken } from "#/lib/toast-room";
import { useTranslation } from "#/lib/use-translation";
import { useNewBuild, useVersionNotice } from "#/lib/version-notice";

/** A hook, so that the card speaks the language that is chosen while it is there. */
type UseWords = () => { text: string; reload: string; later: string };

/** The offer there is: a later one takes the earlier one's place. */
const useOffer = create<{ useWords: UseWords | null; count: number }>(() => ({
  useWords: null,
  count: 0,
}));

/** Offers to reload into a newer Tokuly. It stays until it is answered; "later" leaves the page alone. */
function offerReload(useWords: UseWords): void {
  useOffer.setState(({ count }) => ({ useWords, count: count + 1 }));
}

/**
 * The offer to load a newer Tokuly, on every page, signed in or not. It is a card and no toast: it stays until it is
 * answered, so it stands at the foot of the page at every width, where no title and no fixed control is, above what
 * stands there (`noticeOffset`), and every page can be scrolled out from under it (`useFloatsOverPage`). Toasts of a
 * phone stand above it, and it comes once none shows (`useComesToFoot`); dialogs and sheets lie over it, and over a keyboard it makes way.
 *
 * While the page and the server do not speak the same version and the page does not reload by itself, it says why
 * nothing goes through. The line (`OfflineLine`) stays when it is put away. While both speak it and there is a newer
 * build, it says no more than that; put away, the settings page keeps offering it.
 */
export function ReloadOffer() {
  const mismatch = useVersionNotice();
  const newBuild = useNewBuild();
  const due = mismatch ?? (newBuild ? "NEW_BUILD" : undefined);
  useEffect(() => {
    if (due) offerReload(WORDS[due]);
  }, [due]);
  const { useWords, count } = useOffer();
  const there = useComesToFoot(useWords !== null);
  return (
    // Always there, so that a screen reader hears the card come.
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 typing:hidden"
    >
      {/* Its own words are hooks: another offer is another card. */}
      {there && useWords && <Card key={count} useWords={useWords} />}
    </div>
  );
}

function Card({ useWords }: { useWords: UseWords }) {
  const { text, reload, later } = useWords();
  const phone = useMediaQuery("(max-width: 767px)");
  const offset = noticeOffset(phone, window.innerHeight, useTaken());
  const floats = useFloatsOverPage("notice");
  return (
    <>
      {/* On a phone it leaves the column at the right free, where a talk has its way to the newest message. */}
      <div ref={floats} className="flex justify-center px-3 max-md:justify-start">
        <div
          data-testid="reload-offer"
          className="sticker pointer-events-auto flex w-89 max-w-[calc(100vw-5rem)] animate-slide-up items-start gap-3 rounded-2xl bg-surface p-3 text-sm text-ink"
        >
          <IconTile look="raised" tint="bg-lime" size="md">
            <Sparkles />
          </IconTile>
          <div className="min-w-0 flex-1">
            <p className="font-black leading-snug">{text}</p>
            <Button size="sm" className="mt-2" onClick={loadNewBuild}>
              {reload}
            </Button>
          </div>
          <button
            type="button"
            aria-label={later}
            onClick={() => useOffer.setState({ useWords: null })}
            className="grid size-8 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-2"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
      {/* What it stands above: an element, so that the card is measured again when this grows (`toast-room.ts`). */}
      <div
        style={{
          height: offset === null ? ABOVE_TAB_BAR : `max(${ABOVE_TAB_BAR}, ${offset}px)`,
        }}
      />
    </>
  );
}

function useNewVersion() {
  const { t } = useTranslation("common");
  return {
    text: t("version.newBuild"),
    reload: t("version.update"),
    later: t("version.later"),
  };
}

function useOldPage() {
  const { t } = useTranslation("common");
  return {
    text: t("version.oldPageBody"),
    reload: t("version.reload"),
    later: t("version.later"),
  };
}

function useOldServer() {
  const { t } = useTranslation("common");
  return {
    text: t("version.oldServerBody"),
    reload: t("version.reload"),
    later: t("version.later"),
  };
}

const WORDS = {
  CLIENT_OUTDATED: useOldPage,
  SERVER_OUTDATED: useOldServer,
  NEW_BUILD: useNewVersion,
} satisfies Record<VersionMismatch | "NEW_BUILD", UseWords>;
