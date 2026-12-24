import { startAuthentication } from "@simplewebauthn/browser";
import { useStore } from "@tanstack/react-form";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { appealTokenOf } from "@tokuly/core/decisions";
import { withChallenge } from "@tokuly/core/session/challenge";
import { totpOrRecoveryCodeRule } from "@tokuly/core/session/rules";
import { KeyRound } from "lucide-react";
import { useState } from "react";
import { AuthLayout } from "#/components/auth-layout";
import { onDemand } from "#/components/on-demand";
import { Button } from "#/components/ui/button";
import { FormError, refuseFields, useAppForm } from "#/components/ui/form";
import { Held } from "#/components/ui/held";
import { SharedThing } from "#/features/guest/shared-thing";
import { enterAccount, useAuthCapabilities, usePasskeysAvailable } from "#/features/settings";
// Straight from its file: through the feature's index it would ride in the chunk the signed-in
// layout loads for its gates, and bring the people rows (and the emoji picker) to every page.
import { DeviceAccountsOnLogin } from "#/features/settings/accounts/device-accounts-on-login";
import { api, authClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { parseRedirect } from "#/lib/redirect";
import { answerSignIn } from "#/lib/sign-in-answers";
import { useHydrating } from "#/lib/use-hydrating";
import { useTranslation } from "#/lib/use-translation";

export const Route = createFileRoute("/login")({
  // `add`: sign in to another account beside the one in use (account switching).
  validateSearch: (search): { redirect?: string; add?: boolean } => ({
    redirect: parseRedirect(search.redirect),
    add: search.add === true || search.add === "true" || undefined,
  }),
  loaderDeps: ({ search }) => ({ redirect: search.redirect }),
  loader: ({ context, deps }) => answerSignIn(context.queryClient, deps.redirect),
  component: Login,
});

/** Few ever see it, so it is not in what the form waits for. */
const SuspendedAccount = onDemand(
  () => import("#/features/decisions/suspended-account").then((module) => module.SuspendedAccount),
  "notice",
  "spinner",
);

/** A refusal of the second step: a wrong code is the code field's; a wrong password is the form's. */
const FIELD_OF_REASON = { INVALID_TOTP: "totpCode" } as const;

function Login() {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const { redirect, add } = Route.useSearch();
  const { t: ta } = useTranslation("accounts");
  const addAccount = add === true;
  /** The second step: the account asks for a code. */
  const [needsTotp, setNeedsTotp] = useState(false);
  const [error, setError] = useState<string>();
  /** The account is suspended: what the refusal lets it do, kept in memory only. */
  const [appealToken, setAppealToken] = useState<string>();
  const [passkeyBusy, setPasskeyBusy] = useState(false);
  const passkeys = usePasskeysAvailable();
  const capabilities = useAuthCapabilities();
  // The server's HTML: a press of the passkey button does nothing before the code is there.
  const hydrating = useHydrating();

  const finish = async () => {
    // A new account beside others starts the app over as that account.
    if (addAccount) return enterAccount(redirect);
    await navigate({ to: redirect ?? "/map", replace: true });
  };

  // Which of two fields was wrong is not said (`INVALID_CREDENTIALS`): it shows under the form.
  const form = useAppForm({
    defaultValues: { identifier: "", password: "", totpCode: "" },
    onSubmit: async ({ value, formApi }) => {
      setError(undefined);
      try {
        // After repeated failures the server wants a challenge answered first.
        const response = await withChallenge(
          (challengeResponse) => authClient().signIn({ ...value, addAccount, challengeResponse }),
          () => authClient().getChallenge({}),
        );
        if (response.mfaRequired) return setNeedsTotp(true);
        await api().session.adopt(response);
        await finish();
      } catch (refusal) {
        const token = appealTokenOf(refusal);
        if (token) return setAppealToken(token);
        setError(refuseFields(formApi, refusal, FIELD_OF_REASON));
      }
    },
  });
  const submitting = useStore(form.store, (state) => state.isSubmitting);
  /** The server's own check is that both are given; the words say which one is missing. */
  const required = (text: string) => (value: string) => (value.trim() ? undefined : text);

  async function signInWithPasskey() {
    setPasskeyBusy(true);
    setError(undefined);
    try {
      const begin = await authClient().beginPasskeySignIn({});
      const credential = await startAuthentication({ optionsJSON: JSON.parse(begin.optionsJson) });
      const response = await authClient().finishPasskeySignIn({
        challengeId: begin.challengeId,
        credentialJson: JSON.stringify(credential),
        addAccount,
      });
      await api().session.adopt(response);
      await finish();
    } catch (e) {
      // Dismissing the browser's passkey sheet is not an error worth showing.
      if (e instanceof Error && e.name === "NotAllowedError") return;
      const token = appealTokenOf(e);
      if (token) return setAppealToken(token);
      setError(errorMessage(e));
    } finally {
      setPasskeyBusy(false);
    }
  }

  if (appealToken) {
    return (
      <SuspendedAccount
        appealToken={appealToken}
        onBack={() => {
          setAppealToken(undefined);
          setNeedsTotp(false);
          form.reset();
        }}
      />
    );
  }

  return (
    <AuthLayout
      title={needsTotp ? t("signIn.totpTitle") : addAccount ? ta("addTitle") : t("signIn.title")}
      lead={needsTotp ? t("signIn.totpHint") : addAccount ? ta("addLead") : undefined}
      footer={
        <>
          {t("signIn.noAccount")}{" "}
          {/* Whoever came from a public page comes back to it, whichever way they get an account. */}
          <Link
            to="/signup"
            search={{ redirect, add: add || undefined }}
            className="font-black text-brand underline-offset-4 hover:underline"
          >
            {t("signIn.toSignUp")}
          </Link>
        </>
      }
      // Which accounts the browser holds only its own request tells (the cookie goes to the auth
      // service alone), so they come in after the page is shown.
      after={!addAccount && !needsTotp && <DeviceAccountsOnLogin to={redirect} />}
    >
      {!addAccount && !needsTotp && <SharedThing path={redirect} />}
      <form.AppForm>
        <form.Form className="flex flex-col gap-4">
          {needsTotp ? (
            <form.AppField name="totpCode" validators={{ onChange: totpOrRecoveryCodeRule }}>
              {(field) => (
                <field.TextField
                  label={t("signIn.totpCode")}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  autoFocus
                />
              )}
            </form.AppField>
          ) : (
            <>
              <form.AppField
                name="identifier"
                validators={{
                  onChange: ({ value }) => required(t("signIn.identifierRequired"))(value),
                }}
              >
                {(field) => (
                  <field.TextField
                    label={t("signIn.identifier")}
                    autoComplete="username webauthn"
                    autoCapitalize="none"
                    spellCheck={false}
                  />
                )}
              </form.AppField>
              <form.AppField
                name="password"
                validators={{
                  // Not trimmed: a password may begin or end with a space.
                  onChange: ({ value }) => (value ? undefined : t("signIn.passwordRequired")),
                }}
              >
                {(field) => (
                  <field.TextField
                    label={t("signIn.password")}
                    type="password"
                    autoComplete="current-password"
                  />
                )}
              </form.AppField>
            </>
          )}
          <FormError error={error} />
          <form.SubmitButton size="lg" block disabled={passkeyBusy}>
            {t("signIn.submit")}
          </form.SubmitButton>
          {!needsTotp && (
            <>
              {capabilities.isLoading && <Held />}
              {passkeys && (
                <Button
                  variant="secondary"
                  block
                  icon={<KeyRound className="size-4" />}
                  loading={passkeyBusy}
                  disabled={submitting || hydrating}
                  onClick={signInWithPasskey}
                >
                  {t("signIn.passkey")}
                </Button>
              )}
              <Link
                to="/reset-password"
                className="text-center text-sm font-bold text-ink-soft underline-offset-4 hover:underline"
              >
                {t("signIn.forgot")}
              </Link>
            </>
          )}
        </form.Form>
      </form.AppForm>
    </AuthLayout>
  );
}
