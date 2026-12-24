import { common, engagement, type live } from "@tokuly/api";
import { toast } from "sonner";
import { engagementClient } from "#/lib/api";
import { WEB_URL } from "#/lib/config";
import { copyText } from "#/lib/desktop";
import i18n from "#/lib/i18n";

/** A stream's page on the web, where viewers watch it and wait for a planned one. */
export const streamUrl = (stream: Pick<live.StreamSummary, "shortId">) =>
  `${WEB_URL}/live/${stream.shortId}`;

/**
 * Copies the link of a stream's page, to announce it. The share is counted as everywhere else, but
 * after the copy: a webview lets a page write to the clipboard only right after the press.
 */
export async function copyStreamLink(stream: live.StreamSummary): Promise<void> {
  if (!(await copyText(streamUrl(stream)))) {
    toast.error(i18n.t("studio:stream.copyFailed"));
    return;
  }
  toast.success(i18n.t("studio:stream.linkCopied"));
  // Counting is best effort: the link is on the clipboard either way.
  await engagementClient()
    .recordShare({
      subject: { type: common.SubjectType.LIVE_STREAM, id: stream.id },
      target: engagement.ShareTarget.LINK_COPY,
    })
    .catch(() => {});
}
