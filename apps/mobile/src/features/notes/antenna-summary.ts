import { type notes, toMillis } from "@tokuly/api";
import { antennaSourceKey, antennaWords } from "@tokuly/core/notes";
import { useTranslation } from "react-i18next";
import { noteAge } from "./note-card";

/** What an antenna listens for, whose notes it reads and when it last found one, in two lines. */
export function useAntennaSummary() {
  const { t } = useTranslation("notelists");
  return (antenna: notes.Antenna) => {
    const caught = antenna.lastMatchedAt
      ? t("antennas.lastMatched", { time: noteAge(toMillis(antenna.lastMatchedAt)) })
      : t("antennas.never");
    return {
      words: antennaWords(antenna) || t("antennas.noKeywords"),
      details: [t(`antennas.source.${antennaSourceKey(antenna.source)}`), caught].join(" · "),
    };
  };
}
