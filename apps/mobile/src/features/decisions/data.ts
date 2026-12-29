import { admin, type Timestamp } from "@tokuly/api";
import { decisionMoment } from "@tokuly/core/decisions";
import { useTranslation } from "react-i18next";
import { api } from "#/lib/api";

/** Strings of this area (`@tokuly/i18n`): polite, unlike the rest of the app. */
export const NS = "decisions";

export const decisionClient = () => api().service(admin.DecisionService);

/** A date of a decision with its time, in the reader's language. */
export function useMoment() {
  const { i18n } = useTranslation(NS);
  return (at: Timestamp | undefined) => decisionMoment(i18n.language, at);
}
