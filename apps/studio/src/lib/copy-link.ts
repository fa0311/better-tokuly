import { common, engagement } from "@tokuly/api";
import { toast } from "sonner";
import { engagementClient } from "./api";
import { WEB_URL } from "./config";
import { copyText } from "./desktop";
import i18n from "./i18n";

/** Something of the streamer's with a page on the web. */
interface Page {
  shortId: string;
  id: string;
}

/** A stream's page on the web, where viewers watch it and wait for a planned one. */
export const streamUrl = ({ shortId }: Pick<Page, "shortId">) => `${WEB_URL}/live/${shortId}`;

export const clipUrl = ({ shortId }: Pick<Page, "shortId">) => `${WEB_URL}/clip/${shortId}`;

export const copyStreamLink = (stream: Page) =>
  copyLink(streamUrl(stream), { type: common.SubjectType.LIVE_STREAM, id: stream.id });

export const copyClipLink = (clip: Page) =>
  copyLink(clipUrl(clip), { type: common.SubjectType.CLIP, id: clip.id });

/**
 * Copies the link of a page, to announce it. The share is counted as everywhere else, but after the
 * copy: a webview lets a page write to the clipboard only right after the press.
 */
async function copyLink(
  url: string,
  subject: { type: common.SubjectType; id: string },
): Promise<void> {
  if (!(await copyText(url))) {
    toast.error(i18n.t("studio:link.copyFailed"));
    return;
  }
  toast.success(i18n.t("studio:link.copied"));
  // Counting is best effort: the link is on the clipboard either way.
  await engagementClient()
    .recordShare({ subject, target: engagement.ShareTarget.LINK_COPY })
    .catch(() => {});
}
