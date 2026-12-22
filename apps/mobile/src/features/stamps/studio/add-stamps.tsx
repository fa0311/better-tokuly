import { useQueryClient } from "@tanstack/react-query";
import { media, stamp } from "@tokuly/api";
import { isStampFile, nameFromFile, packChanged, STAMP_ADD_BATCH } from "@tokuly/core/stamps";
import { router, useFocusEffect } from "expo-router";
import { FilePlus2, Images, Scissors } from "lucide-react-native";
import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { toast } from "#/components/toast";
import { useAddMedia } from "#/features/media/add-media";
import { pickFiles } from "#/features/media/files";
import { type Account, currentAccount, isActive } from "#/features/session/account";
import { webScreenHref } from "#/features/web/handoff";
import { errorMessage, reasonText } from "#/lib/errors";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { type LocalFile, uploadAndProcess } from "#/lib/upload";
import { NS } from "../data";

/** What the server calls a dotLottie animation: Android and iOS have no type for the file. */
const LOTTIE = "application/zip+dotlottie";

interface NewStamp {
  file: LocalFile;
  /** Its first name; a photo of the library has none (the phone's names for photos are numbers). */
  name: string;
}

/**
 * The ways stamps get into a pack: photos of the library (through the picture editor), and
 * finished files as they are (PNG, WebP, GIF, APNG, dotLottie). They are sent one after another
 * and what made it is added. Cutting something out of its background is the web's editor.
 */
export function AddStamps({
  packId,
  openAs,
  room,
  allowed,
}: {
  packId: string;
  /** The id the page was opened by, whose cache holds the pack. */
  openAs: string;
  /** How many more the pack holds. */
  room: number;
  /** The pack takes stamps now (not while it is in review). */
  allowed: boolean;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [choosing, setChoosing] = useState(false);
  const [upload, setUpload] = useState<{ done: number; total: number }>();

  // What was made in the web's editor is in the pack when the person comes back from it.
  const onWeb = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (!onWeb.current) return;
      onWeb.current = false;
      void packChanged(queryClient, undefined);
    }, [queryClient]),
  );
  const cutOut = () => {
    onWeb.current = true;
    router.push(webScreenHref(`/stamps/studio/${packId}`));
  };

  const add = async (chosen: NewStamp[], account: Account) => {
    const accepted = chosen.slice(0, room);
    if (accepted.length < chosen.length) toast(t("studio.pack.tooMany", { count: room }));
    if (accepted.length === 0) return;
    setUpload({ done: 0, total: accepted.length });
    const ready: { assetId: string; name: string }[] = [];
    /** Why some could not be used, each reason once. */
    const refusals = new Set<string>();
    for (const [index, { file, name }] of accepted.entries()) {
      // One file that cannot be a stamp does not keep the others out; they are counted at the end.
      // The chooser offers every file of the phone: what is no picture never leaves it.
      if (!isStampFile(file.name, file.type)) {
        refusals.add(reasonText("UNSUPPORTED_CONTENT_TYPE", { namespace: NS }) ?? "");
        setUpload({ done: index + 1, total: accepted.length });
        continue;
      }
      try {
        const asset = await uploadAndProcess(file, {
          purpose: media.AssetPurpose.STAMP,
          api: account.api,
        });
        ready.push({ assetId: asset.id, name });
      } catch (error) {
        refusals.add(errorMessage(error, { namespace: NS }));
      }
      if (!isActive(account)) return;
      setUpload({ done: index + 1, total: accepted.length });
    }
    try {
      for (let start = 0; start < ready.length; start += STAMP_ADD_BATCH) {
        const { pack } = await account.api
          .service(stamp.StampStudioService)
          .addStamps({ packId, stamps: ready.slice(start, start + STAMP_ADD_BATCH) });
        if (!isActive(account)) return;
        void packChanged(queryClient, pack, openAs);
      }
      if (ready.length > 0) toast.success(t("toast.stampsAdded", { count: ready.length }));
    } catch (error) {
      if (!isActive(account)) return;
      toast.error(errorMessage(error, { namespace: NS }));
    } finally {
      setUpload(undefined);
    }
    const failed = accepted.length - ready.length;
    if (failed > 0)
      toast.error(t("studio.pack.uploadFailed", { count: failed }), {
        description: [...refusals].join("\n"),
      });
  };

  const photos = useAddMedia({
    rules: { kinds: ["image"], max: Math.min(room, STAMP_ADD_BATCH) },
    onAdd: (pictures, account) =>
      void add(
        pictures.map(({ uri, name, contentType }) => ({
          file: { uri, name, type: contentType },
          name: "",
        })),
        account,
      ),
  });
  const chooseFiles = async () => {
    const account = currentAccount();
    if (!account) return;
    try {
      const files = await pickFiles({ multiple: true });
      if (!isActive(account)) return;
      await add(
        files.map(({ uri, name, contentType }) => ({
          file: { uri, name, type: /\.lottie$/i.test(name) ? LOTTIE : (contentType ?? "") },
          name: nameFromFile(name),
        })),
        account,
      );
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const closed = !allowed || room === 0 || upload !== undefined;
  return (
    <View className="flex-row flex-wrap gap-2">
      <Button
        testID="studio-add"
        size="sm"
        variant="lime"
        icon={<FilePlus2 size={16} color={INK_ON_BRIGHT} />}
        disabled={closed}
        onPress={() => setChoosing(true)}
      >
        {upload ? t("studio.pack.uploading", upload) : t("studio.pack.addFiles")}
      </Button>
      <Button
        testID="studio-make"
        size="sm"
        variant="secondary"
        icon={<Scissors size={16} color={colors.ink} />}
        disabled={closed}
        onPress={cutOut}
      >
        {t("studio.pack.makeStamp")}
      </Button>
      <ActionSheet
        visible={choosing}
        onClose={() => setChoosing(false)}
        title={t("studio.pack.addFiles")}
        actions={[
          {
            key: "photos",
            label: t("media:add.libraryPhoto"),
            icon: <Images size={22} color={colors.ink} />,
            onPress: photos.openLibrary,
          },
          {
            key: "files",
            label: t("media:add.files"),
            icon: <FilePlus2 size={22} color={colors.ink} />,
            onPress: () => void chooseFiles(),
          },
        ]}
      />
      {photos.node}
    </View>
  );
}
