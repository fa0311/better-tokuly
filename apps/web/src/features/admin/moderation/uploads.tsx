import { useMutation } from "@tanstack/react-query";
import { admin } from "@tokuly/api";
import { byteSize } from "@tokuly/core/format/bytes";
import { Download, ExternalLink, Eye } from "lucide-react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { errorMessage } from "#/lib/errors";
import { focusOnOpen } from "#/lib/focus";
import { useTranslation } from "#/lib/use-translation";
import { moderationClient } from "../api";
import { formatDateTime } from "../format";
import { Section } from "../ui/console-page";
import { ToneChip } from "../ui/tone";
import { SealedChip } from "./opened";

/** What opened a case besides reports, and that it goes before the others. */
export function ScreeningChips({ moderationCase }: { moderationCase: admin.ModerationCase }) {
  const { t } = useTranslation("admin");
  return (
    <>
      {moderationCase.urgent && <ToneChip tone="danger">{t("moderation.uploads.urgent")}</ToneChip>}
      {moderationCase.automatic && (
        <ToneChip tone="info">{t("moderation.uploads.automatic")}</ToneChip>
      )}
    </>
  );
}

/** The uploads of a case, with what screening found in them. */
export function Uploads({
  caseId,
  uploads,
  isOpen,
}: {
  caseId: string;
  uploads: admin.CaseUpload[];
  isOpen: boolean;
}) {
  const { t } = useTranslation("admin");
  if (uploads.length === 0) return null;
  return (
    <Section title={t("moderation.uploads.title", { count: uploads.length })}>
      <ul className="divide-y divide-line">
        {uploads.map((upload) => (
          <Upload key={upload.assetId} caseId={caseId} upload={upload} />
        ))}
      </ul>
      {uploads.some((upload) => upload.screenedAt) && (
        <p className="border-t-2 border-line p-4 text-sm text-ink-soft">
          {t("moderation.uploads.noAge")}
        </p>
      )}
      {isOpen && uploads.some((upload) => upload.held) && (
        <p className="border-t-2 border-line p-4 text-sm text-ink-soft">
          {t("moderation.uploads.heldHint")}
        </p>
      )}
      {isOpen && uploads.some((upload) => upload.refused) && (
        <p className="border-t-2 border-line p-4 text-sm text-ink-soft">
          {t("moderation.uploads.refusedHint")}
        </p>
      )}
    </Section>
  );
}

/** What there is to say about a file of a secret talk that came with a report. */
const SEALED_HINTS: Partial<Record<admin.SealedCheck, "unverified" | "mismatch" | "opening">> = {
  [admin.SealedCheck.NOT_CHECKED]: "unverified",
  [admin.SealedCheck.DOES_NOT_MATCH]: "mismatch",
  [admin.SealedCheck.PENDING]: "opening",
};

const unopened = (check: admin.SealedCheck) =>
  check === admin.SealedCheck.DOES_NOT_MATCH || check === admin.SealedCheck.PENDING;

function Upload({ caseId, upload }: { caseId: string; upload: admin.CaseUpload }) {
  const { t, i18n } = useTranslation("admin");
  // Nobody is shown it by opening the case: what is held may be hard to look
  // at, and who looked is written to the audit log.
  const look = useMutation({
    mutationFn: () => moderationClient().viewCaseUpload({ caseId, assetId: upload.assetId }),
    onError: (error) => toast.error(errorMessage(error, { namespace: "admin" })),
  });
  const { image, videoUrl, audioUrl, fileUrl } = look.data ?? {};
  const hint = SEALED_HINTS[upload.check];
  // What an upload shown as a picture or a video is says the picture itself.
  const kept = [upload.fileName, upload.contentType, byteSize(upload.sizeBytes, i18n.language)];
  return (
    <li className="flex flex-col gap-3 p-4" data-testid="case-upload">
      <div className="flex flex-wrap items-center gap-1.5">
        <SealedChip check={upload.check} />
        {upload.held && <ToneChip tone="warn">{t("moderation.uploads.held")}</ToneChip>}
        {upload.refused && <ToneChip tone="warn">{t("moderation.uploads.refused")}</ToneChip>}
        {upload.knownMatch && <ToneChip tone="danger">{t("moderation.uploads.known")}</ToneChip>}
        {upload.model && (
          <>
            <Score name={t("moderation.uploads.sexual")} value={upload.sexualScore} />
            <Score name={t("moderation.uploads.violence")} value={upload.violenceScore} />
          </>
        )}
      </div>
      {hint && <p className="text-sm text-ink-soft">{t(`moderation.uploads.${hint}`)}</p>}
      {upload.fileName && <p className="text-sm break-all">{kept.filter(Boolean).join(" · ")}</p>}
      {look.data ? (
        // It takes the place of the button that was pressed, and the focus with it.
        <div ref={focusOnOpen} tabIndex={-1} className="flex flex-col outline-none">
          {videoUrl ? (
            <video
              src={videoUrl}
              poster={image?.url}
              controls
              className="max-h-96 self-start rounded-xl bg-surface-2"
            />
          ) : audioUrl ? (
            <audio src={audioUrl} controls className="w-full max-w-md" />
          ) : (
            image && (
              <img
                src={image.url}
                alt={t("moderation.uploads.pictureAlt")}
                className="max-h-96 max-w-full self-start rounded-xl bg-surface-2 object-contain"
              />
            )
          )}
        </div>
      ) : upload.viewable ? (
        <Button
          size="sm"
          variant="secondary"
          className="self-start"
          icon={<Eye className="size-4" />}
          loading={look.isPending}
          onClick={() => look.mutate()}
        >
          {t("moderation.uploads.show")}
        </Button>
      ) : (
        !unopened(upload.check) && (
          <p className="text-sm text-ink-faint">{t("moderation.uploads.gone")}</p>
        )
      )}
      {fileUrl && (
        <a
          href={fileUrl}
          download={upload.fileName}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-bold text-brand hover:underline"
        >
          <Download className="size-4 shrink-0" />
          {t("moderation.uploads.save")}
        </a>
      )}
      {upload.remoteUrl && (
        <p className="text-sm text-ink-soft">
          {t("moderation.uploads.elsewhere")}{" "}
          <span className="font-mono text-xs break-all select-all">{upload.remoteUrl}</span>
        </p>
      )}
      {upload.shownIn.length > 0 && (
        <div className="flex flex-col items-start gap-1 text-sm">
          <p className="text-xs font-bold text-ink-soft">{t("moderation.uploads.shownIn")}</p>
          {upload.shownIn.map((place) => (
            <a
              key={place.path}
              href={place.path}
              target="_blank"
              rel="noreferrer"
              className="inline-flex max-w-full items-center gap-1.5 font-bold text-brand hover:underline"
            >
              <ExternalLink className="size-4 shrink-0" />
              <span className="truncate">{place.title || t("moderation.untitled")}</span>
            </a>
          ))}
        </div>
      )}
      {(upload.screenedAt || upload.viewable) && (
        <p className="text-xs text-ink-faint">
          {upload.screenedAt
            ? t("moderation.uploads.screened", {
                time: formatDateTime(i18n.language, upload.screenedAt),
                model: upload.model || t("moderation.uploads.list"),
              })
            : t("moderation.uploads.notScreened")}
        </p>
      )}
    </li>
  );
}

function Score({ name, value }: { name: string; value: number }) {
  return (
    <ToneChip>
      {name} <span className="font-black tabular-nums">{Math.round(value * 100)}%</span>
    </ToneChip>
  );
}
