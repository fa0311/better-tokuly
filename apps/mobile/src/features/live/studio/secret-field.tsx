import { maskSecret, maskUrl } from "@tokuly/core/live";
import { Copy, Eye, EyeOff, Share2 } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Share, Text, View } from "react-native";
import { IconButton } from "#/components/icon-button";
import { Field } from "#/components/text-field";
import { toast } from "#/components/toast";
import { canCopy, copyText } from "#/lib/clipboard";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { useHiddenFromCapture } from "#/platform/capture";

/** A value to paste elsewhere, under its label, with what can be done with it at its end. */
function ValueField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <Field label={label} hint={hint}>
      <View className="min-h-12 flex-row items-center rounded-control border-2 border-line bg-surface-2 py-1 pr-1 pl-3">
        {children}
      </View>
    </Field>
  );
}

function CopyButton({
  label,
  value,
  secret = false,
  testID,
}: {
  label: string;
  value: string;
  secret?: boolean;
  testID: string;
}) {
  const { t } = useTranslation("live");
  const ink = useTheme().colors["ink-soft"];
  if (!canCopy()) return null;
  const copy = async () => {
    try {
      await copyText(value, { secret });
      toast.success(t("secret.copied", { label }));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  return (
    <IconButton
      testID={testID}
      icon={<Copy size={18} color={ink} />}
      label={t("secret.copy", { label })}
      onPress={() => void copy()}
    />
  );
}

/** A plain value with a copy button (an address that is no secret). */
export function CopyField({
  label,
  value,
  testID,
}: {
  label: string;
  value: string;
  testID: string;
}) {
  return (
    <ValueField label={label}>
      <Text testID={testID} selectable className="min-w-0 flex-1 text-sm text-ink">
        {value}
      </Text>
      <CopyButton label={label} value={value} testID={`${testID}-copy`} />
    </ValueField>
  );
}

/**
 * A secret the owner may look at: masked until they ask, copied (or sent on, with `share`) without
 * being shown, and never written anywhere but this field. A URL keeps its host readable while masked.
 * The screen that has one is kept out of screenshots and recordings (`useHiddenFromCapture`).
 */
export function SecretField({
  label,
  value,
  kind = "secret",
  hint,
  share = false,
  testID,
}: {
  label: string;
  value: string;
  kind?: "secret" | "url";
  hint?: string;
  /** Offers the device's share sheet too: for what is meant to be opened on another device. */
  share?: boolean;
  testID: string;
}) {
  const { t } = useTranslation(["live", "common"]);
  const ink = useTheme().colors["ink-soft"];
  const [shown, setShown] = useState(false);
  useHiddenFromCapture();
  return (
    <ValueField label={label} hint={hint}>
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
      <CopyButton label={label} value={value} secret testID={`${testID}-copy`} />
      {share && (
        <IconButton
          testID={`${testID}-share`}
          icon={<Share2 size={18} color={ink} />}
          label={t("common:actions.share")}
          onPress={() => void Share.share({ message: value })}
        />
      )}
    </ValueField>
  );
}
