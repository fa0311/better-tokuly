import { useMutation, useQueryClient } from "@tanstack/react-query";
import { common, geo, media, type Timestamp, toDate } from "@tokuly/api";
import {
  footprintKeys,
  importFormatKey,
  importKeys,
  importProgress,
  importRunning,
  importStatusKey,
  suggestionsOfImport,
} from "@tokuly/core/footprints";
import { FOOTPRINT_ANSWERS } from "@tokuly/core/footprints/answers";
import { formatDate, formatNumber } from "@tokuly/core/format";
import { labelMeta, placeKeys } from "@tokuly/core/places";
import { FileUp } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { confirm } from "#/components/confirm";
import { DecisionPlace, useDecided } from "#/components/decided";
import { SwitchRow } from "#/components/form-rows";
import { NotRead, notRead, Page, Section } from "#/components/page";
import { ProgressBar } from "#/components/progress-bar";
import { toast } from "#/components/toast";
import { useAccountTimeZone } from "#/features/history/data";
import { type PickedFile, pickFile } from "#/features/media/files";
import { uploadPicked } from "#/features/media/upload";
import { asAccount, placeClient, useSuggestions } from "#/features/places/data";
import { errorMessage, reasonText } from "#/lib/errors";
import { say } from "#/lib/say";
import { importClient, NS, useImports } from "./data";

/** Suggestions shown per import before "show more". */
const SUGGESTIONS_SHOWN = 10;

/**
 * 「インポート」 in settings (#952), as on the web: a Google Takeout archive,
 * a Google Maps Timeline export or a GPX file picked from the phone,
 * uploaded with progress and read in the background; each import's summary,
 * its sharing switch, its place suggestions to add or drop, and a way to
 * stop or undo it. The rules are `@tokuly/core/footprints`.
 */
export function ImportScreen() {
  const { t } = useTranslation(NS);
  const imports = useImports();
  const list = imports.data ?? [];
  return (
    <Page testID="import-screen">
      <Text className="px-1 text-sm leading-relaxed text-ink-soft">{t("import.lead")}</Text>
      <Bullets
        title={t("import.howTitle")}
        lines={[t("import.how.timeline"), t("import.how.takeout"), t("import.how.gpx")]}
      />
      <Bullets
        title={t("import.privacyTitle")}
        lines={[t("import.privacy.own"), t("import.privacy.deleted"), t("import.privacy.places")]}
      />
      <NewImport running={list.some(importRunning)} />
      <Text className="mt-2 px-1 text-xs font-black tracking-wider text-ink-soft">
        {t("import.historyTitle")}
      </Text>
      {notRead(imports) ? (
        <NotRead query={imports} compact />
      ) : list.length === 0 ? (
        <Text className="rounded-card bg-surface p-4 text-sm text-ink-soft">
          {t("import.empty")}
        </Text>
      ) : (
        list.map((item) => <ImportCard key={item.id} item={item} />)
      )}
    </Page>
  );
}

function Bullets({ title, lines }: { title: string; lines: string[] }) {
  return (
    <View className="gap-1.5 rounded-card bg-surface p-4">
      <Heading level={3}>{title}</Heading>
      {lines.map((line) => (
        <Text key={line} className="text-sm leading-relaxed text-ink-soft">
          ・{line}
        </Text>
      ))}
    </View>
  );
}

/** The share switch (off by default), the file, the upload with its progress. */
function NewImport({ running }: { running: boolean }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [shared, setShared] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);

  const start = useMutation({
    mutationFn: async (file: PickedFile) => {
      setProgress(0);
      // The file and the import belong to the account that picked it: both go through its own
      // API, whoever is signed in by the time the upload is done.
      return asAccount(async (account) => {
        const asset = await uploadPicked(
          account,
          media.AssetPurpose.LOCATION_IMPORT,
          { uri: file.uri, name: file.name, type: file.contentType ?? "" },
          { onProgress: setProgress },
        );
        setProgress(1);
        return account.api.service(geo.ImportService).startImport({ assetId: asset.id, shared });
      });
    },
    onSuccess: (answer) => {
      if (!answer) return;
      say(FOOTPRINT_ANSWERS, "import.started");
      void queryClient.invalidateQueries({ queryKey: importKeys.all });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
    onSettled: () => setProgress(null),
  });
  // Any file: the server tells the format from its content, and phones call GPX files many names.
  const pick = async () => {
    const file = await pickFile().catch((error: unknown) => {
      toast.error(errorMessage(error));
      return null;
    });
    if (file) start.mutate(file);
  };

  return (
    <Section>
      <SwitchRow
        label={t("import.share")}
        hint={t("import.shareHint")}
        value={shared}
        disabled={start.isPending}
        onChange={setShared}
        testID="import-share"
      />
      <View className="gap-2 p-4 pt-1">
        {progress === null ? (
          <>
            <Button
              icon={<FileUp size={20} color="#ffffff" />}
              disabled={running}
              onPress={() => void pick()}
              testID="import-choose"
            >
              {t("import.choose")}
            </Button>
            <Text className="text-xs text-ink-faint">
              {running ? reasonText("IMPORT_RUNNING") : t("import.chooseHint")}
            </Text>
          </>
        ) : (
          <View className="gap-2" testID="import-upload">
            <Text className="text-sm font-bold text-ink">
              {progress < 1
                ? t("import.uploading", { percent: Math.round(progress * 100) })
                : t("import.starting")}
            </Text>
            <View className="flex-row">
              <ProgressBar tone="lime" value={progress} label={t("import.uploadLabel")} />
            </View>
          </View>
        )}
      </View>
    </Section>
  );
}

function ImportCard({ item }: { item: geo.Import }) {
  const { t, i18n } = useTranslation(NS);
  const queryClient = useQueryClient();
  const zone = useAccountTimeZone();
  const day = (at: Timestamp | undefined) =>
    formatDate(i18n.language, toDate(at), "dateWords", zone) ?? "";
  const running = importRunning(item);
  const completed = item.status === geo.ImportStatus.COMPLETED;
  const formats = [...new Set(item.formats.map(importFormatKey))];
  const refresh = (answer: unknown) => {
    if (!answer) return;
    for (const queryKey of [importKeys.all, footprintKeys.all, placeKeys.all])
      void queryClient.invalidateQueries({ queryKey });
  };
  const fail = (error: Error) => toast.error(errorMessage(error, { namespace: NS }));

  const share = useMutation({
    mutationFn: (on: boolean) =>
      asAccount(() => importClient().setImportShared({ importId: item.id, shared: on })),
    onSuccess: (answer) => {
      if (answer) say(FOOTPRINT_ANSWERS, "import.shareSaved");
      refresh(answer);
    },
    onError: fail,
  });
  const cancel = useMutation({
    mutationFn: () => asAccount(() => importClient().cancelImport({ importId: item.id })),
    onSuccess: (answer) => {
      if (answer) say(FOOTPRINT_ANSWERS, "import.cancelled");
      refresh(answer);
    },
    onError: fail,
  });
  const undo = useMutation({
    mutationFn: () => asAccount(() => importClient().undoImport({ importId: item.id })),
    onSuccess: (answer) => {
      if (answer) say(FOOTPRINT_ANSWERS, "import.undone");
      refresh(answer);
    },
    onError: fail,
  });
  // Stopping drops what was read so far, as the web asks first (#1066): a tap alone does not.
  const confirmCancel = () =>
    void confirm({
      title: t("import.cancelTitle"),
      description: t("import.cancelBody"),
      confirmLabel: t("import.cancel"),
      cancelLabel: t("import.cancelUpload"),
      danger: true,
      send: () => cancel.mutateAsync(),
    });
  const confirmUndo = () =>
    void confirm({
      title: t("import.undoTitle"),
      description: t("import.undoBody"),
      confirmLabel: t("import.undoConfirm"),
      cancelLabel: t("import.cancelUpload"),
      danger: true,
      send: () => undo.mutateAsync(),
    });

  return (
    <View
      className="gap-2 rounded-card bg-surface p-4"
      testID={`import-${importStatusKey(item.status)}`}
    >
      <View className="flex-row items-start gap-2">
        <View className="min-w-0 flex-1">
          <Text className="font-black text-ink" numberOfLines={1}>
            {item.fileName}
          </Text>
          <Text className="text-xs text-ink-faint">
            {[...formats.map((key) => t(`import.formats.${key}`)), day(item.createdAt)]
              .filter(Boolean)
              .join(" · ")}
          </Text>
          {item.broughtInBy && (
            <Text className="text-xs text-ink-faint">
              {t("import.broughtInBy", { name: item.broughtInBy.name })}
            </Text>
          )}
        </View>
        <Chip>{t(`import.status.${importStatusKey(item.status)}`)}</Chip>
      </View>

      {running && (
        <View className="gap-1.5">
          <View className="flex-row">
            <ProgressBar
              tone="lime"
              value={importProgress(item) ?? 0}
              label={t("import.progressLabel")}
            />
          </View>
          <Text className="text-xs text-ink-soft">
            {t("import.points", { count: Number(item.pointsRead) })}
          </Text>
          <View className="flex-row">
            <Button
              variant="secondary"
              size="sm"
              loading={cancel.isPending}
              onPress={confirmCancel}
              testID="import-cancel"
            >
              {t("import.cancel")}
            </Button>
          </View>
        </View>
      )}

      {item.status === geo.ImportStatus.FAILED && (
        <Text className="text-sm text-danger">
          {reasonText(item.error, { namespace: NS }) ?? reasonText("generic")}
        </Text>
      )}

      {completed && (
        <>
          <Text className="font-black text-ink" testID="import-summary">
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
          </Text>
          {item.oldestAt && item.newestAt && (
            <Text className="-mt-1 text-xs text-ink-faint">
              {t("import.span", { from: day(item.oldestAt), to: day(item.newestAt) })}
            </Text>
          )}
          <Section onSheet>
            <SwitchRow
              label={t("import.share")}
              hint={t("import.shareHint")}
              value={share.isPending ? Boolean(share.variables) : item.shared}
              disabled={share.isPending}
              onChange={(on) => share.mutate(on)}
              testID="import-card-share"
            />
          </Section>
          {item.suggestionCount > 0 && <ImportSuggestions importId={item.id} />}
          <View className="flex-row">
            <Button variant="ghost" size="sm" onPress={confirmUndo} testID="import-undo">
              {t("import.undo")}
            </Button>
          </View>
        </>
      )}
    </View>
  );
}

/** The place suggestions of one import: added (as a private place) or dropped, one by one. */
function ImportSuggestions({ importId }: { importId: string }) {
  const { t } = useTranslation(NS);
  const { t: place } = useTranslation("places");
  const queryClient = useQueryClient();
  const [shown, setShown] = useState(SUGGESTIONS_SHOWN);
  const query = useSuggestions();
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
  const refresh = () => void queryClient.invalidateQueries({ queryKey: placeKeys.all });
  const fail = (error: Error) => toast.error(errorMessage(error, { namespace: NS }));

  const accept = useMutation({
    mutationFn: (suggestion: geo.PlaceSuggestion) =>
      asAccount(() =>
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
      ),
    onSuccess: (answer, suggestion) => {
      if (!answer) return;
      waiting.decide(suggestion, t("import.registered"));
      say(FOOTPRINT_ANSWERS, "import.accepted", { name: answer.place?.name ?? "" });
      refresh();
    },
    onError: fail,
  });
  const dismiss = useMutation({
    mutationFn: (suggestion: geo.PlaceSuggestion) =>
      asAccount(() =>
        waiting.hold(
          placeClient().dismissPlaceSuggestion({ suggestionId: suggestion.id }),
          suggestion,
        ),
      ),
    onSuccess: (answer, suggestion) => {
      if (!answer) return;
      waiting.decide(suggestion, t("import.dismissed"));
      refresh();
    },
    onError: fail,
  });

  if (notRead(query)) return <NotRead compact query={query} namespace={NS} loading={null} />;
  if (waiting.rows.length === 0) return null;
  return (
    <View className="gap-2">
      <Heading level={4}>{t("import.suggestionsTitle", { count: suggestions.length })}</Heading>
      {waiting.rows.slice(0, shown).map((suggestion) => (
        <View
          key={suggestion.id}
          className="gap-2 rounded-2xl bg-surface-2 p-3"
          testID="import-suggestion"
        >
          <View className="flex-row items-center gap-3">
            <Text className="text-xl">{labelMeta(suggestion.suggestedLabel).emoji || "📍"}</Text>
            <View className="min-w-0 flex-1">
              <Text className="font-bold text-ink">{nameOf(suggestion)}</Text>
              {detailOf(suggestion) !== "" && (
                <Text className="text-xs text-ink-faint">{detailOf(suggestion)}</Text>
              )}
            </View>
          </View>
          <DecisionPlace said={waiting.saidOf(suggestion)}>
            <View className="flex-row justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                disabled={dismiss.isPending && dismiss.variables === suggestion}
                onPress={() => dismiss.mutate(suggestion)}
                testID="import-suggestion-dismiss"
              >
                {t("import.dismiss")}
              </Button>
              <Button
                variant="lime"
                size="sm"
                loading={accept.isPending && accept.variables === suggestion}
                onPress={() => accept.mutate(suggestion)}
                testID="import-suggestion-accept"
              >
                {t("import.accept")}
              </Button>
            </View>
          </DecisionPlace>
        </View>
      ))}
      {waiting.rows.length > shown && (
        <View className="flex-row">
          <Button variant="ghost" size="sm" onPress={() => setShown(shown + SUGGESTIONS_SHOWN)}>
            {t("import.more")}
          </Button>
        </View>
      )}
    </View>
  );
}
