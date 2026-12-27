import { createFileRoute } from "@tanstack/react-router";
import { MailLinkPage } from "#/components/mail-link-page";
import { parseTokenSearch } from "#/lib/link-secrets";

export const Route = createFileRoute("/verify-email")({
  validateSearch: parseTokenSearch,
  component: VerifyEmail,
});

/** Where an address verification (or address change) link leads. */
function VerifyEmail() {
  const { token } = Route.useSearch();
  return <MailLinkPage token={token} kind="verify" />;
}
