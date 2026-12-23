import { useQuery } from "@tanstack/react-query";
import { social } from "@tokuly/api";
import { circleKeys, isCloseFriends } from "@tokuly/core/friends";
import { Lock } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { SelectField } from "#/components/form-rows";
import { Spinner } from "#/components/page";
import { useAccountLocked } from "#/features/friends/data";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";

/** Under an audience choice, while the account is locked: what its audiences come down to. */
export function LockedNote({ text }: { text: string }) {
  const { colors } = useTheme();
  const locked = useAccountLocked();
  if (!locked) return null;
  return (
    <View testID="locked-note" className="flex-row items-start gap-2 px-4 py-3">
      <Lock size={14} color={colors["ink-faint"]} style={{ marginTop: 2 }} />
      <Text className="flex-1 text-xs leading-4 text-ink-faint">{text}</Text>
    </View>
  );
}

const circleClient = () => api().service(social.CircleService);

/** One of the caller's own circles, for the CIRCLE audience. */
export function CircleField({ value, onChange }: { value: string; onChange(id: string): void }) {
  const { t } = useTranslation("video");
  const circles = useQuery({
    queryKey: circleKeys.list,
    queryFn: async () => (await circleClient().listCircles({})).circles,
  });
  if (circles.isPending) return <Spinner />;
  const custom = (circles.data ?? []).filter((circle) => !isCloseFriends(circle));
  const known = custom.some((circle) => circle.id === value);
  if (circles.isLoadingError || custom.length === 0)
    return (
      <Text testID="editor-circle-none" className="px-4 py-3 text-sm text-ink-soft">
        {circles.isLoadingError ? errorMessage(circles.error) : t("visibility.circleNone")}
      </Text>
    );
  return (
    <>
      <SelectField
        testID="editor-circle"
        label={t("visibility.circlePick")}
        value={known ? value : ""}
        onChange={onChange}
        options={custom.map((circle) => ({
          value: circle.id,
          label: `${circle.emoji} ${circle.name}`,
        }))}
      />
      {value && !known && (
        <Text accessibilityRole="alert" className="px-4 pb-3 text-sm text-danger">
          {t("visibility.circleMissing")}
        </Text>
      )}
    </>
  );
}
