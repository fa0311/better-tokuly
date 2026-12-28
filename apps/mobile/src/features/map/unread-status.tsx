import { RotateCw } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { useTheme } from "#/lib/theme";
import { useMapReads } from "./data";
import { StatusPill } from "./status-pill";

/** On the map, which has no room for `NotRead`: a part of it was not read, and a tap reads it again. */
export function UnreadStatus() {
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const missing = useMapReads().filter((read) => read.isLoadingError);
  if (missing.length === 0) return null;
  return (
    <StatusPill
      testID="map-unread"
      leads={false}
      icon={<RotateCw size={16} color={colors.ink} />}
      label={t("unread")}
      onPress={() => {
        for (const read of missing) void read.refetch();
      }}
    />
  );
}
