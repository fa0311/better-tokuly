import type { search } from "@tokuly/api";
import { compactNumber } from "@tokuly/core/format";
import { type Kind, kindSlug } from "@tokuly/core/search";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Pill } from "./pill";

/** Ways to the kinds that match where what is on the screen has none of them. */
export function KindPills({
  kinds,
  counts,
  onKind,
}: {
  kinds: readonly Kind[];
  counts: ReadonlyMap<search.SearchKind, number>;
  onKind(kind: Kind): void;
}) {
  const { t, i18n } = useTranslation("search");
  return (
    <View className="flex-row flex-wrap gap-2">
      {kinds.map((kind) => (
        <Pill
          key={kind}
          testID={`search-to-${kindSlug(kind)}`}
          label={t(`kinds.${kindSlug(kind)}`)}
          detail={compactNumber(i18n.language, counts.get(kind) ?? 0)}
          onPress={() => onKind(kind)}
        />
      ))}
    </View>
  );
}
