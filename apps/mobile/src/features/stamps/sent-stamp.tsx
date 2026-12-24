import type { common } from "@tokuly/api";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable } from "react-native";
import { StampImage } from "./stamp-image";
import { StampSheet } from "./stamp-sheet";

/**
 * A stamp somebody sent: in a chat, on a note, in a thread. A tap opens it large (`StampSheet`),
 * where it and its pack can be had too. One that is gone is its empty frame, with nothing to open.
 */
export function SentStamp({
  stamp,
  size,
  onLongPress,
  testID = "sent-stamp",
}: {
  stamp: common.StampRef;
  size: number;
  /** What a long press on the row it stands in does: a press on the stamp does not reach the row. */
  onLongPress?(): void;
  testID?: string;
}) {
  const { t } = useTranslation("stamps");
  const [open, setOpen] = useState(false);
  if (!stamp.imageUrl && !stamp.animationUrl) return <StampImage stamp={stamp} size={size} />;
  return (
    <>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={t("stamp.open", { name: stamp.name })}
        onPress={() => setOpen(true)}
        onLongPress={onLongPress}
        delayLongPress={300}
        className="self-start"
      >
        <StampImage stamp={stamp} size={size} />
      </Pressable>
      {open && <StampSheet stamp={stamp} onClose={() => setOpen(false)} />}
    </>
  );
}
