import { useStore } from "@tanstack/react-form";
import { type common, identity, maxItems, media } from "@tokuly/api";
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
import { Pressable, View } from "react-native";
import { Button } from "#/components/button";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { IconButton } from "#/components/icon-button";
import { useUnsavedForm } from "#/components/leave-guard";
import { Section } from "#/components/page";
import { FieldRow } from "#/components/text-field";
import { useAddMedia } from "#/features/media/add-media";
import { usePictureUpload } from "#/features/media/picture-upload";
import { mediaUrl } from "#/lib/config";
import { useTheme } from "#/lib/theme";
import { AVATAR_FRAME } from "../profile-image";
import { AudienceRow, NS, type PartProps, SaveBar, usePart, useRowKeys } from "./shared";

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

const valuesOf = (extras: identity.ProfileExtras) => ({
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
  /** The rows whose picture is on its way: saving waits for them. */
  const [uploading, setUploading] = useState<readonly string[]>([]);
  const { base, save } = usePart({ extras });
  const form = useAppForm({
    defaultValues: valuesOf(base),
    onSubmit: async ({ value, formApi }) => {
      try {
        const stored = await save(
          {
            oshi: value.oshi.map(({ id, name, url, emoji, imageAssetId }) => ({
              id,
              name: name.trim(),
              url: url.trim(),
              emoji: emoji.trim(),
              imageAssetId,
            })),
          },
          { oshi: value.audience },
        );
        if (stored) formApi.reset(valuesOf(stored));
      } catch (error) {
        showRefusal(formApi, error, {}, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  useUnsavedForm(useStore(form.store, (state) => !state.isDefaultValue) || uploading.length > 0);
  const oshi = useStore(form.store, (state) => state.values.oshi);
  /** The row may stand elsewhere, or be gone, by the time its picture has arrived. */
  const setImage = (key: string, asset: media.Asset) => {
    const index = form.state.values.oshi.findIndex((each) => each.key === key);
    if (index < 0) return;
    form.setFieldValue(`oshi[${index}].imageAssetId`, asset.id);
    form.setFieldValue(`oshi[${index}].imageUrl`, asset.url);
  };
  return (
    <Section title={t("oshi.title")} lead={t("oshi.lead")}>
      <SentFields sending={submitting} className="">
        <form.AppField name="oshi" mode="array">
          {(list) =>
            oshi.map((each, index) => (
              <View key={each.key} testID="book-oshi" className="gap-3 border-b-4 border-bg p-4">
                <FieldRow className="flex-row items-end gap-3">
                  <OshiImage
                    testID={`book-oshi-image-${index}`}
                    imageUrl={each.imageUrl}
                    onUploading={(on) =>
                      setUploading((now) =>
                        on ? [...now, each.key] : now.filter((key) => key !== each.key),
                      )
                    }
                    onUploaded={(asset) => setImage(each.key, asset)}
                  />
                  <View className="w-20">
                    <form.AppField
                      name={`oshi[${index}].emoji`}
                      validators={{ onChange: oshiEmojiRule }}
                    >
                      {(field) => (
                        <field.TextField
                          namespace={NS}
                          testID={`book-oshi-emoji-${index}`}
                          label={t("oshi.emoji")}
                          live
                          maxLength={16}
                        />
                      )}
                    </form.AppField>
                  </View>
                  <View className="flex-1 items-end pb-1">
                    <IconButton
                      testID={`book-oshi-delete-${index}`}
                      icon={<Trash2 size={18} color={colors.ink} />}
                      label={t("oshi.delete")}
                      onPress={() => list.removeValue(index)}
                    />
                  </View>
                </FieldRow>
                <form.AppField name={`oshi[${index}].name`} validators={{ onChange: oshiNameRule }}>
                  {(field) => (
                    <field.TextField
                      namespace={NS}
                      testID={`book-oshi-name-${index}`}
                      label={t("oshi.name")}
                      maxLength={OSHI_NAME_MAX}
                    />
                  )}
                </form.AppField>
                <form.AppField name={`oshi[${index}].url`} validators={{ onChange: oshiUrlRule }}>
                  {(field) => (
                    <field.TextField
                      namespace={NS}
                      testID={`book-oshi-url-${index}`}
                      label={t("oshi.url")}
                      placeholder="https://"
                      keyboardType="url"
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  )}
                </form.AppField>
              </View>
            ))
          }
        </form.AppField>
        <form.AppField name="audience">
          {(field) => (
            <field.Control>
              {(audience: common.Visibility, change) => (
                <AudienceRow
                  testID="book-audience-oshi"
                  what={t("oshi.title")}
                  value={audience}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
      </SentFields>
      <form.AppForm>
        <SaveBar
          beside={
            <Button
              testID="book-oshi-add"
              variant="secondary"
              icon={<Plus size={16} color={colors.ink} />}
              disabled={submitting || oshi.length >= MAX_OSHI}
              onPress={() =>
                form.pushFieldValue("oshi", { key: newKey(), id: "", name: "", url: "", emoji: "" })
              }
            >
              {t("oshi.add")}
            </Button>
          }
        >
          <form.SubmitButton testID="book-oshi-save" disabled={uploading.length > 0}>
            {t("save")}
          </form.SubmitButton>
        </SaveBar>
      </form.AppForm>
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
  const picture = usePictureUpload({
    purpose: media.AssetPurpose.AVATAR,
    namespace: NS,
    frame: AVATAR_FRAME,
  });
  const adding = useAddMedia({
    rules: { kinds: ["image"], max: 1, aspect: AVATAR_FRAME.aspect },
    onAdd: async ([image], account) => {
      onUploading(true);
      const sent = await picture.send(image, account);
      if (sent) onUploaded(sent.asset);
      onUploading(false);
    },
  });
  const shown = picture.sending ?? mediaUrl(imageUrl);
  return (
    <>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={t("oshi.image")}
        disabled={picture.busy}
        onPress={adding.open}
        className="size-16 items-center justify-center overflow-hidden rounded-xl border-2 border-ink bg-surface-2 active:opacity-70"
      >
        {shown ? (
          <Image
            source={{ uri: shown }}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
          />
        ) : (
          <ImagePlus size={22} color={colors.ink} />
        )}
        {picture.veil}
      </Pressable>
      {adding.node}
    </>
  );
}
