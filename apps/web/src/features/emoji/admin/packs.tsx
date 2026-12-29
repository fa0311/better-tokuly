import { useStore } from "@tanstack/react-form";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { emoji as emojiApi, media, toDate } from "@tokuly/api";
import { emojiKeys } from "@tokuly/core/emoji";
import { EMOJI_CATEGORY_MAX, emojiCategoryRule } from "@tokuly/core/emoji/rules";
import { byteSize } from "@tokuly/core/format/bytes";
import { formatterLocale } from "@tokuly/i18n/language";
import { Download, FileArchive, Upload } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useHandleOf } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { ProgressBar } from "#/components/ui/progress-bar";
import { Row } from "#/components/ui/row";
import { SelectField } from "#/components/ui/select";
import { useFilePicker } from "#/features/media";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { uploadAndProcess } from "#/lib/upload";
import { useTranslation } from "#/lib/use-translation";
import { emojiAdminClient, useCategories } from "./shared";

/** Select values of the export's scope (category names never start with a control character). */
const WHOLE = "\u0001whole";
const NONE = "\u0001none";

function useDateTime() {
  const { i18n } = useTranslation();
  const format = new Intl.DateTimeFormat(formatterLocale(i18n.language, Intl.DateTimeFormat), {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  return (timestamp: Parameters<typeof toDate>[0]) => {
    const date = toDate(timestamp);
    return date ? format.format(date) : "";
  };
}

/** Whole sets in and out: import a ZIP in Misskey's export format, export the catalogue as one. */
export function Packs() {
  const [openImport, setOpenImport] = useState<string>();
  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
      <div className="flex flex-col gap-4">
        <ImportForm onStarted={setOpenImport} />
        {openImport && <ImportReport key={openImport} importId={openImport} />}
        <ImportHistory current={openImport} onOpen={setOpenImport} />
      </div>
      <Exports />
    </div>
  );
}

// ───────────────────────────── Import ─────────────────────────────

function ImportForm({ onStarted }: { onStarted(importId: string): void }) {
  const { t } = useTranslation("emoji");
  const queryClient = useQueryClient();
  const input = useFilePicker({
    accept: ".zip,application/zip,application/x-zip-compressed",
    onPick: ([file]) => form.setFieldValue("pack", file),
    testId: "import-file",
    label: t("admin.importChoose"),
  });
  const [progress, setProgress] = useState(0);
  const form = useAppForm({
    defaultValues: {
      pack: undefined as File | undefined,
      policy: "skip" as "skip" | "rename",
      category: "",
    },
    onSubmit: async ({ value, formApi }) => {
      if (!value.pack) return;
      setProgress(0);
      let started: emojiApi.StartImportResponse;
      try {
        const asset = await uploadAndProcess(value.pack, {
          purpose: media.AssetPurpose.CHAT_FILE,
          onProgress: setProgress,
        });
        started = await emojiAdminClient().startImport({
          assetId: asset.id,
          onConflict:
            value.policy === "rename"
              ? emojiApi.ImportConflictPolicy.RENAME
              : emojiApi.ImportConflictPolicy.SKIP,
          category: value.category.trim(),
        });
      } catch (error) {
        return showRefusal(formApi, error, { CATEGORY_NAME_INVALID: "category" }, "emoji");
      }
      formApi.setFieldValue("pack", undefined);
      toast.success(t("admin.importStarted"));
      if (started.import) onStarted(started.import.id);
      await queryClient.invalidateQueries({ queryKey: emojiKeys.adminImports });
    },
  });
  const file = useStore(form.store, (state) => state.values.pack);
  const sending = useStore(form.store, (state) => state.isSubmitting);

  return (
    <section
      aria-label={t("admin.importTitle")}
      className="rounded-2xl border-2 border-line bg-surface p-4"
    >
      <Heading level={3} icon={<Upload className="text-brand" />}>
        {t("admin.importTitle")}
      </Heading>
      <p className="mt-1 text-sm leading-relaxed text-ink-soft">{t("admin.importLead")}</p>
      <form.AppForm>
        <form.Form>
          {/* Drawn by hand: where the file is dropped or chosen. */}
          <button
            type="button"
            onClick={input.open}
            disabled={sending}
            className={cn(
              "pressable mt-3 flex w-full items-center gap-3 rounded-2xl border-2 border-dashed border-ink-faint bg-surface-2 px-4 py-4 text-left",
              file && "border-solid border-ink bg-surface",
            )}
          >
            <FileArchive className="size-7 shrink-0 text-ink-soft" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-bold">
                {file ? file.name : t("admin.importChoose")}
              </span>
              <span className="block text-xs text-ink-faint">
                {file ? byteSize(file.size) : t("admin.importChooseHint")}
              </span>
            </span>
          </button>
          {input.node}
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <form.AppField name="policy">
              {(field) => (
                <field.Control>
                  {(value: "skip" | "rename", change) => (
                    <SelectField<"skip" | "rename">
                      label={t("admin.conflict")}
                      value={value}
                      onChange={change}
                      options={[
                        {
                          value: "skip",
                          label: t("admin.conflictSkip"),
                          hint: t("admin.conflictSkipHint"),
                        },
                        {
                          value: "rename",
                          label: t("admin.conflictRename"),
                          hint: t("admin.conflictRenameHint"),
                        },
                      ]}
                    />
                  )}
                </field.Control>
              )}
            </form.AppField>
            <form.AppField name="category" validators={{ onChange: emojiCategoryRule(false) }}>
              {(field) => (
                <field.TextField
                  namespace="emoji"
                  label={t("admin.importCategory")}
                  maxLength={EMOJI_CATEGORY_MAX}
                  placeholder={t("admin.importCategoryPlaceholder")}
                />
              )}
            </form.AppField>
          </div>
          <form.SubmitButton className="mt-4" block disabled={!file}>
            {sending
              ? t("form.uploadingPercent", { percent: Math.round(progress * 100) })
              : t("admin.importStart")}
          </form.SubmitButton>
        </form.Form>
      </form.AppForm>
    </section>
  );
}

const IMPORT_STATUS: Record<emojiApi.ImportStatus, string> = {
  [emojiApi.ImportStatus.UNSPECIFIED]: "queued",
  [emojiApi.ImportStatus.QUEUED]: "queued",
  [emojiApi.ImportStatus.RUNNING]: "running",
  [emojiApi.ImportStatus.COMPLETED]: "completed",
  [emojiApi.ImportStatus.FAILED]: "failed",
};
const ENTRY_STATUS: Record<emojiApi.ImportEntryStatus, { key: string; tone: string }> = {
  [emojiApi.ImportEntryStatus.UNSPECIFIED]: { key: "processing", tone: "" },
  [emojiApi.ImportEntryStatus.PROCESSING]: { key: "processing", tone: "" },
  [emojiApi.ImportEntryStatus.IMPORTED]: { key: "imported", tone: "bg-lime text-[#17122b]" },
  [emojiApi.ImportEntryStatus.RENAMED]: { key: "renamed", tone: "bg-sky text-[#17122b]" },
  [emojiApi.ImportEntryStatus.SKIPPED]: { key: "skipped", tone: "bg-sun text-[#17122b]" },
  [emojiApi.ImportEntryStatus.FAILED]: { key: "failed", tone: "bg-danger text-white" },
};

/** Entries of a pack read per request. */
const ENTRY_PAGE = 100;

const importRunning = (status: emojiApi.ImportStatus | undefined) =>
  status === emojiApi.ImportStatus.QUEUED || status === emojiApi.ImportStatus.RUNNING;

/** One import: how far it is, and what became of every entry of the pack. */
function ImportReport({ importId }: { importId: string }) {
  const { t } = useTranslation("emoji");
  // The first page carries the counters: it alone is read again on every progress event and poll.
  const head = useQuery({
    queryKey: emojiKeys.adminImport(importId),
    queryFn: () => emojiAdminClient().getImport({ importId, page: { limit: ENTRY_PAGE } }),
    // Progress arrives over the realtime connection (see `background.tsx`); this only covers a connection that dropped meanwhile.
    refetchInterval: (query) => (importRunning(query.state.data?.import?.status) ? 4000 : false),
  });
  const firstCursor = head.data?.page?.nextCursor ?? "";
  const running = importRunning(head.data?.import?.status);
  // The rest of a long pack is paged in once every entry has its outcome, and is not read again after that.
  const rest = useInfiniteQuery({
    queryKey: emojiKeys.adminImportRest(importId, firstCursor),
    queryFn: ({ pageParam }) =>
      emojiAdminClient().getImport({ importId, page: { limit: ENTRY_PAGE, cursor: pageParam } }),
    initialPageParam: firstCursor,
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
    enabled: Boolean(firstCursor) && !running,
    staleTime: Number.POSITIVE_INFINITY,
  });
  if (!head.data)
    return <NotRead query={head} namespace="emoji" loading={<Skeleton className="h-40" />} />;
  const pack = head.data.import;
  if (!pack) return null;
  const entries = [
    ...head.data.entries,
    ...(rest.data?.pages.flatMap((page) => page.entries) ?? []),
  ];
  const settled = pack.importedCount + pack.skippedCount + pack.failedCount;
  const statusKey = IMPORT_STATUS[pack.status];

  return (
    <section
      aria-label={t("admin.reportTitle")}
      data-testid="import-report"
      data-status={statusKey}
      className="rounded-2xl border-2 border-line bg-surface p-4"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Heading level={3} className="mr-auto">
          {t("admin.reportTitle")}
        </Heading>
        <Chip
          className={cn(
            pack.status === emojiApi.ImportStatus.COMPLETED && "bg-lime text-[#17122b]",
            pack.status === emojiApi.ImportStatus.FAILED && "bg-danger text-white",
          )}
        >
          {t(`admin.importStatus.${statusKey}`)}
        </Chip>
      </div>
      {pack.sourceHost && (
        <p className="mt-0.5 text-xs text-ink-faint">
          {t("admin.importFrom", { host: pack.sourceHost })}
        </p>
      )}
      <ProgressBar
        className="mt-3"
        tone="lime"
        label={t("admin.reportProgress")}
        value={pack.totalCount > 0 ? settled / pack.totalCount : running ? undefined : 0}
      />
      <p className="mt-2 text-sm font-bold" data-testid="import-summary">
        {pack.status === emojiApi.ImportStatus.FAILED
          ? t(`admin.importErrors.${pack.error}`, {
              defaultValue: t("admin.importErrors.INTERNAL"),
            })
          : t("admin.reportSummary", {
              total: pack.totalCount,
              imported: pack.importedCount,
              skipped: pack.skippedCount,
              failed: pack.failedCount,
            })}
      </p>
      {entries.length > 0 && (
        <ul className="mt-3 max-h-80 divide-y-2 divide-line overflow-y-auto rounded-xl border-2 border-line">
          {entries.map((entry) => {
            const status = ENTRY_STATUS[entry.status];
            return (
              <li
                key={`${entry.sourceName}/${entry.fileName}`}
                data-testid="import-entry"
                data-status={status.key}
                className="flex flex-wrap items-center gap-x-2 gap-y-0.5 px-3 py-2 text-sm"
              >
                <span className="min-w-0 flex-1 truncate font-mono">
                  {entry.sourceName || entry.fileName}
                  {entry.name && entry.name !== entry.sourceName && (
                    <span className="text-ink-faint"> → :{entry.name}:</span>
                  )}
                </span>
                <Chip className={status.tone}>{t(`admin.entryStatus.${status.key}`)}</Chip>
                {entry.reason && (
                  <span className="w-full text-xs text-ink-soft">
                    {t(`admin.entryReasons.${entry.reason}`, { defaultValue: entry.reason })}
                  </span>
                )}
              </li>
            );
          })}
          {firstCursor && running ? (
            <li className="px-3 py-2 text-xs text-ink-faint">
              {t("admin.reportMore", { count: pack.totalCount - entries.length })}
            </li>
          ) : rest.isLoadingError ? (
            <li>
              <NotRead compact query={rest} namespace="emoji" />
            </li>
          ) : (
            <LoadMore query={rest} />
          )}
        </ul>
      )}
    </section>
  );
}

function ImportHistory({
  current,
  onOpen,
}: {
  current: string | undefined;
  onOpen(importId: string): void;
}) {
  const handleOf = useHandleOf();
  const { t } = useTranslation("emoji");
  const dateTime = useDateTime();
  const list = useInfiniteQuery({
    queryKey: emojiKeys.adminImports,
    queryFn: ({ pageParam }) =>
      emojiAdminClient().listImports({ page: { limit: 10, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
  const imports = list.data?.pages.flatMap((page) => page.imports) ?? [];
  if (notRead(list)) return <NotRead compact query={list} namespace="emoji" loading={null} />;
  if (imports.length === 0) return null;
  return (
    <section
      aria-label={t("admin.importHistory")}
      className="rounded-2xl border-2 border-line bg-surface p-2"
    >
      <Heading level={4} className="px-2 pt-1.5 pb-1">
        {t("admin.importHistory")}
      </Heading>
      <ul>
        {imports.map((pack) => (
          <li key={pack.id}>
            <Row
              onClick={() => onOpen(pack.id)}
              selected={pack.id === current}
              title={dateTime(pack.createdAt)}
              note={
                <>
                  {t("admin.importCounts", {
                    imported: pack.importedCount,
                    total: pack.totalCount,
                  })}
                  {pack.requestedBy && ` · ${handleOf({ user: pack.requestedBy })}`}
                </>
              }
              trailing={<Chip>{t(`admin.importStatus.${IMPORT_STATUS[pack.status]}`)}</Chip>}
            />
          </li>
        ))}
      </ul>
      <LoadMore query={list} />
    </section>
  );
}

// ───────────────────────────── Export ─────────────────────────────

const EXPORT_STATUS: Record<emojiApi.ExportStatus, string> = {
  [emojiApi.ExportStatus.UNSPECIFIED]: "queued",
  [emojiApi.ExportStatus.QUEUED]: "queued",
  [emojiApi.ExportStatus.RUNNING]: "running",
  [emojiApi.ExportStatus.READY]: "ready",
  [emojiApi.ExportStatus.FAILED]: "failed",
  [emojiApi.ExportStatus.EXPIRED]: "expired",
};

function Exports() {
  const handleOf = useHandleOf();
  const { t } = useTranslation("emoji");
  const queryClient = useQueryClient();
  const dateTime = useDateTime();
  const categories = useCategories();
  const list = useInfiniteQuery({
    queryKey: emojiKeys.adminExports,
    queryFn: ({ pageParam }) =>
      emojiAdminClient().listExports({ page: { limit: 10, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
    // The realtime connection announces a finished export; this only covers a connection that dropped meanwhile.
    refetchInterval: (query) =>
      query.state.data?.pages[0]?.exports.some(
        (item) =>
          item.status === emojiApi.ExportStatus.QUEUED ||
          item.status === emojiApi.ExportStatus.RUNNING,
      )
        ? 4000
        : false,
  });
  const form = useAppForm({
    defaultValues: { scope: WHOLE },
    onSubmit: async ({ value: { scope }, formApi }) => {
      try {
        await emojiAdminClient().startExport({
          category: scope === WHOLE ? undefined : scope === NONE ? "" : scope,
        });
      } catch (error) {
        return showRefusal(formApi, error, {}, "emoji");
      }
      toast.success(t("admin.exportStarted"));
      await queryClient.invalidateQueries({ queryKey: emojiKeys.adminExports });
    },
  });
  // A download link lasts an hour from the answer that carried it: ask for a fresh one at the click.
  const download = useMutation({
    mutationFn: (exportId: string) => emojiAdminClient().getExport({ exportId }),
    onSuccess: ({ export: file }) => {
      if (!file?.downloadUrl) return void toast.error(t("admin.exportGone"));
      const link = document.createElement("a");
      link.href = file.downloadUrl;
      link.download = "";
      link.rel = "noopener";
      document.body.append(link);
      link.click();
      link.remove();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "emoji" })),
  });
  const exports = list.data?.pages.flatMap((page) => page.exports) ?? [];

  return (
    <section
      aria-label={t("admin.exportTitle")}
      className="rounded-2xl border-2 border-line bg-surface p-4"
    >
      <Heading level={3} icon={<Download className="text-brand" />}>
        {t("admin.exportTitle")}
      </Heading>
      <p className="mt-1 text-sm leading-relaxed text-ink-soft">{t("admin.exportLead")}</p>
      <form.AppForm>
        <form.Form className="mt-3 flex flex-wrap items-end gap-2">
          <form.AppField name="scope">
            {(field) => (
              <field.Control>
                {(scope: string, change) => (
                  <SelectField
                    className="min-w-44 flex-1"
                    label={t("admin.exportScope")}
                    value={scope}
                    onChange={change}
                    options={[
                      { value: WHOLE, label: t("admin.exportWhole") },
                      ...(categories.data?.categories ?? []).map((entry) => ({
                        value: entry.name,
                        label: entry.name,
                      })),
                      { value: NONE, label: t("browse.uncategorized") },
                    ]}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
          <form.SubmitButton>{t("admin.exportStart")}</form.SubmitButton>
        </form.Form>
      </form.AppForm>
      {notRead(list) ? (
        <NotRead query={list} namespace="emoji" loading={<Skeleton className="mt-4 h-20" />} />
      ) : exports.length === 0 ? (
        <p className="mt-4 rounded-xl bg-surface-2 px-4 py-5 text-center text-sm text-ink-soft">
          {t("admin.exportsEmpty")}
        </p>
      ) : (
        <ul className="mt-4 divide-y-2 divide-line rounded-xl border-2 border-line">
          {exports.map((file) => {
            const key = EXPORT_STATUS[file.status];
            return (
              <li key={file.id} data-testid="export-row" data-status={key}>
                <Row
                  title={
                    file.byCategory
                      ? file.category || t("browse.uncategorized")
                      : t("admin.exportWhole")
                  }
                  note={
                    <>
                      {dateTime(file.createdAt)}
                      {file.status === emojiApi.ExportStatus.READY &&
                        ` · ${t("admin.exportMeta", { count: file.emojiCount, size: byteSize(file.sizeBytes) })}`}
                      {file.requestedBy && ` · ${handleOf({ user: file.requestedBy })}`}
                    </>
                  }
                >
                  {file.status === emojiApi.ExportStatus.READY ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={<Download className="size-4" />}
                      loading={download.isPending && download.variables === file.id}
                      onClick={() => download.mutate(file.id)}
                    >
                      {t("admin.download")}
                    </Button>
                  ) : (
                    <Chip
                      className={cn(
                        file.status === emojiApi.ExportStatus.FAILED && "bg-danger text-white",
                      )}
                    >
                      {t(`admin.exportStatus.${key}`)}
                    </Chip>
                  )}
                </Row>
              </li>
            );
          })}
        </ul>
      )}
      <LoadMore query={list} />
    </section>
  );
}
