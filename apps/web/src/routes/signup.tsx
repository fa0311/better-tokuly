import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { identity } from "@tokuly/api";
import { DISPLAY_NAME_MAX } from "@tokuly/core/profile/rules";
import { withChallenge } from "@tokuly/core/session/challenge";
import { SIGN_UP_FIELD_OF_REASON, signUpRules } from "@tokuly/core/session/sign-up";
import { format } from "date-fns";
import { useState } from "react";
import { Trans } from "react-i18next";
import { AuthLayout } from "#/components/auth-layout";
import { HandleField, useHandleValidators } from "#/components/handle-field";
import { NewPasswordHint } from "#/components/new-password-hint";
import { FormError, refuseFields, useAppForm } from "#/components/ui/form";
import { Held } from "#/components/ui/held";
import { SharedThing } from "#/features/guest/shared-thing";
import { LegalLink } from "#/features/legal";
import {
  enterAccount,
  startFirstRun,
  useAuthCapabilities,
  useRegistration,
} from "#/features/settings";
import { api, authClient } from "#/lib/api";
import { parseRedirect } from "#/lib/redirect";
import { answerSignIn } from "#/lib/sign-in-answers";
import { useTranslation } from "#/lib/use-translation";

export const Route = createFileRoute("/signup")({
  // `redirect`: where a visitor of a public page (`/q/<handle>`, `/join/party/<code>`,
  // `/share/<token>`) goes back to once the account exists; the map otherwise.
  validateSearch: (search): { invite?: string; redirect?: string; add?: boolean } => ({
    add: search.add === true || search.add === "true" || undefined,
    invite: typeof search.invite === "string" ? search.invite : undefined,
    redirect: parseRedirect(search.redirect),
  }),
  loaderDeps: ({ search }) => ({ redirect: search.redirect }),
  loader: ({ context, deps }) => answerSignIn(context.queryClient, deps.redirect),
  component: SignUp,
});

function SignUp() {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const { invite, redirect, add } = Route.useSearch();
  const [error, setError] = useState<string>();
  const handle = useHandleValidators();
  const rules = signUpRules(format(new Date(), "yyyy-MM-dd"));
  // By invitation only: the code is asked for (the one of an invite link is already in).
  const registration = useRegistration();
  // Unread is quiet: the form is whole without what this server also offers.
  const capabilities = useAuthCapabilities();
  const invited = registration === identity.Registration.INVITE_ONLY;

  const form = useAppForm({
    defaultValues: {
      displayName: "",
      handle: "",
      email: "",
      password: "",
      birthdate: "",
      inviteCode: invite ?? "",
      acceptTerms: false,
    },
    onSubmit: async ({ value }) => {
      setError(undefined);
      try {
        const response = await withChallenge(
          (challengeResponse) =>
            authClient().signUp({
              ...value,
              inviteCode: value.inviteCode.trim() || (invite ?? ""),
              addAccount: add === true,
              challengeResponse,
              client: {
                locale: navigator.language,
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
              },
            }),
          () => authClient().getChallenge({}),
        );
        // A new account sees the first run before the app, whichever account it was added beside.
        const userId = response.me?.user?.id;
        if (userId) startFirstRun(userId);
        if (add) return enterAccount(redirect);
        await api().session.adopt(response);
        await navigate({ to: redirect ?? "/map", replace: true });
      } catch (e) {
        setError(refuseFields(form, e, SIGN_UP_FIELD_OF_REASON));
      }
    },
  });

  return (
    <AuthLayout
      title={t("signUp.title")}
      footer={
        <>
          {t("signUp.haveAccount")}{" "}
          <Link
            to="/login"
            search={{ redirect, add: add || undefined }}
            className="font-black text-brand underline-offset-4 hover:underline"
          >
            {t("signUp.toSignIn")}
          </Link>
        </>
      }
    >
      <SharedThing path={redirect} />
      {/* The server says it with the page; on the way from another page it is asked here. */}
      {capabilities.isLoading && <Held />}
      {registration === identity.Registration.CLOSED && (
        <p
          role="status"
          className="mb-4 rounded-2xl bg-brand-soft px-4 py-3 text-sm font-bold leading-relaxed"
          data-testid="sign-up-closed"
        >
          {t("signUp.closed")}
        </p>
      )}
      <form.AppForm>
        <form.Form className="flex flex-col gap-4">
          {invited && (
            <form.AppField name="inviteCode" validators={{ onChange: rules.inviteCode }}>
              {(field) => (
                <field.TextField
                  label={t("signUp.inviteCode")}
                  hint={t("signUp.inviteCodeHint")}
                  autoCapitalize="none"
                  spellCheck={false}
                  autoComplete="off"
                />
              )}
            </form.AppField>
          )}
          <form.AppField name="displayName" validators={{ onChange: rules.displayName }}>
            {(field) => (
              <field.TextField
                label={t("signUp.displayName")}
                hint={t("signUp.displayNameHint")}
                autoComplete="nickname"
                maxLength={DISPLAY_NAME_MAX}
              />
            )}
          </form.AppField>
          <form.AppField name="handle" validators={handle.validators}>
            {() => (
              <HandleField
                label={t("signUp.handle")}
                hint={t("signUp.handleHint")}
                availableHint={t("signUp.handleAvailable")}
                available={handle.available}
                autoComplete="username"
              />
            )}
          </form.AppField>
          <form.AppField name="email" validators={{ onChange: rules.email }}>
            {(field) => (
              <field.TextField
                label={t("signUp.email")}
                hint={t("signUp.emailHint")}
                // Text with the e-mail keyboard: the browser's own check of `type="email"` refuses
                // addresses the server takes; `rules.email` is the server's own.
                type="text"
                inputMode="email"
                autoCapitalize="none"
                spellCheck={false}
                autoComplete="email"
              />
            )}
          </form.AppField>
          <form.AppField name="password" validators={{ onChange: rules.password }}>
            {(field) => (
              <field.TextField
                label={t("signUp.password")}
                hint={
                  <form.Subscribe
                    selector={({ values }) =>
                      [values.handle, values.displayName, values.email] as const
                    }
                  >
                    {([handle, displayName, email]) => (
                      <NewPasswordHint owner={{ handle, displayName, email }} />
                    )}
                  </form.Subscribe>
                }
                type="password"
                autoComplete="new-password"
              />
            )}
          </form.AppField>
          <form.AppField name="birthdate" validators={{ onChange: rules.birthdate }}>
            {(field) => (
              <field.TextField
                label={t("signUp.birthdate")}
                hint={t("signUp.birthdateHint")}
                type="date"
                autoComplete="bday"
              />
            )}
          </form.AppField>
          <form.AppField name="acceptTerms" validators={{ onChange: rules.acceptTerms }}>
            {(field) => (
              <field.Checkbox>
                {/* In a tab of their own, so nothing typed is lost. */}
                <Trans
                  t={t}
                  i18nKey="signUp.terms"
                  components={{
                    terms: <LegalLink name="terms" />,
                    rules: <LegalLink name="rules" />,
                  }}
                />
              </field.Checkbox>
            )}
          </form.AppField>
          <FormError error={error} />
          <form.SubmitButton size="lg" block>
            {t("signUp.submit")}
          </form.SubmitButton>
        </form.Form>
      </form.AppForm>
    </AuthLayout>
  );
}
