import { create, identity, maxItems, media } from "@tokuly/api";
import { audiencesOf } from "@tokuly/core/profile";
import {
  OSHI_NAME_MAX,
  oshiEmojiRule,
  oshiNameRule,
  oshiUrlRule,
} from "@tokuly/core/profile/rules";
import { Image } from "expo-image";
import { ImagePlus, Plus, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, View } from "react-native";
import { Button } from "#/components/button";
import { IconButton } from "#/components/icon-button";
import { Section } from "#/components/page";
import { toast } from "#/components/toast";
import { useAddMedia } from "#/features/media/add-media";
import { isActive } from "#/features/session/account";
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { uploadAndProcess } from "#/lib/upload";
import { AVATAR_FRAME, fitToFrame } from "../profile-image";
import {
  AudienceRow,
  allValid,
  changeRow,
  NS,
  type PartProps,
  RuleField,
  SaveBar,
  useRowKeys,
  useSavePart,
} from "./shared";

const MAX_OSHI = maxItems(identity.OshiListSchema, "items") ?? Infinity;

interface OshiDraft {
  key: string;
  id: string;
  name: string;
  url: string;
  emoji: string;
  imageUrl?: string;
  /** Set when a new picture was chosen. */
  imageAssetId?: string;
}

const draftOf = (extras: identity.ProfileExtras) => ({
  audience: audiencesOf(extras).oshi,
  oshi: extras.oshi.map(
    ({ id, name, url, emoji, image }): OshiDraft => ({
      key: id,
      id,
      name,
      url,
      emoji,
      imageUrl: image?.url,
    }),
  ),
});

/** 推し: up to ten, each with a picture, an emoji and a page. */
export function OshiPart({ extras }: PartProps) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const newKey = useRowKeys();
  const [draft, setDraft] = useState(() => draftOf(extras));
  const [tried, setTried] = useState(false);
  /** The rows whose picture is on its way: saving waits for them. */
  const [uploading, setUploading] = useState<readonly string[]>([]);
  const save = useSavePart({ extras }, (saved) => {
    setDraft(draftOf(saved));
    setTried(false);
  });
  const setOshi = (next: (now: OshiDraft[]) => OshiDraft[]) =>
    setDraft((now) => ({ ...now, oshi: next(now.oshi) }));
  const submit = () => {
    setTried(true);
    const valid = allValid(
      draft.oshi.flatMap((each) => [
        [oshiNameRule, each.name] as const,
        [oshiEmojiRule, each.emoji] as const,
        [oshiUrlRule, each.url] as const,
      ]),
    );
    if (!valid) return;
    save.mutate({
      patch: {
        oshi: create(identity.OshiListSchema, {
          items: draft.oshi.map(({ id, name, url, emoji, imageAssetId }) => ({
            id,
            name: name.trim(),
            url: url.trim(),
            emoji: emoji.trim(),
            imageAssetId,
          })),
        }),
      },
      audiences: { oshi: draft.audience },
    });
  };
  return (
    <Section title={t("oshi.title")} lead={t("oshi.lead")}>
      {draft.oshi.map((each, index) => {
        const change = (patch: Partial<OshiDraft>) =>
          setOshi((now) => changeRow(now, each.key, patch));
        return (
          <View key={each.key} testID="book-oshi" className="gap-3 border-b-4 border-bg p-4">
            <View className="flex-row items-end gap-3">
              <OshiImage
                testID={`book-oshi-image-${index}`}
                imageUrl={each.imageUrl}
                onUploading={(on) =>
                  setUploading((now) =>
                    on ? [...now, each.key] : now.filter((key) => key !== each.key),
                  )
                }
                onUploaded={(asset) => change({ imageAssetId: asset.id, imageUrl: asset.url })}
              />
              <View className="w-20">
                <RuleField
                  testID={`book-oshi-emoji-${index}`}
                  rule={oshiEmojiRule}
                  tried={tried}
                  label={t("oshi.emoji")}
                  value={each.emoji}
                  onChangeText={(emoji) => change({ emoji })}
                  maxLength={16}
                />
              </View>
              <View className="flex-1 items-end pb-1">
                <IconButton
                  testID={`book-oshi-delete-${index}`}
                  icon={<Trash2 size={18} color={colors.ink} />}
                  label={t("oshi.delete")}
                  onPress={() => setOshi((now) => now.filter(({ key }) => key !== each.key))}
                />
              </View>
            </View>
            <RuleField
              testID={`book-oshi-name-${index}`}
              rule={oshiNameRule}
              tried={tried}
              label={t("oshi.name")}
              value={each.name}
              onChangeText={(name) => change({ name })}
              maxLength={OSHI_NAME_MAX}
            />
            <RuleField
              testID={`book-oshi-url-${index}`}
              rule={oshiUrlRule}
              tried={tried}
              label={t("oshi.url")}
              value={each.url}
              onChangeText={(url) => change({ url })}
              placeholder="https://"
              keyboardType="url"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
        );
      })}
      <AudienceRow
        testID="book-audience-oshi"
        what={t("oshi.title")}
        value={draft.audience}
        onChange={(audience) => setDraft((now) => ({ ...now, audience }))}
      />
      <SaveBar
        testID="book-oshi-save"
        saving={save.isPending}
        disabled={uploading.length > 0}
        onPress={submit}
      >
        <Button
          testID="book-oshi-add"
          variant="secondary"
          icon={<Plus size={16} color={colors.ink} />}
          disabled={draft.oshi.length >= MAX_OSHI}
          onPress={() => {
            const added = { key: newKey(), id: "", name: "", url: "", emoji: "" };
            setOshi((now) => [...now, added]);
          }}
        >
          {t("oshi.add")}
        </Button>
      </SaveBar>
    </Section>
  );
}

/** An oshi's picture: a square, taken or chosen and cut like a profile picture. */
function OshiImage({
  imageUrl,
  onUploading,
  onUploaded,
  testID,
}: {
  imageUrl?: string;
  onUploading(on: boolean): void;
  onUploaded(asset: media.Asset): void;
  testID: string;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const [busy, setBusy] = useState(false);
  const adding = useAddMedia({
    rules: { kinds: ["image"], max: 1, aspect: AVATAR_FRAME.aspect },
    onAdd: async ([image], account) => {
      setBusy(true);
      onUploading(true);
      try {
        const file = await fitToFrame(image, AVATAR_FRAME);
        const asset = await uploadAndProcess(
          { ...file, name: "oshi.jpg" },
          { purpose: media.AssetPurpose.AVATAR, api: account.api },
        );
        if (isActive(account)) onUploaded(asset);
      } catch (error) {
        if (isActive(account)) toast.error(errorMessage(error, { namespace: NS }));
      } finally {
        setBusy(false);
        onUploading(false);
      }
    },
  });
  return (
    <>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={t("oshi.image")}
        disabled={busy}
        onPress={adding.open}
        className="size-16 items-center justify-center overflow-hidden rounded-xl border-2 border-ink bg-surface-2 active:opacity-70"
      >
        {busy ? (
          <ActivityIndicator color={colors.brand} />
        ) : imageUrl ? (
          <Image
            source={{ uri: mediaUrl(imageUrl) }}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
          />
        ) : (
          <ImagePlus size={22} color={colors.ink} />
        )}
      </Pressable>
      {adding.node}
    </>
  );
}
