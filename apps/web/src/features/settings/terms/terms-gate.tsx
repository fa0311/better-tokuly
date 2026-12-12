import type { ReactNode } from "react";
import { onDemand } from "#/components/on-demand";
import { useMe } from "#/stores/session";

// The screen (the sign-in pages' layout) loads only for an account that is asked: every other
// signed-in page carries just the check.
const TermsScreen = onDemand(
  () => import("./terms-screen").then((module) => module.TermsScreen),
  "notice",
  "nothing",
);

/**
 * When the operator has raised the terms' version since the account agreed
 * (`Me.terms_agreement_required`), asks once to agree again before the app:
 * the pages open beside it, and one button agrees.
 */
export function TermsGate({ children }: { children: ReactNode }) {
  const me = useMe();
  if (!me?.termsAgreementRequired) return children;
  return <TermsScreen />;
}
