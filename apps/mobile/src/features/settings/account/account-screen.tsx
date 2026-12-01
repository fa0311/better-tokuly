import { Page } from "#/components/page";
import { useMe } from "#/features/session/store";
import { EmailSection } from "./email-section";
import { PasswordSection } from "./password-section";
import { RegionSection } from "./region-section";

/** What signs the account in and where it is: the email, the password, the language and the time zone. */
export function AccountScreen() {
  const me = useMe();
  if (!me?.user) return null;
  return (
    <Page testID="account-screen">
      <EmailSection me={me} />
      <PasswordSection me={me} />
      <RegionSection me={me} />
    </Page>
  );
}
