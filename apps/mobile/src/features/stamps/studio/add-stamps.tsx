import { useQueryClient } from "@tanstack/react-query";
import { media, stamp } from "@tokuly/api";
import { isStampFile, nameFromFile, packChanged, STAMP_ADD_BATCH } from "@tokuly/core/stamps";
import { STAMPS_ANSWERS } from "@tokuly/core/stamps/answers";
import { Image } from "expo-image";
import { FilePlus2, Images, Scissors } from "lucide-react-native";
import { type ReactNode, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { toast } from "#/components/toast";
import { useAddMedia } from "#/features/media/add-media";
import { pickFiles } from "#/features/media/files";
import { usePictureUpload } from "#/features/media/picture-upload";
import type { LocalFile } from "#/features/media/upload";
import { type Account, currentAccount, isActive } from "#/features/session/account";
import { errorMessage, reasonText } from "#/lib/errors";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { NS } from "../data";
import { useStampMaker } from "../maker";

/** What the server calls a dotLottie animation: Android and iOS have no type for the file. */
const LOTTIE = "application/zip+dotlottie";

interface NewStamp {
  file: LocalFile;
  /** Its first name; a photo of the library has none (the phone's names for photos are numbers). */
  name: string;
}

/**
 * A pack's stamps' heading and the ways they get into a pack: photos of the library (through the picture editor), and
 * finished files as they are (PNG, WebP, GIF, APNG, dotLottie). They are sent one after another
 * and what made it is added. A stamp is also made here, cut out of a picture.
 */
export function AddStamps({
  packId,
  openAs,
  room,
  allowed,
  title,
}: {
  packId: string;
  /** The id the page was opened by, whose cache holds the pack. */
  openAs: string;
  /** How many more the pack holds. */
  room: number;
  /** The pack takes stamps now (not while it is in review). */
  allowed: boolean;
  /** The heading over them, and beside it the picture on its way. */
  title: ReactNode;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [choosing, setChoosing] = useState(false);
  const [upload, setUpload] = useState<{ done: number; total: number }>();

  const maker = useStampMaker({
    title: t("studio.pack.makeTitle"),
    submitLabel: t("studio.pack.makeSubmit"),
    send: async (account, made) =>
      (await account.api.service(stamp.StampStudioService).addStamps({ packId, stamps: [made] }))
        .pack,
    done: (pack) => {
      void packChanged(queryClient, pack, openAs);
      say(STAMPS_ANSWERS, "toast.stampsAdded", { count: 1 });
    },
  });

  /** Why some could not be used, each reason once. */
  const refusals = useRef(new Set<string>());
  const picture = usePictureUpload({
    purpose: media.AssetPurpose.STAMP,
    namespace: NS,
    // Said once for all of them, at the end.
    onRefused: (message) => refusals.current.add(message),
  });
  const add = async (chosen: NewStamp[], account: Account) => {
    const accepted = chosen.slice(0, room);
    if (accepted.length < chosen.length)
      say(STAMPS_ANSWERS, "studio.pack.tooMany", { count: room });
    if (accepted.length === 0) return;
    setUpload({ done: 0, total: accepted.length });
    const ready: { assetId: string; name: string }[] = [];
    refusals.current.clear();
    for (const [index, { file, name }] of accepted.entries()) {
      // One file that cannot be a stamp does not keep the others out; they are counted at the end.
      // The chooser offers every file of the phone: what is no picture never leaves it.
      if (!isStampFile(file.name, file.type)) {
        refusals.current.add(reasonText("UNSUPPORTED_CONTENT_TYPE", { namespace: NS }) ?? "");
        setUpload({ done: index + 1, total: accepted.length });
        continue;
      }
      const sent = await picture.send({ ...file, contentType: file.type }, account);
      if (sent) ready.push({ assetId: sent.asset.id, name });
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
      if (ready.length > 0) say(STAMPS_ANSWERS, "toast.stampsAdded", { count: ready.length });
    } catch (error) {
      if (!isActive(account)) return;
      toast.error(errorMessage(error, { namespace: NS }));
    } finally {
      setUpload(undefined);
    }
    const failed = accepted.length - ready.length;
    if (failed > 0)
      say(
        STAMPS_ANSWERS,
        "studio.pack.uploadFailed",
        { count: failed },
        { detail: [...refusals.current].join("\n") },
      );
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
    <View className="gap-3">
      <View className="flex-row items-center gap-2 px-1">
        <View className="min-w-0 flex-1">{title}</View>
        {/* The one on its way, in a place it always has. */}
        <View className="size-11 overflow-hidden rounded-xl">
          {picture.sending && (
            <Image
              source={picture.sending}
              style={{ width: "100%", height: "100%" }}
              contentFit="contain"
            />
          )}
          {picture.veil}
        </View>
      </View>
      <View className="flex-row items-center gap-2">
        <Button
          testID="studio-add"
          size="sm"
          variant="lime"
          icon={<FilePlus2 size={16} color={INK_ON_BRIGHT} />}
          disabled={closed}
          labels={[t("studio.pack.addFiles"), t("studio.pack.uploading", { done: 10, total: 10 })]}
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
          onPress={maker.open}
        >
          {t("studio.pack.makeStamp")}
        </Button>
      </View>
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
      {maker.node}
    </View>
  );
}
