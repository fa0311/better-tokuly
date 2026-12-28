import { useStore } from "@tanstack/react-form";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import type { ThemeColors } from "@tokuly/core/theme";
import { parseThemeFile } from "@tokuly/core/theme/file";
import { FileUp } from "lucide-react";
import { Button } from "#/components/ui/button";
import { useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { useFilePicker } from "#/features/media";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";

/** Takes a theme file in, pasted or chosen; its colours replace the editor's. */
export function ImportThemeDialog({
  open,
  onOpenChange,
  onImport,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  onImport(colors: ThemeColors): void;
}) {
  const { t } = useTranslation("themeEditor");
  const form = useAppForm({
    defaultValues: { json: "" },
    onSubmit: ({ value }) => {
      const result = parseThemeFile(value.json);
      if ("error" in result) return;
      onImport(result.colors);
      onOpenChange(false);
      say(
        SETTINGS_ANSWERS,
        "themeEditor:import.done",
        { count: result.skipped },
        { detail: Boolean(result.skipped) },
      );
    },
  });
  const pasted = useStore(form.store, (state) => state.values.json.trim() !== "");
  const fileInput = useFilePicker({
    accept: "application/json,.json",
    onPick: async ([file]) => {
      if (!file) return;
      form.setFieldValue("json", await file.text());
      await form.handleSubmit();
    },
  });

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("import.title")}
        description={t("import.description")}
        submitLabel={t("import.submit")}
        submitProps={{ disabled: !pasted }}
      >
        <form.AppField
          name="json"
          validators={{
            onSubmit: ({ value }) => {
              const result = parseThemeFile(value);
              return "error" in result ? t(`import.errors.${result.error}`) : undefined;
            },
          }}
        >
          {(field) => (
            <field.TextArea
              label={t("import.label")}
              spellCheck={false}
              className="font-mono"
              placeholder='{ "format": "tokuly-theme", … }'
            />
          )}
        </form.AppField>
        <Button
          variant="secondary"
          className="self-start"
          icon={<FileUp className="size-4" />}
          onClick={fileInput.open}
        >
          {t("import.file")}
        </Button>
        {fileInput.node}
      </FormDialog>
    </form.AppForm>
  );
}
