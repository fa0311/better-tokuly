import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { common, geo, media, type Timestamp, toMillis } from "@tokuly/api";
import {
  footprintKeys,
  IMPORT_FILE_TYPES,
  importFormatKey,
  importKeys,
  importProgress,
  importQueries,
  importRunning,
  importStatusKey,
  suggestionsOfImport,
} from "@tokuly/core/footprints";
import { FOOTPRINT_ANSWERS } from "@tokuly/core/footprints/answers";
import { formatDate, formatNumber } from "@tokuly/core/format";
import { labelMeta, placeKeys, placeQueries } from "@tokuly/core/places";
import { FileUp, MapPin, ShieldCheck } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { DecisionPlace, useDecided } from "#/components/decided";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page } from "#/components/ui/page";
import { ProgressBar } from "#/components/ui/progress-bar";
import { SwitchRow } from "#/components/ui/switch";
import { useFilePicker } from "#/features/media";
import { accountTimeZone } from "#/lib/account-time";
import { errorMessage, useErrorWords } from "#/lib/errors";
import { say } from "#/lib/say";
import { uploadFile, waitForAsset } from "#/lib/upload";
import { useTranslation } from "#/lib/use-translation";
import { importClient, placeClient } from "./api";

/** How often an import being read is asked about. */
const POLL_MS = 2_000;
/** Suggestions shown per import before "show more". */
const SUGGESTIONS_SHOWN = 10;

/**
 * 「インポート」 in settings: a Google Takeout archive, a Google Maps Timeline
 * export or a GPX file read into the person's own footprints (#952). Picked,
 * uploaded with progress, then read in the background (`GetImport`, polled
 * through the list); each import's summary, its sharing switch, its place
 * suggestions to add or drop, and a way to stop or undo it.
 */
export function ImportScreen() {
  const { t } = useTranslation("footprints");
  const imports = useQuery({
    ...importQueries.list(importClient),
    refetchInterval: (query) => (query.state.data?.some(importRunning) ? POLL_MS : false),
  });
  const list = imports.data ?? [];

  return (
    <Page title={t("import.title")} back="/settings">
      <p className="px-1 text-sm leading-relaxed text-ink-soft">{t("import.lead")}</p>
      <HowTo />
      <Privacy />
      <NewImport running={list.some(importRunning)} />
      <Heading level={4} className="mt-8 mb-2 px-1">
        {t("import.historyTitle")}
      </Heading>
      {notRead(imports) ? (
        <NotRead query={imports} namespace="footprints" />
      ) : list.length === 0 ? (
        <p className="rounded-card bg-surface p-4 text-sm text-ink-soft">{t("import.empty")}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {list.map((item) => (
            <li key={item.id}>
              <ImportCard item={item} />
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}

function HowTo() {
  const { t } = useTranslation("footprints");
  return (
    <section className="mt-4 rounded-card bg-surface p-4">
      <Heading level={3}>{t("import.howTitle")}</Heading>
      <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed text-ink-soft">
        <li>{t("import.how.timeline")}</li>
        <li>{t("import.how.takeout")}</li>
        <li>{t("import.how.gpx")}</li>
      </ul>
    </section>
  );
}

function Privacy() {
  const { t } = useTranslation("footprints");
  return (
    <section className="mt-3 rounded-card bg-surface p-4">
      <Heading level={3} icon={<ShieldCheck className="text-brand" />}>
        {t("import.privacyTitle")}
      </Heading>
      <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed text-ink-soft">
        <li>{t("import.privacy.own")}</li>
        <li>{t("import.privacy.deleted")}</li>
        <li>{t("import.privacy.places")}</li>
      </ul>
    </section>
  );
}

/** The share switch (off by default), the file, the upload with its progress. */
function NewImport({ running }: { running: boolean }) {
  const { t } = useTranslation("footprints");
  const errorWords = useErrorWords();
  const queryClient = useQueryClient();
  const input = useFilePicker({
    accept: IMPORT_FILE_TYPES,
    onPick: ([file]) => {
      if (file) start.mutate(file);
    },
    testId: "import-file",
  });
  const [shared, setShared] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const abort = useRef<AbortController | null>(null);

  const start = useMutation({
    mutationFn: async (file: File) => {
      abort.current = new AbortController();
      const { signal } = abort.current;
      setProgress(0);
      const uploaded = await uploadFile(file, {
        purpose: media.AssetPurpose.LOCATION_IMPORT,
        onProgress: setProgress,
        signal,
      });
      setProgress(1);
      const asset = await waitForAsset(uploaded.id, undefined, signal);
      return importClient().startImport({ assetId: asset.id, shared });
    },
    onSuccess: () => {
      say(FOOTPRINT_ANSWERS, "import.started");
      return queryClient.invalidateQueries({ queryKey: importKeys.all });
    },
    onError: (error) => {
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error(errorMessage(error, { namespace: "footprints" }));
    },
    onSettled: () => {
      setProgress(null);
      abort.current = null;
    },
  });

  return (
    <section className="mt-3 rounded-card bg-surface p-1.5">
      <SwitchRow
        label={t("import.share")}
        hint={t("import.shareHint")}
        checked={shared}
        disabled={start.isPending}
        onChange={setShared}
      />
      <div className="p-2.5">
        {input.node}
        {progress === null ? (
          <>
            <Button icon={<FileUp className="size-5" />} disabled={running} onClick={input.open}>
              {t("import.choose")}
            </Button>
            <p className="mt-2 px-1 text-xs text-ink-faint">
              {running ? errorWords.reason("IMPORT_RUNNING") : t("import.chooseHint")}
            </p>
          </>
        ) : (
          <div data-testid="import-upload">
            <p className="text-sm font-bold">
              {progress < 1
                ? t("import.uploading", { percent: Math.round(progress * 100) })
                : t("import.starting")}
            </p>
            <ProgressBar
              tone="lime"
              value={progress}
              label={t("import.uploadLabel")}
              className="mt-2"
            />
            <Button
              variant="ghost"
              size="sm"
              className="mt-2"
              disabled={progress >= 1}
              onClick={() => abort.current?.abort()}
            >
              {t("import.cancelUpload")}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}

function ImportCard({ item }: { item: geo.Import }) {
  const { t, i18n } = useTranslation("footprints");
  const errorWords = useErrorWords();
  const day = (at: Timestamp | undefined) => dayOf(at, i18n.language);
  const queryClient = useQueryClient();
  const [undoing, setUndoing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const running = importRunning(item);
  const completed = item.status === geo.ImportStatus.COMPLETED;
  const formats = [...new Set(item.formats.map(importFormatKey))];
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: importKeys.all }),
      queryClient.invalidateQueries({ queryKey: footprintKeys.all }),
      queryClient.invalidateQueries({ queryKey: placeKeys.all }),
    ]);
  const fail = (error: Error) => toast.error(errorMessage(error, { namespace: "footprints" }));

  const share = useMutation({
    mutationFn: (on: boolean) => importClient().setImportShared({ importId: item.id, shared: on }),
    onSuccess: () => {
      say(FOOTPRINT_ANSWERS, "import.shareSaved");
      return refresh();
    },
    onError: fail,
  });
  const cancel = useMutation({
    mutationFn: () => importClient().cancelImport({ importId: item.id }),
    onSuccess: () => {
      say(FOOTPRINT_ANSWERS, "import.cancelled");
      return refresh();
    },
    onError: fail,
  });
  const undo = useMutation({
    mutationFn: () => importClient().undoImport({ importId: item.id }),
    onSuccess: () => {
      say(FOOTPRINT_ANSWERS, "import.undone");
      return refresh();
    },
    onError: fail,
  });

  return (
    <article
      className="rounded-card bg-surface p-4"
      data-testid="import"
      data-status={importStatusKey(item.status)}
      aria-label={item.fileName}
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate font-black">{item.fileName}</p>
          <p className="text-xs text-ink-faint">
            {[...formats.map((key) => t(`import.formats.${key}`)), day(item.createdAt)]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {item.broughtInBy && (
            <p className="text-xs text-ink-faint">
              {t("import.broughtInBy", { name: item.broughtInBy.name })}
            </p>
          )}
        </div>
        <span className="shrink-0 rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-black">
          {t(`import.status.${importStatusKey(item.status)}`)}
        </span>
      </div>

      {running && (
        <div className="mt-3">
          <ProgressBar
            tone="lime"
            value={importProgress(item) ?? 0}
            label={t("import.progressLabel")}
          />
          <p className="mt-1.5 text-xs text-ink-soft">
            {t("import.points", { count: Number(item.pointsRead) })}
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-2"
            onClick={() => setCancelling(true)}
          >
            {t("import.cancel")}
          </Button>
          <ConfirmDialog
            open={cancelling}
            onOpenChange={setCancelling}
            title={t("import.cancelTitle")}
            description={t("import.cancelBody")}
            confirmLabel={t("import.cancel")}
            danger
            send={() => cancel.mutateAsync()}
          />
        </div>
      )}

      {item.status === geo.ImportStatus.FAILED && (
        <p className="mt-2 text-sm text-danger">
          {errorWords.reason(item.error, { namespace: "footprints" }) ??
            errorWords.reason("generic")}
        </p>
      )}

      {completed && (
        <>
          <p className="mt-3 font-black" data-testid="import-summary">
            {Number(item.newCellCount) > 0
              ? t("import.summary", {
                  cells: t("import.summaryCells", {
                    count: Number(item.newCellCount),
                    formatted: formatNumber(i18n.language, Number(item.newCellCount)),
                  }),
                  countries: t("import.summaryCountries", { count: item.newCountryCount }),
                  regions: t("import.summaryRegions", { count: item.newAdmin1Count }),
                })
              : t("import.nothingNew")}
          </p>
          {item.oldestAt && item.newestAt && (
            <p className="mt-0.5 text-xs text-ink-faint">
              {t("import.span", { from: day(item.oldestAt), to: day(item.newestAt) })}
            </p>
          )}
          <div className="-mx-2.5 mt-2">
            <SwitchRow
              label={t("import.share")}
              hint={t("import.shareHint")}
              checked={share.isPending ? Boolean(share.variables) : item.shared}
              disabled={share.isPending}
              onChange={(on) => share.mutate(on)}
            />
          </div>
          {item.suggestionCount > 0 && <ImportSuggestions importId={item.id} />}
          <Button variant="ghost" size="sm" className="mt-2" onClick={() => setUndoing(true)}>
            {t("import.undo")}
          </Button>
          <ConfirmDialog
            open={undoing}
            onOpenChange={setUndoing}
            title={t("import.undoTitle")}
            description={t("import.undoBody")}
            confirmLabel={t("import.undoConfirm")}
            danger
            send={() => undo.mutateAsync()}
          />
        </>
      )}
    </article>
  );
}

/** The place suggestions of one import: added (as a private place) or dropped, one by one. */
function ImportSuggestions({ importId }: { importId: string }) {
  const { t } = useTranslation("footprints");
  const { t: place } = useTranslation("places");
  const queryClient = useQueryClient();
  const [shown, setShown] = useState(SUGGESTIONS_SHOWN);
  const query = useQuery(placeQueries.suggestions(placeClient));
  const suggestions = suggestionsOfImport(query.data?.suggestions ?? [], importId);
  const waiting = useDecided(suggestions, ({ id }) => id);
  const nameOf = (suggestion: geo.PlaceSuggestion) =>
    suggestion.suggestedName || place(`labels.${labelMeta(suggestion.suggestedLabel).key}`);
  // The address the export gave, else how often it was visited (a GPX waypoint has neither).
  const detailOf = (suggestion: geo.PlaceSuggestion) =>
    suggestion.address ||
    (suggestion.visitCount > 0
      ? t("import.suggestionVisits", { count: suggestion.visitCount })
      : "");
  const refresh = () => queryClient.invalidateQueries({ queryKey: placeKeys.all });
  const fail = (error: Error) => toast.error(errorMessage(error, { namespace: "footprints" }));

  const accept = useMutation({
    mutationFn: (suggestion: geo.PlaceSuggestion) =>
      waiting.hold(
        placeClient().createPlace({
          name: nameOf(suggestion),
          label: suggestion.suggestedLabel || geo.PlaceLabel.CUSTOM,
          center: suggestion.center,
          visibility: common.Visibility.PRIVATE,
          suggestionId: suggestion.id,
        }),
        suggestion,
      ),
    onSuccess: (response, suggestion) => {
      waiting.decide(suggestion, t("import.registered"));
      say(FOOTPRINT_ANSWERS, "import.accepted", { name: response.place?.name ?? "" });
      return refresh();
    },
    onError: fail,
  });
  const dismiss = useMutation({
    mutationFn: (suggestion: geo.PlaceSuggestion) =>
      waiting.hold(
        placeClient().dismissPlaceSuggestion({ suggestionId: suggestion.id }),
        suggestion,
      ),
    onSuccess: (_, suggestion) => {
      waiting.decide(suggestion, t("import.dismissed"));
      return refresh();
    },
    onError: fail,
  });

  if (notRead(query))
    return <NotRead compact query={query} namespace="footprints" loading={null} />;
  if (waiting.rows.length === 0) return null;
  return (
    <section
      className="mt-3"
      aria-label={t("import.suggestionsTitle", { count: suggestions.length })}
    >
      <Heading level={4}>{t("import.suggestionsTitle", { count: suggestions.length })}</Heading>
      <ul className="mt-2 flex flex-col gap-2">
        {waiting.rows.slice(0, shown).map((suggestion) => (
          <li
            key={suggestion.id}
            className="rounded-2xl bg-surface-2 p-3"
            data-testid="import-suggestion"
          >
            <div className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface text-lg">
                {labelMeta(suggestion.suggestedLabel).emoji || <MapPin className="size-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-bold leading-snug break-words">{nameOf(suggestion)}</p>
                {detailOf(suggestion) && (
                  <p className="text-xs text-ink-faint break-words">{detailOf(suggestion)}</p>
                )}
              </div>
            </div>
            <DecisionPlace said={waiting.saidOf(suggestion)} className="mt-2 text-sm">
              <div className="flex justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={dismiss.isPending && dismiss.variables === suggestion}
                  onClick={() => dismiss.mutate(suggestion)}
                >
                  {t("import.dismiss")}
                </Button>
                <Button
                  variant="lime"
                  size="sm"
                  loading={accept.isPending && accept.variables === suggestion}
                  onClick={() => accept.mutate(suggestion)}
                >
                  {t("import.accept")}
                </Button>
              </div>
            </DecisionPlace>
          </li>
        ))}
      </ul>
      {waiting.rows.length > shown && (
        <Button
          variant="ghost"
          size="sm"
          className="mt-2"
          onClick={() => setShown(shown + SUGGESTIONS_SHOWN)}
        >
          {t("import.more")}
        </Button>
      )}
    </section>
  );
}

/** A day on the account's calendar, in the language shown ("2024年3月2日", "Mar 2, 2024"). */
function dayOf(at: Timestamp | undefined, language: string): string {
  if (!at) return "";
  return formatDate(language, toMillis(at), "dateWords", accountTimeZone());
}
