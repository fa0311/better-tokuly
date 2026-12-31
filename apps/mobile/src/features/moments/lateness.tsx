import type { moments } from "@tokuly/api";
import { latenessText } from "@tokuly/core/moments";
import { useTranslation } from "react-i18next";
import { Chip } from "#/components/card";

/** Whether a moment was taken in time, or how late, as the web's: bright in time, quiet when late. */
export function Lateness({ moment }: { moment: moments.Moment }) {
  const { i18n } = useTranslation("moments");
  return (
    <Chip testID="moment-lateness" tone={Number(moment.lateSeconds) > 0 ? "gray" : "lime"}>
      {latenessText(i18n, moment.lateSeconds)}
    </Chip>
  );
}
