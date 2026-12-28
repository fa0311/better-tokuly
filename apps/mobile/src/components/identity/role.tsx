import { type PersonRole, ROLE_TONE } from "@tokuly/core/identity";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

const TONES = { sun: "bg-sun", sky: "bg-sky", mint: "bg-mint", plain: "bg-surface-2" };

/** What a person is in a room, beside their name; nothing for a plain member. `UserRow` draws it from `personRole`. */
export function RoleChip({ personRole: role }: { personRole: PersonRole | undefined }) {
  const { t } = useTranslation("common");
  if (!role || role === "member") return null;
  const tone = ROLE_TONE[role];
  return (
    <View className={`shrink-0 self-center rounded-full px-2 py-0.5 ${TONES[tone]}`}>
      <Text
        className={`text-[11px] font-black ${tone === "plain" ? "text-ink-soft" : "text-[#17122b]"}`}
      >
        {t(`people.role.${role}`)}
      </Text>
    </View>
  );
}
