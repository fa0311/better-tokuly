import type { notes } from "@tokuly/api";
import { antennaSummary } from "@tokuly/core/notes";
import { useTranslation } from "react-i18next";

/** What an antenna listens for, whose notes it reads and when it last found one, in two lines. */
export function useAntennaSummary() {
  const { t, i18n } = useTranslation("notelists");
  return (antenna: notes.Antenna) => antennaSummary(t, i18n, antenna);
}
