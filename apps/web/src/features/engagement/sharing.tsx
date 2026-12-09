import { useQueryClient } from "@tanstack/react-query";
import { engagement } from "@tokuly/api";
import type { Subject } from "@tokuly/core/engagement";
import type { TFunction } from "i18next";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { onDemand } from "#/components/on-demand";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { recordShare } from "./api";

// Loaded when someone first sends to a chat: chat itself uses this feature (reports, links).
const ShareToChat = onDemand(
  () => import("#/features/chat").then((module) => module.ShareToChat),
  "toast",
);

/** The full address of a page of this app (see `SubjectMenuOptions.path`). */
export function appLink(path: string): string {
  return new URL(path, window.location.origin).href;
}

/**
 * "Send to a friend" for any subject, for menus that have their own share
 * entry: render `sheet` once and call `open()` from the menu item. `path`:
 * this app's page of the subject, when the server's link points elsewhere.
 *
 *   const toChat = useShareToChat(subject, video.title);
 *   …{ label: t("engagement:share.chat"), onSelect: toChat.open }…
 *   {toChat.sheet}
 */
export function useShareToChat(subject: Subject, title?: string, path?: string) {
  const [open, setOpen] = useState(false);
  // Kept mounted after the first opening, so the sheet can animate out.
  const [used, setUsed] = useState(false);
  return {
    open: () => {
      setUsed(true);
      setOpen(true);
    },
    sheet: used ? (
      <Suspense fallback={null}>
        <ShareToChat
          open={open}
          onOpenChange={setOpen}
          share={path ? { subject, url: appLink(path) } : { subject }}
          title={title}
        />
      </Suspense>
    ) : null,
  };
}

/** Puts text on the clipboard, also where the async clipboard API is unavailable (older browsers, a lost focus). */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.append(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    return copied;
  }
}

/**
 * Copies the link `link` answers with (it records the share first) and says so; a share that
 * could not be recorded, or a clipboard that refuses, is a toast too. `t` is engagement's.
 */
export async function copyLink(link: () => Promise<string>, t: TFunction<"engagement">) {
  try {
    if (await copyText(await link())) toast.success(t("share.copied"));
    else toast.error(t("share.copyFailed"));
  } catch (error) {
    toast.error(errorMessage(error, { namespace: "engagement" }));
  }
}

/**
 * Records a share of `subject` and copies its link (this app's `path` for it, when given).
 * For menus that offer "copy link" themselves.
 */
export function useCopySubjectLink(subject: Subject, path?: string): () => Promise<void> {
  const { t } = useTranslation("engagement");
  const queryClient = useQueryClient();
  return () =>
    copyLink(async () => {
      const url = await recordShare(queryClient, subject, engagement.ShareTarget.LINK_COPY);
      return path ? appLink(path) : url;
    }, t);
}
