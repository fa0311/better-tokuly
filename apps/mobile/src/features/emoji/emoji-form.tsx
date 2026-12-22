import { useQuery } from "@tanstack/react-query";
import { emoji, media } from "@tokuly/api";
import { emojiKeys } from "@tokuly/core/emoji";
import {
  addAliases,
  DEFAULT_MAX_ALIASES,
  DEFAULT_MAX_IMAGE_BYTES,
  EMOJI_LICENSE_MAX,
  EMOJI_NAME_MAX,
  emojiNameInput,
  isEmojiName,
} from "@tokuly/core/emoji/rules";
import { Image } from "expo-image";
import { ImagePlus } from "lucide-react-native";
import { useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, Image as TextImage, View } from "react-native";
import { useDebounce } from "use-debounce";
import { ChipsField } from "#/components/chips-field";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { Spinner } from "#/components/page";
import { Field, TextField } from "#/components/text-field";
import { useAddMedia } from "#/features/media/add-media";
import type { LocalMedia } from "#/features/media/posts";
import { type Account, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { errorMessage, reasonText } from "#/lib/errors";
import { AccountThemes, useTheme } from "#/lib/theme";
import { uploadAndProcess } from "#/lib/upload";
import { useCatalog } from "./catalog";
import { NS } from "./data";
import { emojiPicture } from "./emoji-picture";

const NO_CATEGORY = "";

/** What the form edits. */
export interface EmojiDraft {
  name: string;
  /** The upload the picture comes from; unset while it is the emoji's current picture. */
  assetId?: string;
  /** What to show as the picture: a file on the phone, or the emoji's current picture. */
  pictureUrl?: string;
  /** The picture is on its way to the server: the form cannot be sent meanwhile. */
  uploading?: boolean;
  category: string;
  aliases: string[];
  license: string;
  sensitive: boolean;
}

export const EMPTY_DRAFT: EmojiDraft = {
  name: "",
  category: "",
  aliases: [],
  license: "",
  sensitive: false,
};

/** Whether a draft can be sent: a valid name and a picture that finished uploading. */
export const draftReady = (draft: EmojiDraft) =>
  isEmojiName(draft.name) && Boolean(draft.pictureUrl) && !draft.uploading;

/**
 * The fields of an emoji, as the web's form: its picture (sent as soon as it is chosen, seen at
 * text size on both themes), its name with a check while typing whether it is free, category,
 * search words, licence note and the sensitive mark.
 */
export function EmojiForm({
  draft,
  onChange,
  currentName,
  maxImageBytes = DEFAULT_MAX_IMAGE_BYTES,
  maxAliases = DEFAULT_MAX_ALIASES,
}: {
  draft: EmojiDraft;
  onChange(patch: Partial<EmojiDraft>): void;
  /** The name the emoji has now (an edit): it is not checked against itself. */
  currentName?: string;
  maxImageBytes?: number;
  maxAliases?: number;
}) {
  const { t } = useTranslation(NS);
  const catalog = useCatalog();
  const name = useNameCheck(draft.name, currentName);
  // A category the emoji has but the list lost (renamed meanwhile) stays selectable.
  const categories = new Set(catalog.categories.map((category) => category.name));
  if (draft.category) categories.add(draft.category);
  return (
    <View className="gap-5">
      <PictureField draft={draft} onChange={onChange} maxBytes={maxImageBytes} />
      <TextField
        testID="emoji-name"
        label={t("fields.name")}
        value={draft.name}
        maxLength={EMOJI_NAME_MAX}
        autoCapitalize="none"
        autoCorrect={false}
        placeholder="neko_love"
        onChangeText={(typed) => onChange({ name: emojiNameInput(typed) })}
        error={name.error}
        hint={name.ok ? t("form.nameOk", { code: `:${draft.name}:` }) : t("form.nameHint")}
      />
      <View className="overflow-hidden rounded-2xl bg-surface">
        <SelectField
          testID="emoji-category"
          label={t("fields.category")}
          value={draft.category}
          onChange={(category) => onChange({ category })}
          options={[
            { value: NO_CATEGORY, label: t("form.noCategory") },
            ...[...categories].map((category) => ({ value: category, label: category })),
          ]}
        />
        <SwitchRow
          testID="emoji-sensitive"
          label={t("fields.sensitive")}
          hint={t("form.sensitiveHint")}
          value={draft.sensitive}
          onChange={(sensitive) => onChange({ sensitive })}
        />
      </View>
      <ChipsField
        testID="emoji-aliases"
        chipTestID="emoji-alias"
        label={t("fields.aliases")}
        hint={t("form.aliasHint", { count: draft.aliases.length, max: maxAliases })}
        placeholder={t("form.aliasPlaceholder")}
        items={draft.aliases}
        max={maxAliases}
        removeLabel={(alias) => t("form.removeAlias", { alias })}
        add={(typed) => onChange({ aliases: addAliases(draft.aliases, typed, maxAliases) })}
        onRemove={(alias) => onChange({ aliases: draft.aliases.filter((item) => item !== alias) })}
      />
      <TextField
        testID="emoji-license"
        label={t("fields.license")}
        value={draft.license}
        maxLength={EMOJI_LICENSE_MAX}
        multiline
        placeholder={t("form.licensePlaceholder")}
        onChangeText={(license) => onChange({ license })}
        hint={t("form.licenseHint")}
      />
    </View>
  );
}

/** Whether a name can be had, asked a moment after typing stops. */
function useNameCheck(name: string, currentName: string | undefined) {
  const { t } = useTranslation(NS);
  const wellFormed = isEmojiName(name);
  const [settled] = useDebounce(name, 350);
  const checkable = wellFormed && settled === name && name !== currentName;
  const check = useQuery({
    queryKey: emojiKeys.nameCheck(name),
    queryFn: () => api().service(emoji.EmojiSubmissionService).checkName({ name }),
    enabled: checkable,
    staleTime: 10_000,
  });
  const answer = checkable ? check.data : undefined;
  if (name && !wellFormed) return { ok: false, error: t("form.nameInvalid") };
  if (answer && !answer.available)
    return {
      ok: false,
      error: reasonText(answer.reason, { namespace: NS }) ?? t("errors:NAME_TAKEN"),
    };
  return { ok: wellFormed && (name === currentName || answer !== undefined) };
}

function PictureField({
  draft,
  onChange,
  maxBytes,
}: {
  draft: EmojiDraft;
  onChange(patch: Partial<EmojiDraft>): void;
  maxBytes: number;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string>();
  const size = Math.round(maxBytes / 1024);

  const choose = async (picked: LocalMedia, account: Account) => {
    const before = { pictureUrl: draft.pictureUrl, assetId: draft.assetId };
    setError(undefined);
    setProgress(0);
    onChange({ pictureUrl: picked.uri, assetId: undefined, uploading: true });
    try {
      const file = await emojiPicture(picked, maxBytes);
      if (!file) {
        setError(t("form.pictureTooLarge", { size }));
        onChange({ ...before, uploading: false });
        return;
      }
      const asset = await uploadAndProcess(file, {
        purpose: media.AssetPurpose.CUSTOM_EMOJI,
        onProgress: setProgress,
        api: account.api,
      });
      onChange({ pictureUrl: file.uri, assetId: asset.id, uploading: false });
    } catch (failure) {
      onChange({ ...before, uploading: false });
      if (isActive(account)) setError(errorMessage(failure, { namespace: NS }));
    }
  };
  const adder = useAddMedia({
    rules: { kinds: ["image"], max: 1 },
    onAdd: ([picked], account) => void choose(picked, account),
  });

  return (
    <Field label={t("fields.picture")} error={error}>
      <View className="flex-row items-center gap-3">
        <Pressable
          testID="emoji-picture"
          accessibilityRole="button"
          accessibilityLabel={t(draft.pictureUrl ? "form.changePicture" : "form.choosePicture")}
          disabled={draft.uploading}
          onPress={adder.open}
          className={`size-28 items-center justify-center overflow-hidden rounded-card border-2 ${
            draft.pictureUrl
              ? "border-solid border-ink bg-surface"
              : "border-dashed border-ink-faint bg-surface-2"
          }`}
        >
          {draft.pictureUrl ? (
            <Image
              testID="emoji-picture-preview"
              source={draft.pictureUrl}
              contentFit="contain"
              style={{ width: 80, height: 80 }}
            />
          ) : (
            <ImagePlus size={28} color={colors["ink-soft"]} />
          )}
          {draft.uploading && (
            <View className="absolute inset-0 items-center justify-center bg-black/45">
              <Spinner />
            </View>
          )}
        </Pressable>
        <View className="min-w-0 flex-1 gap-1">
          <Text className="text-sm text-ink-soft">{t("form.pictureHint", { size })}</Text>
          {draft.uploading && (
            <Text accessibilityLiveRegion="polite" className="text-sm font-bold text-brand">
              {t(progress < 1 ? "form.uploadingPercent" : "form.processing", {
                percent: Math.round(progress * 100),
              })}
            </Text>
          )}
        </View>
      </View>
      {adder.node}
      {draft.pictureUrl && <ThemePreview uri={draft.pictureUrl} />}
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
