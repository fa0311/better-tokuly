import type { search } from "@tokuly/api";
import { drawn } from "@tokuly/core/icons";
import { isKind, kindSlug } from "@tokuly/core/search";
import { KIND_FILLS, KIND_ICON_SHAPES } from "@tokuly/core/search/looks";
import { FILL_CLASS, ON_FILL } from "@tokuly/core/tokens/tints";
import { createLucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { View } from "react-native";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";

const ICONS = drawn(createLucideIcon, KIND_ICON_SHAPES);

/** What stands before a line of the search, as wide as a face there (`UserFace` sm and md): the words begin at one place. */
export function Tile({
  size = "line",
  className = "bg-surface-2",
  children,
}: {
  size?: "line" | "row";
  className?: string;
  children: ReactNode;
}) {
  return (
    <View
      className={`shrink-0 items-center justify-center rounded-xl ${size === "line" ? "size-[32px]" : "size-[44px]"} ${className}`}
    >
      {children}
    </View>
  );
}

/** A kind's icon in a small tile, for a result without a picture, as the web's `KindTile`. */
export function KindTile({ kind, size }: { kind: search.SearchKind; size: "line" | "row" }) {
  const { colors } = useTheme();
  const slug = isKind(kind) ? kindSlug(kind) : "notes";
  const fill = KIND_FILLS[slug];
  const on = ON_FILL[fill];
  const Icon = ICONS[slug];
  return (
    <Tile size={size} className={FILL_CLASS[fill]}>
      <Icon
        size={size === "line" ? 18 : 20}
        color={on === "white" ? on : on === "ink-on-bright" ? INK_ON_BRIGHT : colors[on]}
      />
    </Tile>
  );
}
