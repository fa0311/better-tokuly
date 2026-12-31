import { useQueryClient } from "@tanstack/react-query";
import { ConnectError, media, moments } from "@tokuly/api";
import { AFTER, momentThings } from "@tokuly/core/actions";
import { MOMENT_FOR } from "@tokuly/core/audience/moments";
import { lookbackHref } from "@tokuly/core/lookback";
import { beingChecked } from "@tokuly/core/media";
import {
  CAPTION_MAX,
  cleanCaption,
  countdownText,
  momentDayLabel,
  momentKeys,
  momentPhase,
  rememberPostedMoment,
} from "@tokuly/core/moments";
import { MOMENTS_ANSWERS } from "@tokuly/core/moments/answers";
import { randomUUID } from "expo-crypto";
import { Image } from "expo-image";
import { router, Stack } from "expo-router";
import { CalendarDays, Camera, RotateCcw, Settings2, Smile, Users } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { AudienceField } from "#/components/audience-field";
import { Button } from "#/components/button";
import { FullScreenModal } from "#/components/full-screen-modal";
import { IconButton } from "#/components/icon-button";
import { EmptyState, NotRead, Page, Section, Spinner } from "#/components/page";
import { SteadyText } from "#/components/steady-text";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { useNextStep } from "#/features/engagement/next-step";
import { CameraScreen } from "#/features/media/camera-screen";
import { pickFromLibrary } from "#/features/media/pick";
import type { LocalMedia } from "#/features/media/posts";
import { type UploadState, uploadFile } from "#/features/media/upload";
import { AccountChanged, currentAccount, ensureActive } from "#/features/session/account";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { errorMessage } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { forgetFiles, keepFile } from "#/platform/transfer";
import { useMomentToday } from "./data";
import { Lateness } from "./lateness";

type Side = "back" | "front";

interface CapturedPhoto {
  media: LocalMedia;
  upload: UploadState;
  assetId?: string;
}

type Photos = Partial<Record<Side, CapturedPhoto>>;

const photoPurpose = media.AssetPurpose.MOMENT;

function promptKey(day: moments.MomentDay | undefined): string | undefined {
  if (!day) return undefined;
  const promptAt = day.promptAt;
  return promptAt ? `${day.date}:${promptAt.seconds}:${promptAt.nanos}` : day.date;
}

/**
 * Today's moment, with the two pages the web keeps in its header: the selfie
 * reaction library and the settings.
 */
export function MomentComposerScreen() {
  const { t } = useTranslation("moments");
  const { colors } = useTheme();
  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <View className="flex-row items-center">
              <IconButton
                testID="moment-open-library"
                look="bar"
                label={t("today.library")}
                icon={<Smile size={22} color={colors.ink} />}
                onPress={() => router.push("/moments/library")}
              />
              <IconButton
                testID="moment-open-settings"
                look="bar"
                label={t("today.settings")}
                icon={<Settings2 size={22} color={colors.ink} />}
                onPress={() => router.push("/moments/settings")}
              />
            </View>
          ),
        }}
      />
      <MomentComposer />
    </>
  );
}

function MomentComposer() {
  const { t, i18n } = useTranslation(["moments", "media"]);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const next = useNextStep(AFTER.momentPosted);
  const accountAtCapture = currentAccount();
  const today = useMomentToday();
  const [photos, setPhotos] = useState<Photos>({});
  const [retakes, setRetakes] = useState(0);
  const [caption, setCaption] = useState("");
  const [audienceOverride, setAudienceOverride] = useState<
    { promptKey: string; value: moments.MomentAudience } | undefined
  >();
  const [adultsOnly, setAdultsOnly] = useState(false);
  const map = useOnTheMap();
  const [cameraFor, setCameraFor] = useState<Side | null>(null);
  const [savingCapture, setSavingCapture] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [checking, setChecking] = useState(false);
  const [posted, setPosted] = useState(false);
  const [now, setNow] = useState(Date.now());
  const controller = useRef<AbortController | null>(null);
  const posting = useRef(false);
  const draftId = useRef(randomUUID()).current;
  const savedAudience = today.data?.settings?.audience || moments.MomentAudience.FRIENDS;
  const day = today.data?.day;
  const currentPromptKey = promptKey(day);
  const audience =
    audienceOverride && audienceOverride.promptKey === currentPromptKey
      ? audienceOverride.value
      : savedAudience;
  const phase = momentPhase(today.data, now);
  const cleanedCaption = cleanCaption(caption);

  useEffect(() => {
    if (!day || today.data?.posted) return;
    const timer = setInterval(() => setNow(Date.now()), 1_000);
    return () => clearInterval(timer);
  }, [day, today.data?.posted]);

  useEffect(
    () => () => {
      controller.current?.abort();
      forgetFiles(draftId);
    },
    [draftId],
  );

  const capture = async (side: Side, file: LocalMedia, account = currentAccount()) => {
    if (!account) return;
    setCameraFor(null);
    setSavingCapture(true);
    let saved = false;
    try {
      const name = `${side}-${file.name}`;
      const kept = await keepFile(draftId, file.uri, name);
      ensureActive(account);
      if (photos[side]) setRetakes((count) => Math.min(count + 1, 99));
      setPhotos((current) => ({
        ...current,
        [side]: {
          media: { ...file, uri: kept.uri, name },
          upload: { uri: kept.uri, name, contentType: file.contentType, size: kept.size },
        },
      }));
      saved = true;
    } catch (error) {
      if (error instanceof AccountChanged) {
        forgetFiles(draftId);
        return;
      }
      say(MOMENTS_ANSWERS, "composer.captureFailed");
    } finally {
      setSavingCapture(false);
      if (saved && side === "back" && !photos.front) setCameraFor("front");
    }
  };

  const pickPhoto = async (side: Side, account = currentAccount()) => {
    if (!account) return;
    try {
      // The library, as everywhere; the two sides keep their own camera.
      const result = await pickFromLibrary({ kinds: ["images"], limit: 1 });
      ensureActive(account);
      if (!result) return;
      const picked = result.media[0];
      if (!picked) return;
      await capture(side, picked, account);
    } catch (error) {
      if (error instanceof AccountChanged) return;
      say(MOMENTS_ANSWERS, "composer.captureFailed");
    }
  };

  const upload = async (
    side: Side,
    account: NonNullable<ReturnType<typeof currentAccount>>,
    signal: AbortSignal,
  ) => {
    const photo = photos[side];
    if (!photo) throw new Error("missing Moment photo");
    if (photo.assetId) return photo.assetId;
    const asset = await uploadFile(account, photoPurpose, photo.upload, {
      until: "ready",
      signal,
      save: (uploadState) =>
        setPhotos((current) => ({
          ...current,
          [side]: current[side] ? { ...current[side]!, upload: uploadState } : undefined,
        })),
      onProgress: (fraction) => setProgress((side === "back" ? 0 : 0.5) + fraction * 0.5),
      onUpdate: (update) => setChecking(beingChecked(update)),
    });
    ensureActive(account);
    setPhotos((current) => ({
      ...current,
      [side]: current[side] ? { ...current[side]!, assetId: asset.id } : undefined,
    }));
    return asset.id;
  };

  const post = async () => {
    const submittedPromptKey = currentPromptKey;
    if (
      posting.current ||
      savingCapture ||
      !photos.back ||
      !photos.front ||
      cleanedCaption === null ||
      !submittedPromptKey
    )
      return;
    const account = currentAccount();
    if (!account) return;
    posting.current = true;
    const abort = new AbortController();
    controller.current = abort;
    setBusy(true);
    setProgress(0);
    try {
      const backAssetId = await upload("back", account, abort.signal);
      const frontAssetId = await upload("front", account, abort.signal);
      ensureActive(account);

      const latestPromptKey = promptKey(
        queryClient.getQueryData<moments.GetTodayResponse>(momentKeys.today)?.day,
      );
      if (latestPromptKey !== submittedPromptKey) {
        say(MOMENTS_ANSWERS, "camera.promptChangedTitle");
        return;
      }

      const response = await account.api.service(moments.MomentService).postMoment(
        {
          backAssetId,
          frontAssetId,
          caption: cleanedCaption,
          adultsOnly,
          onMap: map.onMap,
          retakes,
          audience,
        },
        { signal: abort.signal },
      );
      ensureActive(account);
      setPosted(true);
      forgetFiles(draftId);
      if (map.onMap && !response.moment?.where) say(MOMENTS_ANSWERS, "camera.locationFailed");
      if (response.moment) {
        rememberPostedMoment(queryClient, response.moment);
        say(MOMENTS_ANSWERS, "camera.posted", {}, { ...next(momentThings(response.moment)) });
      } else void queryClient.invalidateQueries({ queryKey: momentKeys.all });
    } catch (error) {
      if (error instanceof AccountChanged || abort.signal.aborted) return;
      if (
        error instanceof ConnectError &&
        error.metadata.get("x-tokuly-error") === "ALREADY_POSTED"
      ) {
        const latest = await today.refetch();
        if (latest.data?.posted) {
          setPosted(true);
          forgetFiles(draftId);
          if (latest.data.mine) rememberPostedMoment(queryClient, latest.data.mine);
          else void queryClient.invalidateQueries({ queryKey: momentKeys.all });
          return;
        }
      }
      toast.error(errorMessage(error));
    } finally {
      controller.current = null;
      posting.current = false;
      setChecking(false);
      setBusy(false);
    }
  };

  const deadlineLabel =
    phase.kind === "open"
      ? `⚡ ${t("camera.open", { time: countdownText(phase.leftMs) })}`
      : phase.kind === "late"
        ? t("camera.late")
        : undefined;

  if (today.isPending) {
    return (
      <Page testID="moment-composer">
        <Spinner />
        <Text className="text-center text-sm text-ink-soft">{t("composer.loading")}</Text>
      </Page>
    );
  }

  if (today.isLoadingError) {
    return (
      <Page testID="moment-composer">
        <NotRead query={today} loading={null} />
      </Page>
    );
  }

  if (!day) {
    return (
      <Page testID="moment-composer">
        <EmptyState emoji="⏳" title={t("today.waitingTitle")} body={t("today.waitingBody")} />
        <Button variant="secondary" block onPress={() => router.push("/moments/friends")}>
          {t("friends.open")}
        </Button>
        <Button
          variant="secondary"
          block
          icon={<CalendarDays size={16} color={colors.ink} />}
          onPress={() => router.push(lookbackHref({ kind: "moment" }))}
        >
          {t("calendar.open")}
        </Button>
      </Page>
    );
  }

  if (posted || today.data.posted) {
    const mine = today.data.mine;
    return (
      <Page testID="moment-composer">
        <EmptyState emoji="✨" title={t("today.postedTitle")} body={t("composer.postedBody")} />
        {mine && (
          // Its page has the reactions, and the ways to share and delete it.
          <Pressable
            testID="moment-own"
            accessibilityRole="link"
            accessibilityLabel={t("friends.ownCard")}
            onPress={() =>
              router.push({
                pathname: "/moments/friends/[momentId]",
                params: { momentId: mine.id },
              })
            }
            className="gap-3 active:opacity-80"
          >
            <View className="self-center">
              <Lateness moment={mine} />
            </View>
            <View className="flex-row gap-3">
              {mine.back?.url ? (
                <Image
                  source={{ uri: pictureUrl(mine.back, 208) }}
                  contentFit="cover"
                  style={{ height: 208, flex: 1, borderRadius: 16 }}
                />
              ) : null}
              {mine.front?.url ? (
                <Image
                  source={{ uri: pictureUrl(mine.front, 208) }}
                  contentFit="cover"
                  style={{ height: 208, flex: 1, borderRadius: 16 }}
                />
              ) : null}
            </View>
          </Pressable>
        )}
        <Button
          variant="secondary"
          block
          icon={<Users size={16} color={colors.ink} />}
          onPress={() => router.push("/moments/friends")}
        >
          {t("friends.open")}
        </Button>
        <Button
          variant="secondary"
          block
          icon={<CalendarDays size={16} color={colors.ink} />}
          onPress={() => router.push(lookbackHref({ kind: "moment" }))}
        >
          {t("calendar.open")}
        </Button>
      </Page>
    );
  }

  return (
    <>
      <Page testID="moment-composer">
        <View className="gap-1 rounded-card bg-surface p-4">
          <Text className="text-xl font-black text-ink">
            {momentDayLabel(day.date, i18n.language)}
          </Text>
          {deadlineLabel && <Text className="text-sm text-ink-soft">{deadlineLabel}</Text>}
        </View>

        {/* What is still to be done, of the two photos: nothing is asked for once both are there. */}
        <SteadyText
          testID="moment-prompt"
          others={[t("camera.shootBack"), t("camera.shootFront"), t("camera.bothTaken")]}
          className="px-1 text-sm text-ink-soft"
        >
          {t(
            !photos.back
              ? "camera.shootBack"
              : photos.front
                ? "camera.bothTaken"
                : "camera.shootFront",
          )}
        </SteadyText>
        <View className="flex-row gap-3">
          <PhotoSlot
            testID="moment-photo-back"
            label={t("card.back")}
            action={photos.back ? t("camera.retake") : t("camera.shoot")}
            photo={photos.back}
            disabled={busy || savingCapture}
            onPress={() => setCameraFor("back")}
          />
          <PhotoSlot
            testID="moment-photo-front"
            label={t("card.front")}
            action={photos.front ? t("camera.retake") : t("camera.shoot")}
            photo={photos.front}
            disabled={busy || savingCapture || (!photos.back && !photos.front)}
            onPress={() => setCameraFor("front")}
          />
        </View>

        <TextField
          testID="moment-caption"
          label={t("camera.caption")}
          hint={`${[...caption].length}/${CAPTION_MAX}`}
          error={cleanedCaption === null ? t("composer.captionTooLong") : undefined}
          value={caption}
          onChangeText={setCaption}
          editable={!busy}
          returnKeyType="done"
        />

        <View pointerEvents={busy ? "none" : "auto"} className={busy ? "opacity-50" : ""}>
          <Section onSheet>
            <AudienceField
              testID="moment-audience"
              offer={MOMENT_FOR}
              value={audience}
              note={t("camera.audienceHint")}
              onChange={(value) => {
                if (currentPromptKey) setAudienceOverride({ promptKey: currentPromptKey, value });
              }}
            />
          </Section>
        </View>

        {/* Its room is there before it is needed: the button pressed to share stays under the finger. */}
        <View
          testID="moment-progress"
          className={busy ? "gap-2" : "gap-2 opacity-0"}
          accessibilityElementsHidden={!busy}
          importantForAccessibility={busy ? "auto" : "no-hide-descendants"}
        >
          <View className="h-2 overflow-hidden rounded-full bg-surface-2">
            <View className="h-full bg-brand" style={{ width: `${Math.round(progress * 100)}%` }} />
          </View>
          <Text className="text-center text-xs text-ink-soft">
            {t(checking ? "media:check.short" : "camera.posting")}
          </Text>
        </View>
        <AdultsOnlySwitch value={adultsOnly} onChange={setAdultsOnly} disabled={busy} />
        <OnTheMapSwitch place={map} disabled={busy} />
        <Button
          testID="moment-post"
          block
          loading={busy}
          disabled={
            !photos.back || !photos.front || busy || savingCapture || cleanedCaption === null
          }
          onPress={() => void post()}
        >
          {t("camera.post")}
        </Button>
        <Button
          variant="secondary"
          block
          icon={<Users size={16} color={colors.ink} />}
          onPress={() => router.push("/moments/friends")}
        >
          {t("friends.open")}
        </Button>
        <Button
          variant="secondary"
          block
          icon={<CalendarDays size={16} color={colors.ink} />}
          onPress={() => router.push(lookbackHref({ kind: "moment" }))}
        >
          {t("calendar.open")}
        </Button>
      </Page>

      <FullScreenModal
        visible={cameraFor !== null}
        animation="slide"
        onClose={() => setCameraFor(null)}
      >
        {cameraFor && (
          <CameraScreen
            key={cameraFor}
            limitSeconds={60}
            photos
            photoOnly
            initialPosition={cameraFor}
            photoOnlyHint={t(cameraFor === "back" ? "camera.shootBack" : "camera.shootFront")}
            onCapture={(file) => void capture(cameraFor, file, accountAtCapture)}
            onChooseImage={() => {
              const side = cameraFor;
              if (!side) return;
              setCameraFor(null);
              void pickPhoto(side, accountAtCapture);
            }}
            onClose={() => setCameraFor(null)}
          />
        )}
      </FullScreenModal>
    </>
  );
}

function PhotoSlot({
  testID,
  label,
  action,
  photo,
  disabled = false,
  onPress,
}: {
  testID: string;
  label: string;
  action: string;
  photo?: CapturedPhoto;
  disabled?: boolean;
  onPress(): void;
}) {
  const { colors } = useTheme();
  return (
    <View className="flex-1 gap-2">
      <Text className="px-1 text-xs font-black text-ink-soft">{label}</Text>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={action}
        disabled={disabled}
        onPress={onPress}
        className="aspect-[3/4] items-center justify-center overflow-hidden rounded-card bg-surface"
      >
        {photo ? (
          <Image
            source={{ uri: photo.media.uri }}
            contentFit="cover"
            style={{ width: "100%", height: "100%" }}
          />
        ) : (
          <Camera size={30} color={colors["ink-faint"]} />
        )}
      </Pressable>
      <Button
        size="sm"
        variant={photo ? "secondary" : "primary"}
        icon={photo ? <RotateCcw size={16} color={colors.ink} /> : undefined}
        disabled={disabled}
        onPress={onPress}
      >
        {action}
      </Button>
    </View>
  );
}
