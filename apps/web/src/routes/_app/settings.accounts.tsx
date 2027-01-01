import { createFileRoute } from "@tanstack/react-router";
import { AccountsSection } from "#/features/settings/accounts/accounts-section";

/** `/settings/accounts`; `?sharing=true`: on the way to sharing something, which goes on as the account switched to. */
export const Route = createFileRoute("/_app/settings/accounts")({
  validateSearch: (search): { sharing?: true } => (search.sharing ? { sharing: true } : {}),
  component: AccountsPage,
});

function AccountsPage() {
  return <AccountsSection sharing={Route.useSearch().sharing} />;
}
