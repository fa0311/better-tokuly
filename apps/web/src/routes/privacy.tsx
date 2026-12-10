import { createFileRoute } from "@tanstack/react-router";
import { LegalScreen } from "#/features/legal/legal-screen";

/** `/privacy`: the operator's document (`#/lib/legal`), readable without an account. */
export const Route = createFileRoute("/privacy")({
  ssr: false,
  component: () => <LegalScreen name="privacy" />,
});
