import { createFileRoute } from "@tanstack/react-router";
import { MailLinkPage } from "#/components/mail-link-page";
import { parseTokenSearch } from "#/lib/link-secrets";

export const Route = createFileRoute("/undo-email-change")({
  validateSearch: parseTokenSearch,
  component: UndoEmailChange,
});

/** Where the "move it back" link mailed to a previous address leads. */
function UndoEmailChange() {
  const { token } = Route.useSearch();
  return <MailLinkPage token={token} kind="undo" />;
}
