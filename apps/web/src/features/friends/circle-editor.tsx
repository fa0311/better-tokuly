import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { social } from "@tokuly/api";
import { graphemes } from "@tokuly/core/format";
import { CIRCLE_NAME_MAX, circleNameRule } from "@tokuly/core/friends/rules";
import { Check, SmilePlus, X } from "lucide-react";
import { toast } from "sonner";
import { FieldRow } from "#/components/ui/field";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { EmojiPicker } from "#/features/emoji";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { CIRCLE_COLORS, circleClient, circleKeys, isCloseFriends } from "./follow-data";

/** Which field a refusal of the server belongs under. */
const FIELD_OF_REASON = { NAME_REQUIRED: "name", NAME_TOO_LONG: "name" } as const;

/**
 * Making a circle, or changing one: a name, one emoji and a colour.
 * Close friends keeps its name and star and only takes a colour.
 */
export function CircleEditor({
  open,
  onOpenChange,
  circle,
  onSaved,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  /** The circle to change; a new one when absent. */
  circle?: social.Circle;
  onSaved?(circle: social.Circle): void;
}) {
  const { t } = useTranslation("circles");
  const queryClient = useQueryClient();
  const fixed = circle ? isCloseFriends(circle) : false;
  const form = useAppForm({
    defaultValues: {
      name: circle?.name ?? "",
      emoji: circle?.emoji ?? "",
      color: (circle?.color || social.CircleColor.BRAND) as social.CircleColor,
    },
    onSubmit: async ({ value: { name: typed, emoji, color }, formApi }) => {
      const name = typed.trim();
      try {
        const { circle: saved } = circle
          ? await circleClient().updateCircle(
              fixed ? { circleId: circle.id, color } : { circleId: circle.id, name, emoji, color },
            )
          : await circleClient().createCircle({ name, emoji, color });
        toast.success(circle ? t("toast.saved") : t("toast.created"));
        onOpenChange(false);
        if (saved) onSaved?.(saved);
        void queryClient.invalidateQueries({ queryKey: circleKeys.all });
      } catch (error) {
        showRefusal(formApi, error, FIELD_OF_REASON, "circles");
      }
    },
  });
  const { name, emoji, color } = useStore(form.store, (state) => state.values);

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={circle ? t("editor.editTitle") : t("editor.createTitle")}
        description={t("editor.lead")}
        submitLabel={circle ? t("editor.save") : t("editor.create")}
        formClassName="flex flex-col gap-5"
      >
        {!fixed && (
          <FieldRow className="flex items-end gap-3">
            <div className="flex flex-col items-center gap-1">
              <EmojiPicker
                unicodeOnly
                side="bottom"
                onPick={(picked) => form.setFieldValue("emoji", picked)}
                trigger={
                  <button
                    type="button"
                    aria-label={t("editor.emoji")}
                    className={cn(
                      "pressable sticker grid size-12 place-items-center rounded-2xl text-2xl",
                      CIRCLE_COLORS.find((entry) => entry.color === color)?.bg,
                    )}
                  >
                    {emoji || <SmilePlus className="size-6 text-[#17122b]" />}
                  </button>
                }
              />
              {emoji && (
                <button
                  type="button"
                  className="text-xs font-bold text-ink-faint hover:text-ink"
                  onClick={() => form.setFieldValue("emoji", "")}
                  aria-label={t("editor.clearEmoji")}
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
            <form.AppField name="name" validators={{ onChange: circleNameRule }}>
              {(field) => (
                <field.TextField
                  className="min-w-0 flex-1"
                  namespace="circles"
                  label={t("editor.name")}
                  maxLength={CIRCLE_NAME_MAX}
                  placeholder={t("editor.namePlaceholder")}
                  hint={`${graphemes(name).length}/${CIRCLE_NAME_MAX}`}
                  autoFocus
                />
              )}
            </form.AppField>
          </FieldRow>
        )}
        <fieldset>
          <legend className="mb-2 text-sm font-bold">{t("editor.color")}</legend>
          <div className="flex flex-wrap gap-2">
            {CIRCLE_COLORS.map((entry) => (
              <button
                key={entry.key}
                type="button"
                aria-label={t(`colors.${entry.key}`)}
                aria-pressed={color === entry.color}
                onClick={() => form.setFieldValue("color", entry.color)}
                className={cn(
                  "pressable sticker-sm grid size-10 place-items-center rounded-full text-[#17122b]",
                  entry.bg,
                  color === entry.color && "ring-4 ring-ink/30",
                )}
              >
                {color === entry.color && <Check className="size-5" />}
              </button>
            ))}
          </div>
        </fieldset>
      </FormDialog>
    </form.AppForm>
  );
}
