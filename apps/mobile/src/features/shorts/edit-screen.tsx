import { useQueryClient } from "@tanstack/react-query";
import { common, isNotFound, media, shorts } from "@tokuly/api";
import { AssetFailedError } from "@tokuly/core/errors";
import { beingChecked } from "@tokuly/core/media";
import {
  carryShortEdits,
  MAX_SECONDS,
  patchShortEverywhere,
  shortForm,
  shortFormChanges,
  shortKeys,
  soundTitle,
} from "@tokuly/core/shorts";
import { router } from "expo-router";
import { ChartNoAxesColumn, Play, Trash2 } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { confirm } from "#/components/confirm";
import { useNameOf } from "#/components/identity";
import { KeyboardAwareScrollView } from "#/components/keyboard";
import { useLeaveGuard } from "#/components/leave-guard";
import { SoundLink } from "#/components/named-links";
import { EmptyState, LoadFailed, Page, Section, Spinner } from "#/components/page";
import { ProcessingWords } from "#/components/processing-words";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { useTheme } from "#/lib/theme";
import { uploadAndProcess } from "#/lib/upload";
import { useWatchedAsset } from "#/lib/withheld";
import { CaptionField } from "./caption-field";
import { ShortCover } from "./cover";
import { type CoverChoice, CoverPicker, type SavedImage } from "./cover-picker";
import { useShort } from "./data";
import { useDeleteShort } from "./delete-short";
import { watch } from "./grid";
import { SettingsFields } from "./settings-fields";

const { ShortStatus, CoverKind } = shorts;

/** `/shorts/studio/<id>`: change a short's caption, cover and audience, or delete it. */
export function EditShortScreen({ shortId }: { shortId: string }) {
  const { t } = useTranslation("shorts");
  const query = useShort(shortId);
  const short = query.data;
  if (short?.studio) return <EditForm key={short.id} short={short} />;
  return (
    <Page testID="short-editor">
      {query.isPending ? (
        <Spinner />
      ) : query.error && !isNotFound(query.error) ? (
        <LoadFailed
          testID="short-editor-failed"
          error={query.error}
          retry={() => void query.refetch()}
          namespace="shorts"
        />
      ) : (
        // Someone else's short, or one that is gone: there is nothing to edit.
        <View testID="short-editor-missing">
          <EmptyState emoji="🫥" title={t("edit.missing")} />
        </View>
      )}
    </Page>
  );
}

function EditForm({ short }: { short: shorts.Short }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("shorts");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => shortForm(short));
  // What the server last said: a save sends only what differs from it. The short read again while
  // the form is open moves it, and with it what was not touched here.
  const [saved, setSaved] = useState(form);
  const [seen, setSeen] = useState(short);
  if (seen !== short) {
    setSeen(short);
    setSaved(shortForm(short));
    setForm(carryShortEdits(saved, form, shortForm(short)));
  }
  // `undefined` = keep the cover as it is.
  const [cover, setCover] = useState<CoverChoice | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const askDelete = useDeleteShort();
  const changes = shortFormChanges(saved, form);
  const dirty = cover !== undefined || Object.keys(changes).length > 0;
  const circleMissing = form.visibility === common.Visibility.CIRCLE && !form.circleId;
  const videoUrl = mediaUrl(short.playback?.mp4Url || short.playback?.hlsUrl) ?? "";
  const current: CoverChoice | SavedImage =
    short.coverKind === CoverKind.FRAME
      ? { kind: "frame", seconds: (short.studio?.coverOffsetMs ?? 0) / 1000 }
      : short.coverKind === CoverKind.IMAGE
        ? { kind: "saved", uri: pictureUrl(short.cover, 200) }
        : { kind: "poster" };

  useLeaveGuard(
    dirty && !deleted,
    (leave) =>
      void confirm({
        title: t("common:unsaved.title"),
        confirmLabel: t("common:unsaved.leave"),
        cancelLabel: t("common:unsaved.keep"),
        danger: true,
        onConfirm: leave,
      }),
  );
  // Left in an effect: the guard above has to be off by then.
  useEffect(() => {
    if (!deleted) return;
    if (router.canGoBack()) router.back();
    else router.replace("/shorts/mine");
  }, [deleted]);

  const save = async () => {
    setSaving(true);
    try {
      const answer = await asAccount(async ({ api }) =>
        api.service(shorts.ShortService).updateShort({
          shortId: short.id,
          ...changes,
          cover:
            cover &&
            (cover.kind === "poster"
              ? { cover: { case: "poster", value: true } }
              : cover.kind === "frame"
                ? { cover: { case: "offsetMs", value: Math.round(cover.seconds * 1000) } }
                : {
                    cover: {
                      case: "assetId",
                      value: (
                        await uploadAndProcess(cover.file, {
                          purpose: media.AssetPurpose.THUMBNAIL,
                          api,
                        })
                      ).id,
                    },
                  }),
        }),
      );
      if (!answer) return;
      const updated = answer.short;
      if (updated) {
        patchShortEverywhere(queryClient, short.id, () => updated);
        setSaved(shortForm(updated));
        setForm((now) => carryShortEdits(form, now, shortForm(updated)));
      }
      // Chosen since, it is not the one that was sent.
      setCover((now) => (now === cover ? undefined : now));
      void queryClient.invalidateQueries({ queryKey: shortKeys.lists });
      toast.success(t("edit.saved"));
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "shorts" }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <KeyboardAwareScrollView
        testID="short-editor"
        contentContainerClassName="gap-4 px-4 pt-4 pb-12"
        keyboardShouldPersistTaps="handled"
      >
        <StatusCard short={short} />
        <CaptionField
          value={form.caption}
          onChange={(caption) => setForm((now) => ({ ...now, caption }))}
        />
        {short.sound && (
          <SoundLink
            testID="edit-sound"
            soundId={short.sound.id}
            icon="🎵 "
            name={soundTitle(short.sound, (name) => t("sound.original", { name }), nameOf)}
            className="px-1 text-sm font-bold text-ink-soft"
            numberOfLines={1}
          />
        )}
        {short.status === ShortStatus.PUBLISHED && (
          <Section title={t("form.cover.title")}>
            <View className="p-4">
              <CoverPicker
                src={videoUrl}
                duration={short.durationSeconds}
                value={cover ?? current}
                onChange={setCover}
              />
            </View>
          </Section>
        )}
        <Section title={t("form.audience")}>
          <SettingsFields
            value={form}
            onChange={(settings) => setForm((now) => ({ ...now, ...settings }))}
          />
        </Section>
        <Button
          testID="edit-save"
          block
          size="lg"
          loading={saving}
          disabled={!dirty || circleMissing}
          onPress={() => void save()}
        >
          {t("edit.save")}
        </Button>
        <View className="flex-row justify-center">
          <Button
            testID="edit-delete"
            variant="ghost"
            icon={<Trash2 size={18} color={colors.danger} />}
            onPress={() => askDelete(short, () => setDeleted(true))}
          >
            {t("studio.delete")}
          </Button>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

/** Where the short stands, with the way to it and to its numbers once it is live. */
function StatusCard({ short }: { short: shorts.Short }) {
  const { t } = useTranslation("shorts");
  const { colors } = useTheme();
  const myId = useMe()?.user?.id ?? "";
  const published = short.status === ShortStatus.PUBLISHED;
  const failed = short.status === ShortStatus.FAILED;
  const checking = beingChecked(
    useWatchedAsset(published || failed ? undefined : short.studio?.assetId || undefined),
  );
  return (
    <Card className="flex-row items-center gap-4 p-4">
      <ShortCover short={short} width={80} />
      <View className="min-w-0 flex-1 gap-1">
        {!published && !failed ? (
          <ProcessingWords
            testID="edit-status"
            title={t("edit.processing")}
            lead={t("edit.processingBody")}
            checking={checking}
          />
        ) : (
          <>
            <Text testID="edit-status" className="font-black text-ink">
              {t(published ? "edit.live" : "edit.failed")}
            </Text>
            <Text className="text-sm text-ink-soft">
              {failed
                ? errorMessage(
                    new AssetFailedError(
                      short.studio?.processingError || "PROCESSING_FAILED",
                      MAX_SECONDS,
                    ),
                    { namespace: "shorts" },
                  )
                : t(short.studio?.coverPending ? "edit.coverPending" : "edit.liveBody")}
            </Text>
          </>
        )}
        {published && (
          <View className="mt-1 flex-row flex-wrap gap-2">
            <Button
              testID="edit-watch"
              size="sm"
              variant="secondary"
              icon={<Play size={16} color={colors.ink} />}
              onPress={() => watch({ kind: "user", key: myId }, short)}
            >
              {t("studio.watch")}
            </Button>
            <Button
              testID="edit-numbers"
              size="sm"
              variant="secondary"
              icon={<ChartNoAxesColumn size={16} color={colors.ink} />}
              onPress={() => router.push(`/shorts/studio/analytics?short=${short.shortId}`)}
            >
              {t("studio.numbers")}
            </Button>
          </View>
        )}
      </View>
    </Card>
  );
}
