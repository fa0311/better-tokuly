import { useQueryClient } from "@tanstack/react-query";
import { media, moments } from "@tokuly/api";
import { momentKeys, REALMOJI_FACES, realmojiGlyph } from "@tokuly/core/moments";
import { MOMENTS_ANSWERS } from "@tokuly/core/moments/answers";
import { randomUUID } from "expo-crypto";
import { Image } from "expo-image";
import { Camera, Trash2 } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { FullScreenModal } from "#/components/full-screen-modal";
import { IconButton } from "#/components/icon-button";
import { LoadFailed, Page, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { CameraScreen } from "#/features/media/camera-screen";
import { pickFromLibrary } from "#/features/media/pick";
import type { LocalMedia } from "#/features/media/posts";
import { uploadFile } from "#/features/media/upload";
import {
  type Account,
  AccountChanged,
  currentAccount,
  ensureActive,
} from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { forgetFiles, keepFile } from "#/platform/transfer";
import { useMomentRealmojis } from "./data";
import { FACE_KEYS } from "./reactions";

/**
 * The caller's selfie reaction library, as the web's dialog: a selfie for each
 * of the five faces, taken, retaken or removed. A reaction already sent keeps
 * the picture it was made with.
 */
export function MomentLibraryScreen() {
  const { t } = useTranslation("moments");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const library = useMomentRealmojis();
  const [taking, setTaking] = useState<moments.RealmojiEmoji | null>(null);
  const [busy, setBusy] = useState<moments.RealmojiEmoji | null>(null);
  const draftId = useRef(randomUUID()).current;
  const controller = useRef<AbortController | null>(null);
  // The account that opened the camera owns what it takes.
  const accountAtCapture = currentAccount();

  useEffect(
    () => () => {
      controller.current?.abort();
      forgetFiles(draftId);
    },
    [draftId],
  );

  const save = async (account: Account | null, emoji: moments.RealmojiEmoji, file: LocalMedia) => {
    if (!account || busy !== null) return;
    setBusy(emoji);
    const abort = new AbortController();
    controller.current = abort;
    try {
      ensureActive(account);
      const name = `realmoji-${emoji}-${file.name.split(/[\\/]/).pop() || "photo.jpg"}`;
      const kept = await keepFile(draftId, file.uri, name);
      ensureActive(account);
      const asset = await uploadFile(
        account,
        media.AssetPurpose.REALMOJI,
        { uri: kept.uri, name, contentType: file.contentType, size: kept.size },
        { until: "ready", signal: abort.signal, save: () => {}, onProgress: () => {} },
      );
      ensureActive(account);
      await account.api
        .service(moments.MomentReactionService)
        .setRealmoji({ emoji, assetId: asset.id }, { signal: abort.signal });
      ensureActive(account);
      void queryClient.invalidateQueries({ queryKey: momentKeys.realmojis });
      say(MOMENTS_ANSWERS, "library.saved");
    } catch (error) {
      if (!(error instanceof AccountChanged) && !abort.signal.aborted)
        toast.error(errorMessage(error, { namespace: "moments" }));
    } finally {
      controller.current = null;
      forgetFiles(draftId);
      setBusy(null);
    }
  };

  const remove = async (emoji: moments.RealmojiEmoji) => {
    if (busy !== null) return;
    setBusy(emoji);
    try {
      const answer = await asAccount((account) =>
        account.api.service(moments.MomentReactionService).deleteRealmoji({ emoji }),
      );
      if (answer) void queryClient.invalidateQueries({ queryKey: momentKeys.realmojis });
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "moments" }));
    } finally {
      setBusy(null);
    }
  };

  const choose = async (emoji: moments.RealmojiEmoji) => {
    const account = currentAccount();
    if (!account) return;
    try {
      const result = await pickFromLibrary({ kinds: ["images"], limit: 1, edge: 1024 });
      ensureActive(account);
      const file = result?.media[0];
      if (file) void save(account, emoji, file);
    } catch (error) {
      if (!(error instanceof AccountChanged)) say(MOMENTS_ANSWERS, "composer.captureFailed");
    }
  };

  if (!library.data) {
    return (
      <Page testID="moment-library">
        {library.isError ? (
          <LoadFailed
            error={library.error}
            retry={() => void library.refetch()}
            namespace="moments"
          />
        ) : (
          <Spinner />
        )}
      </Page>
    );
  }
  const pictures = new Map(library.data.map((entry) => [entry.emoji, entry.image]));
  return (
    <Page testID="moment-library">
      <Text className="text-sm font-bold text-ink-soft">{t("library.lead")}</Text>
      <View className="flex-row flex-wrap justify-between gap-y-3">
        {REALMOJI_FACES.map((emoji) => {
          const picture = pictures.get(emoji);
          const source = pictureUrl(picture, 80);
          const name = `${realmojiGlyph(emoji)} ${t(`realmoji.${FACE_KEYS[emoji]}`)}`;
          return (
            <View
              key={emoji}
              testID={`moment-library-${emoji}`}
              accessibilityLabel={name}
              className="w-[48%] items-center gap-2 rounded-card bg-surface p-3"
            >
              <View className="size-20 items-center justify-center overflow-hidden rounded-full border-2 border-line bg-surface-2">
                {source ? (
                  <Image
                    source={{ uri: source }}
                    contentFit="cover"
                    style={{ width: 80, height: 80 }}
                  />
                ) : (
                  <Text className="text-3xl">{realmojiGlyph(emoji)}</Text>
                )}
              </View>
              <Text className="text-xs font-black text-ink">{name}</Text>
              <View className="flex-row items-center gap-1">
                <Button
                  testID={`moment-library-take-${emoji}`}
                  size="sm"
                  variant={picture ? "secondary" : "primary"}
                  icon={<Camera size={16} color={picture ? colors.ink : colors["on-brand"]} />}
                  loading={busy === emoji}
                  disabled={busy !== null}
                  onPress={() => setTaking(emoji)}
                >
                  {picture ? t("library.retake") : t("library.take")}
                </Button>
                {picture && (
                  <IconButton
                    testID={`moment-library-delete-${emoji}`}
                    label={`${t("library.delete")}: ${name}`}
                    icon={<Trash2 size={18} color={colors["ink-soft"]} />}
                    disabled={busy !== null}
                    onPress={() => void remove(emoji)}
                  />
                )}
              </View>
            </View>
          );
        })}
      </View>
      <FullScreenModal visible={taking !== null} onClose={() => setTaking(null)}>
        {taking !== null && (
          <CameraScreen
            key={taking}
            limitSeconds={60}
            photos
            photoOnly
            initialPosition="front"
            photoOnlyHint={t("selfie.lead", {
              face: `${realmojiGlyph(taking)} ${t(`realmoji.${FACE_KEYS[taking]}`)}`,
            })}
            onCapture={(file) => {
              const emoji = taking;
              setTaking(null);
              void save(accountAtCapture, emoji, file);
            }}
            onChooseImage={() => {
              const emoji = taking;
              setTaking(null);
              void choose(emoji);
            }}
            onClose={() => setTaking(null)}
          />
        )}
      </FullScreenModal>
    </Page>
  );
}
