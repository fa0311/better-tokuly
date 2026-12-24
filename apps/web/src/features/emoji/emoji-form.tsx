import { useStore } from "@tanstack/react-form";
import { type emoji as emojiApi, media } from "@tokuly/api";
import {
  addAliases,
  DEFAULT_MAX_ALIASES,
  DEFAULT_MAX_IMAGE_BYTES,
  EMOJI_IMAGE_TYPES,
  EMOJI_LICENSE_MAX,
  EMOJI_NAME_MAX,
  type EmojiPicture,
  emojiLicenseRule,
  emojiNameInput,
  emojiNameRule,
  emojiPictureRule,
  isEmojiName,
} from "@tokuly/core/emoji/rules";
import { Check, ImagePlus, X } from "lucide-react";
import { type KeyboardEvent, useId, useState } from "react";
import { toast } from "sonner";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { usePictureUpload } from "#/components/picture-upload";
import { Chip } from "#/components/ui/card";
import { FieldMessage } from "#/components/ui/field";
import { useFieldContext, useFieldError, withForm } from "#/components/ui/form";
import { SelectField } from "#/components/ui/select";
import { Spinner } from "#/components/ui/spinner";
import { SwitchRow } from "#/components/ui/switch";
import { type MediaRules, useAddMedia } from "#/features/media";
import { cn } from "#/lib/cn";
import { isInputMethodKey } from "#/lib/input-method";
import { useTranslation } from "#/lib/use-translation";
import { submissionClient } from "./api";
import { useCatalog } from "./catalog";
import { ThemePreview } from "./parts";

const PICTURE: MediaRules = { kinds: ["image"], types: EMOJI_IMAGE_TYPES, max: 1 };

/** What an emoji form edits. */
export interface EmojiDraft {
  name: string;
  picture: EmojiPicture;
  category: string;
  aliases: string[];
  license: string;
  sensitive: boolean;
  adultsOnly: boolean;
  localOnly: boolean;
}

export const EMPTY_DRAFT: EmojiDraft = {
  name: "",
  picture: {},
  category: "",
  aliases: [],
  license: "",
  sensitive: false,
  adultsOnly: false,
  localOnly: false,
};

/** What a form starts from that changes an emoji. */
export const draftOf = (emoji: emojiApi.CustomEmoji, license: string): EmojiDraft => ({
  name: emoji.name,
  picture: { url: emoji.image?.url },
  category: emoji.category,
  aliases: [...emoji.aliases],
  license,
  sensitive: emoji.sensitive,
  adultsOnly: emoji.adultsOnly,
  localOnly: emoji.localOnly,
});

/** Where the server's word about an emoji goes. */
export const EMOJI_FIELDS = {
  NAME_INVALID: "name",
  NAME_TAKEN: "name",
  NAME_RESERVED: "name",
  LICENSE_TOO_LONG: "license",
  ASSET_NOT_FOUND: "picture",
  ASSET_WRONG_PURPOSE: "picture",
  ASSET_NOT_READY: "picture",
  ASSET_FAILED: "picture",
  ASSET_NOT_IMAGE: "picture",
  IMAGE_TOO_LARGE: "picture",
  IMAGE_TOO_SMALL: "picture",
} as const;

/** A name wrong as typed: said once there is enough of it to be one. */
const NAME_LONG_ENOUGH = 2;

/**
 * The fields of an emoji: picture (uploaded as soon as it is chosen, with a
 * live preview at text size on both themes), name with an availability
 * check while typing, category, aliases, licence note and flags. Used by the
 * submission form and by the moderators' add and edit dialogs.
 */
export const EmojiFields = withForm({
  defaultValues: EMPTY_DRAFT,
  props: {} as {
    /** The name the emoji has now (an edit): it is not checked against itself. */
    currentName?: string;
    /** Largest picture accepted, in bytes. */
    maxImageBytes?: number;
    maxAliases?: number;
    /** A moderator's form: reserved names are allowed and the "this server only" flag is offered. */
    staff?: boolean;
  },
  render: function EmojiFields({
    form,
    currentName,
    maxImageBytes = DEFAULT_MAX_IMAGE_BYTES,
    maxAliases = DEFAULT_MAX_ALIASES,
    staff = false,
  }) {
    const { t } = useTranslation("emoji");
    const catalog = useCatalog();
    /** The last name the server said is free. */
    const [free, setFree] = useState<string>();
    const checkName = async ({ value, signal }: { value: string; signal: AbortSignal }) => {
      if (value === currentName || !isEmojiName(value)) return undefined;
      try {
        const answer = await submissionClient().checkName({ name: value }, { signal });
        // A moderator may give a reserved name; everything else the check says holds for them too.
        if (!answer.available && !(staff && answer.reason === "NAME_RESERVED"))
          return answer.reason || "NAME_TAKEN";
        setFree(value);
      } catch {
        // Not knowing is no reason to block: saving checks again.
      }
      return undefined;
    };
    const names = catalog.categories.map((entry) => entry.name);

    return (
      <div className="flex flex-col gap-5">
        <form.AppField name="picture" validators={{ onChange: emojiPictureRule }}>
          {() => (
            <form.Subscribe selector={(state) => state.values.name}>
              {(name) => <PictureInput name={name} maxBytes={maxImageBytes} />}
            </form.Subscribe>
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
          {(field) => {
            const name = field.state.value;
            const { isValidating, errors } = field.state.meta;
            const ok =
              !isValidating &&
              errors.length === 0 &&
              name !== "" &&
              (name === currentName || name === free);
            return (
              <field.TextField
                live={name.length >= NAME_LONG_ENOUGH}
                namespace="emoji"
                input={emojiNameInput}
                label={t("fields.name")}
                maxLength={EMOJI_NAME_MAX}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder="neko_love"
                hint={ok ? t("form.nameOk", { code: `:${name}:` }) : t("form.nameHint")}
                trailing={
                  isValidating ? (
                    <Spinner className="mr-2 size-4 text-ink-faint" />
                  ) : ok ? (
                    <Check
                      className="mr-2 size-5 text-success"
                      aria-label={t("form.nameAvailable")}
                    />
                  ) : undefined
                }
              />
            );
          }}
        </form.AppField>

        <form.AppField name="category">
          {(field) => (
            <field.Control>
              {(category: string, change) => (
                <SelectField
                  label={t("fields.category")}
                  value={category}
                  onChange={change}
                  options={[
                    { value: "", label: t("form.noCategory") },
                    // A category the emoji has but the list lost (renamed meanwhile) stays selectable.
                    ...(category && !names.includes(category) ? [...names, category] : names).map(
                      (name) => ({ value: name, label: name }),
                    ),
                  ]}
                />
              )}
            </field.Control>
          )}
        </form.AppField>

        <form.AppField name="aliases">
          {(field) => (
            <field.Control>
              {(aliases: string[], change) => (
                <AliasInput aliases={aliases} onChange={change} max={maxAliases} />
              )}
            </field.Control>
          )}
        </form.AppField>

        <form.AppField name="license" validators={{ onChange: emojiLicenseRule }}>
          {(field) => (
            <field.TextArea
              namespace="emoji"
              label={t("fields.license")}
              maxLength={EMOJI_LICENSE_MAX}
              placeholder={t("form.licensePlaceholder")}
              hint={t("form.licenseHint")}
            />
          )}
        </form.AppField>

        <div className="rounded-2xl bg-surface-2">
          <form.AppField name="sensitive">
            {(field) => (
              <field.Control>
                {(sensitive: boolean, change) => (
                  <SwitchRow
                    label={t("fields.sensitive")}
                    hint={t("form.sensitiveHint")}
                    checked={sensitive}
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
                  <AdultsOnlySwitch checked={adultsOnly} onChange={change} />
                )}
              </field.Control>
            )}
          </form.AppField>
          {staff && (
            <form.AppField name="localOnly">
              {(field) => (
                <field.Control>
                  {(localOnly: boolean, change) => (
                    <SwitchRow
                      label={t("fields.localOnly")}
                      hint={t("form.localOnlyHint")}
                      checked={localOnly}
                      onChange={change}
                    />
                  )}
                </field.Control>
              )}
            </form.AppField>
          )}
        </div>
      </div>
    );
  },
});

/** The picture, uploaded at once; the form waits for it. */
function PictureInput({ name, maxBytes }: { name: string; maxBytes: number }) {
  const { t } = useTranslation("emoji");
  const id = useId();
  const field = useFieldContext<EmojiPicture>();
  const value = useStore(field.store, (state) => state.value);
  const missing = useFieldError(false, "emoji");
  const [refused, setRefused] = useState("");
  const fileInput = useAddMedia({
    rules: PICTURE,
    onAdd: ([file]) => void choose(file),
    testId: "emoji-file",
    label: t("fields.picture"),
  });
  const upload = usePictureUpload({
    purpose: media.AssetPurpose.CUSTOM_EMOJI,
    namespace: "emoji",
    onRefused(message) {
      setRefused(message);
      toast.error(message);
    },
  });
  const choose = async (file: File | undefined) => {
    if (!file) return;
    // The file chooser's filter is a suggestion ("all files", drag and drop): check before spending an upload.
    if (!EMOJI_IMAGE_TYPES.includes(file.type)) return setRefused(t("errors.ASSET_NOT_IMAGE"));
    if (file.size > maxBytes)
      return setRefused(t("form.pictureTooLarge", { size: Math.round(maxBytes / 1024) }));
    setRefused("");
    const sent = await upload.send(file);
    if (sent) field.handleChange({ url: sent.url, assetId: sent.asset.id });
  };
  const picture = upload.sending ?? value.url;
  const error = refused || missing;

  return (
    <div>
      <p className="px-1 text-sm font-bold text-ink-soft">{t("fields.picture")}</p>
      <div className="mt-1.5 flex items-stretch gap-3">
        <button
          type="button"
          disabled={upload.busy}
          onClick={fileInput.open}
          aria-label={t(picture ? "form.changePicture" : "form.choosePicture")}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            "pressable relative grid size-28 shrink-0 place-items-center overflow-hidden rounded-card border-2 border-dashed border-ink-faint bg-surface-2",
            picture && "border-solid border-ink bg-surface",
          )}
        >
          {picture ? (
            <img src={picture} alt="" className="size-20 object-contain" draggable={false} />
          ) : (
            <span className="flex flex-col items-center gap-1 text-ink-soft">
              <ImagePlus className="size-7" />
              <span className="text-xs font-bold">{t("form.choosePicture")}</span>
            </span>
          )}
          {upload.veil}
        </button>
        <div className="min-w-0 flex-1 self-center text-sm text-ink-soft">
          {t("form.pictureHint", { size: Math.round(maxBytes / 1024) })}
        </div>
      </div>
      <div className="mt-1.5">
        <FieldMessage id={id} error={error} />
      </div>
      {fileInput.node}
      {picture && (
        <ThemePreview className="mt-3">
          <p data-testid="emoji-preview-line">
            {t("form.previewBefore")}
            <img
              src={picture}
              alt={name ? `:${name}:` : ""}
              className="inline-block h-[1.35em] w-auto align-[-0.3em]"
              draggable={false}
            />
            {t("form.previewAfter")}
          </p>
          <p className="mt-1.5 inline-flex h-7 items-center gap-1 rounded-full border-2 border-line px-2 text-xs font-bold">
            <img src={picture} alt="" className="size-4 object-contain" draggable={false} />3
          </p>
        </ThemePreview>
      )}
    </div>
  );
}

/** The search words as chips, with a field that makes a chip of what is typed. */
function AliasInput({
  aliases,
  onChange,
  max,
}: {
  aliases: string[];
  onChange(aliases: string[]): void;
  max: number;
}) {
  const { t } = useTranslation("emoji");
  const id = useId();
  const [text, setText] = useState("");
  const add = () => {
    const next = addAliases(aliases, text, max);
    if (next.length === aliases.length) return;
    onChange(next);
    setText("");
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (isInputMethodKey(event)) return;
    if (event.key === "Enter" || event.key === "," || event.key === " ") {
      if (event.key === "Enter" || text.trim()) event.preventDefault();
      add();
    } else if (event.key === "Backspace" && !text && aliases.length > 0) {
      onChange(aliases.slice(0, -1));
    }
  };
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="px-1 text-sm font-bold text-ink-soft">
        {t("fields.aliases")}
      </label>
      <div className="flex min-h-12 flex-wrap items-center gap-1.5 rounded-control border-2 border-line bg-surface px-3 py-2 focus-within:border-brand">
        {aliases.map((alias) => (
          <Chip key={alias} className="h-7 gap-0.5 pr-1">
            {alias}
            <button
              type="button"
              aria-label={t("form.removeAlias", { alias })}
              onClick={() => onChange(aliases.filter((item) => item !== alias))}
              className="grid size-5 place-items-center rounded-full hover:bg-surface-3"
            >
              <X className="size-3" />
            </button>
          </Chip>
        ))}
        <input
          id={id}
          value={text}
          maxLength={64}
          disabled={aliases.length >= max}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={add}
          placeholder={aliases.length === 0 ? t("form.aliasPlaceholder") : ""}
          className="h-7 min-w-24 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-faint"
        />
      </div>
      <p className="px-1 text-xs text-ink-faint">
        {t("form.aliasHint", { count: aliases.length, max })}
      </p>
    </div>
  );
}
