import { createFileRoute } from "@tanstack/react-router";
import { LegalScreen } from "#/features/legal/legal-screen";

/** `/rules`: the operator's document (`#/lib/legal`), readable without an account. */
export const Route = createFileRoute("/rules")({
  ssr: false,
  component: () => <LegalScreen name="rules" />,
});
