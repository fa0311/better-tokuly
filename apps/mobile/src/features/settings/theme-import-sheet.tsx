import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import type { ThemeColors } from "@tokuly/core/theme";
import { parseThemeFile } from "@tokuly/core/theme/file";
import { FileUp } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { submitForm, useAppForm } from "#/components/form";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { pickFile } from "#/features/media/files";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";

/** Takes a theme file in, pasted or chosen, as on the web; its colours replace the editor's. */
export function ThemeImportSheet({
  onImport,
  onClose,
}: {
  onImport(colors: ThemeColors): void;
  onClose(): void;
}) {
  const { t } = useTranslation("themeEditor");
  const { colors } = useTheme();
  const form = useAppForm({
    defaultValues: { json: "" },
    onSubmit: ({ value }) => {
      const read = parseThemeFile(value.json);
      if ("error" in read) return;
      onImport(read.colors);
      onClose();
      say(
        SETTINGS_ANSWERS,
        "themeEditor:import.done",
        { count: read.skipped },
        { detail: Boolean(read.skipped) },
      );
    },
  });

  const choose = async () => {
    try {
      // Any file: a phone often does not know a `.json` it was sent for one, and would not offer it.
      const file = await pickFile();
      if (!file) return;
      form.setFieldValue("json", await (await fetch(file.uri)).text());
      await submitForm(form);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <Sheet visible onClose={onClose} testID="theme-import-sheet">
      <form.AppForm>
        <FormScrollView contentContainerClassName="gap-4 px-2 pb-2">
          <View className="gap-1">
            <Text accessibilityRole="header" className="text-lg font-black text-ink">
              {t("import.title")}
            </Text>
            <Text className="text-sm text-ink-soft">{t("import.description")}</Text>
          </View>
          <form.AppField
            name="json"
            validators={{
              onSubmit: ({ value }) => {
                const read = parseThemeFile(value);
                return "error" in read ? t(`import.errors.${read.error}`) : undefined;
              },
            }}
          >
            {(field) => (
              <field.TextField
                testID="theme-import-json"
                label={t("import.label")}
                multiline
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="off"
                spellCheck={false}
                placeholder='{ "format": "tokuly-theme", … }'
              />
            )}
          </form.AppField>
          <Button
            testID="theme-import-file"
            variant="secondary"
            block
            icon={<FileUp size={18} color={colors.ink} />}
            onPress={() => void choose()}
          >
            {t("import.file")}
          </Button>
          <form.Subscribe selector={(state) => state.values.json.trim() !== ""}>
            {(pasted) => (
              <form.SubmitButton block disabled={!pasted} testID="theme-import-submit">
                {t("import.submit")}
              </form.SubmitButton>
            )}
          </form.Subscribe>
        </FormScrollView>
      </form.AppForm>
    </Sheet>
  );
}
