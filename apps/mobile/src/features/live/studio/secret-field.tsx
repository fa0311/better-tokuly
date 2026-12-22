import { maskSecret, maskUrl } from "@tokuly/core/live";
import { Copy, Eye, EyeOff, Share2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Share, Text, View } from "react-native";
import { IconButton } from "#/components/icon-button";
import { Field } from "#/components/text-field";
import { toast } from "#/components/toast";
import { canCopy, copyText } from "#/lib/clipboard";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";

/**
 * A secret the owner may look at: masked until they ask, copied or sent on without being shown,
 * and never written anywhere but this field. A URL keeps its host readable while masked.
 */
export function SecretField({
  label,
  value,
  kind = "secret",
  hint,
  testID,
}: {
  label: string;
  value: string;
  kind?: "secret" | "url";
  hint?: string;
  testID: string;
}) {
  const { t } = useTranslation(["live", "common"]);
  const ink = useTheme().colors["ink-soft"];
  const [shown, setShown] = useState(false);
  const copy = async () => {
    try {
      await copyText(value);
      toast.success(t("secret.copied", { label }));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  return (
    <Field label={label} hint={hint}>
      <View className="min-h-12 flex-row items-center rounded-control border-2 border-line bg-surface-2 py-1 pr-1 pl-3">
        <Text
          testID={testID}
          numberOfLines={shown ? undefined : 1}
          selectable={shown}
          className="min-w-0 flex-1 text-sm text-ink"
        >
          {shown ? value : kind === "url" ? maskUrl(value) : maskSecret(value)}
        </Text>
        <IconButton
          testID={`${testID}-show`}
          icon={shown ? <EyeOff size={18} color={ink} /> : <Eye size={18} color={ink} />}
          label={t(shown ? "secret.hide" : "secret.show", { label })}
          onPress={() => setShown(!shown)}
        />
        {canCopy() && (
          <IconButton
            testID={`${testID}-copy`}
            icon={<Copy size={18} color={ink} />}
            label={t("secret.copy", { label })}
            onPress={() => void copy()}
          />
        )}
        <IconButton
          testID={`${testID}-share`}
          icon={<Share2 size={18} color={ink} />}
          label={t("common:actions.share")}
          onPress={() => void Share.share({ message: value })}
        />
      </View>
    </Field>
  );
}
