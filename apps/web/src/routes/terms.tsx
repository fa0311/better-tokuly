import { createFileRoute } from "@tanstack/react-router";
import { LegalScreen } from "#/features/legal/legal-screen";

/** `/terms`: the operator's document (`#/lib/legal`), readable without an account. */
export const Route = createFileRoute("/terms")({
  ssr: false,
  component: () => <LegalScreen name="terms" />,
});
