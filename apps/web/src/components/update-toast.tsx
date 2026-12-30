import { Sparkles, X } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { loadNewBuild } from "#/lib/deploy";
import { useTranslation } from "#/lib/use-translation";
import { useVersionNotice } from "#/lib/version-notice";

/** One place for every offer to load a newer Tokuly: a later one takes the earlier one's. */
const TOAST_ID = "pwa:update";

/** Offers to reload into a newer Tokuly. It stays until it is answered; "later" leaves the page alone. */
export function offerReload(Words: () => { text: string; reload: string; later: string }): void {
  toast.custom(() => <UpdateToast useWords={Words} />, {
    id: TOAST_ID,
    duration: Number.POSITIVE_INFINITY,
    // It can wait: over a keyboard it would lie on what is being written. Unseen, not gone: sonner measures it.
    className: "typing:invisible!",
  });
}

function UpdateToast({
  useWords,
}: {
  useWords: () => { text: string; reload: string; later: string };
}) {
  const { text, reload, later } = useWords();
  return (
    <div className="flex w-full items-start gap-3 p-3">
      <span className="sticker-sm grid size-10 shrink-0 place-items-center rounded-2xl bg-lime text-[#17122b]">
        <Sparkles className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-black leading-snug">{text}</p>
        <Button size="sm" className="mt-2" onClick={loadNewBuild}>
          {reload}
        </Button>
      </div>
      <button
        type="button"
        aria-label={later}
        onClick={() => toast.dismiss(TOAST_ID)}
        className="grid size-8 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-2"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

/**
 * On every page, signed in or not: while the page and the server do not speak the same version and
 * the page does not reload by itself, says why nothing goes through and offers the reload. The line
 * (`OfflineLine`) stays when it is put away.
 */
export function VersionToast() {
  const mismatch = useVersionNotice();
  useEffect(() => {
    if (mismatch) offerReload(mismatch === "CLIENT_OUTDATED" ? useOldPage : useOldServer);
  }, [mismatch]);
  return null;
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
