import { useStore } from "@tanstack/react-form";
import { emoji, media } from "@tokuly/api";
import {
  addAliases,
  DEFAULT_MAX_ALIASES,
  DEFAULT_MAX_IMAGE_BYTES,
  EMOJI_LICENSE_MAX,
  EMOJI_NAME_MAX,
  type EmojiPicture,
  emojiLicenseRule,
  emojiNameInput,
  emojiNameRule,
  emojiPictureRule,
  isEmojiName,
} from "@tokuly/core/emoji/rules";
import { Image } from "expo-image";
import { ImagePlus } from "lucide-react-native";
import { useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, Image as TextImage, View } from "react-native";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { UploadVeil } from "#/components/being-checked";
import { ChipsField } from "#/components/chips-field";
import { useFieldContext, useFieldError, useFieldPlace, withForm } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { Field } from "#/components/text-field";
import { useAddMedia } from "#/features/media/add-media";
import type { LocalMedia } from "#/features/media/posts";
import { useUploadState } from "#/features/media/upload-stage";
import { type Account, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { AccountThemes, useTheme } from "#/lib/theme";
import { uploadAndProcess } from "#/lib/upload";
import { useCatalog } from "./catalog";
import { NS } from "./data";
import { emojiPicture } from "./emoji-picture";

const NO_CATEGORY = "";
/** A name wrong as typed: said once there is enough of it to be one. */
const NAME_LONG_ENOUGH = 2;

/** What the form edits. */
export interface EmojiDraft {
  name: string;
  picture: EmojiPicture;
  category: string;
  aliases: string[];
  license: string;
  sensitive: boolean;
  adultsOnly: boolean;
}

export const EMPTY_DRAFT: EmojiDraft = {
  name: "",
  picture: {},
  category: "",
  aliases: [],
  license: "",
  sensitive: false,
  adultsOnly: false,
};

/**
 * The fields of an emoji, as the web's form: its picture (sent as soon as it is chosen, seen at
 * text size on both themes), its name with a check while typing whether it is free, category,
 * search words, licence note and the sensitive mark.
 */
export const EmojiFields = withForm({
  defaultValues: EMPTY_DRAFT,
  props: {} as {
    /** The name the emoji has now (an edit): it is not checked against itself. */
    currentName?: string;
    maxImageBytes?: number;
    maxAliases?: number;
    /** The picture is on its way to the server: the form cannot be sent meanwhile. */
    uploading: boolean;
    onUploading(uploading: boolean): void;
  },
  render: function EmojiFieldsRender({
    form,
    currentName,
    maxImageBytes = DEFAULT_MAX_IMAGE_BYTES,
    maxAliases = DEFAULT_MAX_ALIASES,
    uploading,
    onUploading,
  }) {
    const { t } = useTranslation(NS);
    const catalog = useCatalog();
    /** The last name the server said is free. */
    const [free, setFree] = useState<string>();
    const [name, category] = useStore(form.store, (state) => [
      state.values.name,
      state.values.category,
    ]);
    const checkName = async ({ value, signal }: { value: string; signal: AbortSignal }) => {
      if (value === currentName || !isEmojiName(value)) return undefined;
      try {
        const answer = await api()
          .service(emoji.EmojiSubmissionService)
          .checkName({ name: value }, { signal });
        if (!answer.available) return answer.reason || "NAME_TAKEN";
        setFree(value);
      } catch {
        // Not knowing is no reason to block: saving checks again.
      }
      return undefined;
    };
    // A category the emoji has but the list lost (renamed meanwhile) stays selectable.
    const categories = new Set(catalog.categories.map((entry) => entry.name));
    if (category) categories.add(category);
    const nameOk = t("form.nameOk", { code: `:${name}:` });
    const nameHint = t("form.nameHint");
    return (
      <View className="gap-5">
        <form.AppField name="picture" validators={{ onChange: emojiPictureRule }}>
          {() => (
            <PictureField
              maxBytes={maxImageBytes}
              uploading={uploading}
              onUploading={onUploading}
            />
          )}
        </form.AppField>
        <form.AppField
          name="name"
          validators={{
            onChange: emojiNameRule,
            onChangeAsyncDebounceMs: 350,
            onChangeAsync: checkName,
          }}
        >
          {(field) => (
            <field.TextField
              live={name.length >= NAME_LONG_ENOUGH}
              namespace={NS}
              input={emojiNameInput}
              testID="emoji-name"
              label={t("fields.name")}
              maxLength={EMOJI_NAME_MAX}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="neko_love"
              hint={name !== "" && (name === currentName || name === free) ? nameOk : nameHint}
              otherHints={[nameOk, nameHint]}
            />
          )}
        </form.AppField>
        <View className="overflow-hidden rounded-2xl bg-surface">
          <form.AppField name="category">
            {(field) => (
              <field.Select
                testID="emoji-category"
                label={t("fields.category")}
                options={[
                  { value: NO_CATEGORY, label: t("form.noCategory") },
                  ...[...categories].map((entry) => ({ value: entry, label: entry })),
                ]}
              />
            )}
          </form.AppField>
          <form.AppField name="sensitive">
            {(field) => (
              <field.Control>
                {(sensitive: boolean, change) => (
                  <SwitchRow
                    testID="emoji-sensitive"
                    label={t("fields.sensitive")}
                    hint={t("form.sensitiveHint")}
                    value={sensitive}
                    onChange={change}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
          <form.AppField name="adultsOnly">
            {(field) => (
              <field.Control>
                {(adultsOnly: boolean, change) => (
                  <AdultsOnlySwitch value={adultsOnly} onChange={change} />
                )}
              </field.Control>
            )}
          </form.AppField>
        </View>
        <form.AppField name="aliases">
          {(field) => (
            <field.Control>
              {(aliases: string[], change) => (
                <ChipsField
                  testID="emoji-aliases"
                  chipTestID="emoji-alias"
                  label={t("fields.aliases")}
                  hint={t("form.aliasHint", { count: aliases.length, max: maxAliases })}
                  placeholder={t("form.aliasPlaceholder")}
                  items={aliases}
                  max={maxAliases}
                  removeLabel={(alias) => t("form.removeAlias", { alias })}
                  add={(typed) => change(addAliases(aliases, typed, maxAliases))}
                  onRemove={(alias) => change(aliases.filter((item) => item !== alias))}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
        <form.AppField name="license" validators={{ onChange: emojiLicenseRule }}>
          {(field) => (
            <field.TextField
              namespace={NS}
              testID="emoji-license"
              label={t("fields.license")}
              maxLength={EMOJI_LICENSE_MAX}
              multiline
              placeholder={t("form.licensePlaceholder")}
              hint={t("form.licenseHint")}
            />
          )}
        </form.AppField>
      </View>
    );
  },
});

/** The picture, sent as soon as it is chosen; what is wrong with a chosen one stands under it. */
function PictureField({
  maxBytes,
  uploading,
  onUploading,
}: {
  maxBytes: number;
  uploading: boolean;
  onUploading(uploading: boolean): void;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const upload = useUploadState();
  const field = useFieldContext<EmojiPicture>();
  const value = useStore(field.store, (state) => state.value);
  /** The file on the phone, while it goes up. */
  const [sending, setSending] = useState<string>();
  const [refused, setRefused] = useState<string>();
  const missing = useFieldError({ namespace: NS });
  const error = refused ?? missing;
  const { frame } = useFieldPlace(error);
  const picture = sending ?? value.url;
  const size = Math.round(maxBytes / 1024);

  const choose = async (picked: LocalMedia, account: Account) => {
    setRefused(undefined);
    const report = upload.begin();
    setSending(picked.uri);
    onUploading(true);
    try {
      const file = await emojiPicture(picked, maxBytes);
      if (!file) {
        setRefused(t("form.pictureTooLarge", { size }));
        return;
      }
      const asset = await uploadAndProcess(file, {
        purpose: media.AssetPurpose.CUSTOM_EMOJI,
        ...report,
        api: account.api,
      });
      field.handleChange({ url: file.uri, assetId: asset.id });
    } catch (failure) {
      if (isActive(account)) setRefused(errorMessage(failure, { namespace: NS }));
    } finally {
      setSending(undefined);
      onUploading(false);
    }
  };
  const adder = useAddMedia({
    rules: { kinds: ["image"], max: 1 },
    onAdd: ([picked], account) => void choose(picked, account),
  });

  return (
    <Field label={t("fields.picture")} error={error} frame={frame}>
      <View className="flex-row items-center gap-3">
        <Pressable
          testID="emoji-picture"
          accessibilityRole="button"
          accessibilityLabel={t(picture ? "form.changePicture" : "form.choosePicture")}
          disabled={uploading}
          onPress={adder.open}
          className={`size-28 items-center justify-center overflow-hidden rounded-card border-2 ${
            picture
              ? "border-solid border-ink bg-surface"
              : "border-dashed border-ink-faint bg-surface-2"
          }`}
        >
          {picture ? (
            <Image
              testID="emoji-picture-preview"
              source={picture}
              contentFit="contain"
              style={{ width: 80, height: 80 }}
            />
          ) : (
            <ImagePlus size={28} color={colors["ink-soft"]} />
          )}
          {uploading && <UploadVeil {...upload.state} />}
        </Pressable>
        <View className="min-w-0 flex-1 gap-1">
          <Text className="text-sm text-ink-soft">{t("form.pictureHint", { size })}</Text>
        </View>
      </View>
      {adder.node}
      {picture && <ThemePreview uri={picture} />}
    </Field>
  );
}

/** A line of text with the picture in it and a reaction, on the light and the dark theme. */
function ThemePreview({ uri }: { uri: string }) {
  const { t } = useTranslation(NS);
  const themes = useContext(AccountThemes);
  return (
    <View testID="emoji-preview" className="mt-1 flex-row gap-2">
      {(["light", "dark"] as const).map((name) => {
        const { colors } = themes[name];
        return (
          <View
            key={name}
            style={{ backgroundColor: colors.surface, borderColor: colors.line }}
            className="flex-1 gap-1.5 rounded-2xl border-2 px-3 py-2.5"
          >
            <Text style={{ color: colors["ink-faint"] }} className="text-[10px] font-black">
              {t(`preview.${name}`)}
            </Text>
            <Text style={{ color: colors.ink }} className="text-[15px] leading-6">
              {t("form.previewBefore")}
              <TextImage source={{ uri }} resizeMode="contain" style={{ width: 20, height: 20 }} />
              {t("form.previewAfter")}
            </Text>
            <View
              style={{ borderColor: colors.line }}
              className="h-7 flex-row items-center gap-1 self-start rounded-full border-2 px-2"
            >
              <Image source={uri} contentFit="contain" style={{ width: 16, height: 16 }} />
              <Text style={{ color: colors.ink }} className="text-xs font-bold">
                3
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}
