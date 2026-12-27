import { media } from "@tokuly/api";
import { STAMP_META_FIELDS } from "@tokuly/core/stamps";
import { parseStampWords } from "@tokuly/core/stamps/rules";
import { Image } from "expo-image";
import { type ReactNode, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { UploadVeil } from "#/components/being-checked";
import { Button } from "#/components/button";
import { showRefusal, useAppForm } from "#/components/form";
import { FullScreenModal } from "#/components/full-screen-modal";
import { KeyboardAwareScrollView } from "#/components/keyboard";
import { useAddMedia } from "#/features/media/add-media";
import { CutoutEditor } from "#/features/media/cutout-editor";
import type { LocalMedia } from "#/features/media/posts";
import type { MediaRules } from "#/features/media/rules";
import { uploadPicked } from "#/features/media/upload";
import { useUploadState } from "#/features/media/upload-stage";
import type { Account } from "#/features/session/account";
import { useWrite } from "#/features/session/use-write";
import { NS } from "./data";
import { EMPTY_META, StampMetaFields } from "./meta-form";

/** A finished cut-out, uploaded and ready to become a stamp. */
export interface MadeStamp {
  assetId: string;
  name: string;
  emoji: string;
  keywords: string[];
}

export interface StampMakerOptions<Answer> {
  /** Heading of the last step, e.g. マイスタンプに追加. */
  title: string;
  /** The button that finishes. */
  submitLabel: string;
  /** Turns the uploaded cut-out into a stamp of the account's. */
  send(account: Account, made: MadeStamp): Promise<Answer>;
  done(answer: Exclude<Answer, undefined>): void;
}

/** A stamp is made from one picture; the cut-out is the editor, so nothing is edited before it. */
const SOURCE: MediaRules = { kinds: ["image"], max: 1, tools: [] };

/**
 * Makes a stamp from a picture, as on the web: take or choose one, cut it out, give it a name.
 * What it is added to, the person's own stamps or a pack, is `send`'s. Render `node` once.
 */
export function useStampMaker<Answer>(options: StampMakerOptions<Answer>): {
  open(): void;
  node: ReactNode;
} {
  const [picture, setPicture] = useState<LocalMedia | null>(null);
  const source = useAddMedia({ rules: SOURCE, onAdd: ([picked]) => setPicture(picked) });
  const close = () => setPicture(null);
  // While it goes up, the back button keeps the screen: its answer is still to come.
  const busy = useRef(false);
  return {
    open: source.open,
    node: (
      <>
        {source.node}
        <FullScreenModal visible={picture !== null} onClose={() => !busy.current && close()}>
          {picture && (
            <Maker
              key={picture.uri}
              {...options}
              picture={picture}
              onBusy={(now) => {
                busy.current = now;
              }}
              onAnother={() => {
                close();
                source.open();
              }}
              onClose={close}
            />
          )}
        </FullScreenModal>
      </>
    ),
  };
}

function Maker<Answer>({
  picture,
  title,
  submitLabel,
  send,
  done,
  onBusy,
  onAnother,
  onClose,
}: StampMakerOptions<Answer> & {
  picture: LocalMedia;
  onBusy(busy: boolean): void;
  onAnother(): void;
  onClose(): void;
}) {
  const { t } = useTranslation(NS);
  const [cut, setCut] = useState<LocalMedia | null>(null);
  const [naming, setNaming] = useState(false);
  /** The cut-out that is up already: a second try after a refusal sends no picture again. */
  const uploaded = useRef<{ uri: string; assetId: string }>(undefined);
  const upload = useUploadState();
  const make = useWrite({
    scope: "stamp-maker",
    namespace: NS,
    once: true,
    send: async (account, { file, ...meta }: Omit<MadeStamp, "assetId"> & { file: LocalMedia }) => {
      onBusy(true);
      try {
        if (uploaded.current?.uri !== file.uri) {
          const asset = await uploadPicked(
            account,
            media.AssetPurpose.STAMP,
            { uri: file.uri, name: "stamp.png", type: file.contentType },
            upload.begin(),
          );
          uploaded.current = { uri: file.uri, assetId: asset.id };
        }
        return await send(account, { assetId: uploaded.current.assetId, ...meta });
      } finally {
        onBusy(false);
      }
    },
    done: (answer) => {
      onClose();
      done(answer as Exclude<Answer, undefined>);
    },
  });
  const form = useAppForm({
    defaultValues: EMPTY_META,
    onSubmit: async ({ value, formApi }) => {
      if (!cut) return;
      try {
        await make.send({
          file: cut,
          name: value.name.trim(),
          emoji: value.emoji.trim(),
          keywords: parseStampWords(value.keywords),
        });
      } catch (error) {
        showRefusal(formApi, error, STAMP_META_FIELDS, NS);
      }
    },
  });

  return (
    <SafeAreaView className="flex-1 bg-bg" testID="stamp-maker">
      {/* The editor stays behind the last step, so "back" returns to the work as it was. */}
      <View className="flex-1" style={naming ? { display: "none" } : undefined}>
        <CutoutEditor
          picture={picture}
          frame="stamp"
          onBack={onAnother}
          backLabel={t("editor.pickAnother")}
          onDone={(result) => {
            setCut(result);
            setNaming(true);
          }}
          doneLabel={t("common:actions.next")}
        />
      </View>
      {naming && cut && (
        <KeyboardAwareScrollView contentContainerClassName="gap-4 px-4 pt-4 pb-6">
          <Text accessibilityRole="header" className="text-center text-lg font-black text-ink">
            {title}
          </Text>
          <View className="items-center rounded-card bg-surface-2 py-4">
            <View className="size-40 overflow-hidden rounded-2xl">
              <Image
                testID="stamp-maker-preview"
                accessibilityLabel={t("editor.preview")}
                source={{ uri: cut.uri }}
                contentFit="contain"
                style={{ width: 160, height: 160 }}
              />
              {make.isPending && <UploadVeil {...upload.state} />}
            </View>
          </View>
          <StampMetaFields form={form} sending={make.isPending} />
          <View className="flex-row justify-end gap-2">
            <Button
              variant="ghost"
              testID="stamp-maker-back"
              disabled={make.isPending}
              onPress={() => setNaming(false)}
            >
              {t("common:actions.back")}
            </Button>
            <form.AppForm>
              <form.SubmitButton variant="lime" testID="stamp-maker-submit">
                {submitLabel}
              </form.SubmitButton>
            </form.AppForm>
          </View>
        </KeyboardAwareScrollView>
      )}
    </SafeAreaView>
  );
}
