import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { identity } from "@tokuly/api";
import { DISPLAY_NAME_MAX, displayNameRule } from "@tokuly/core/profile/rules";
import { withChallenge } from "@tokuly/core/session/challenge";
import {
  acceptTermsRule,
  birthdateRule,
  emailRule,
  newPasswordRule,
} from "@tokuly/core/session/rules";
import { format } from "date-fns";
import { useState } from "react";
import { AuthLayout } from "#/components/auth-layout";
import { HandleField, useHandleValidators } from "#/components/handle-field";
import { FormError, refuseFields, useAppForm } from "#/components/ui/form";
import { SharedThing } from "#/features/guest/shared-thing";
import {
  enterAccount,
  startFirstRun,
  useAuthCapabilities,
  useRegistration,
} from "#/features/settings";
import { api, authClient } from "#/lib/api";
import { parseRedirect } from "#/lib/redirect";
import { useTranslation } from "#/lib/use-translation";

export const Route = createFileRoute("/signup")({
  // `redirect`: where a visitor of a public page (`/q/<handle>`, `/join/party/<code>`,
  // `/share/<token>`) goes back to once the account exists; the map otherwise.
  validateSearch: (search): { invite?: string; redirect?: string; add?: boolean } => ({
    add: search.add === true || search.add === "true" || undefined,
    invite: typeof search.invite === "string" ? search.invite : undefined,
    redirect: parseRedirect(search.redirect),
  }),
  component: SignUp,
});

/** Which field an API reason belongs under; any other refusal shows above the button. */
const FIELD_OF_REASON = {
  DISPLAY_NAME_INVALID: "displayName",
  HANDLE_INVALID: "handle",
  HANDLE_RESERVED: "handle",
  HANDLE_TAKEN: "handle",
  EMAIL_INVALID: "email",
  EMAIL_TAKEN: "email",
  PASSWORD_TOO_SHORT: "password",
  PASSWORD_TOO_LONG: "password",
  PASSWORD_TOO_WEAK: "password",
  BIRTHDATE_INVALID: "birthdate",
  AGE_RESTRICTED: "birthdate",
  INVITE_REQUIRED: "inviteCode",
} as const;

function SignUp() {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const { invite, redirect, add } = Route.useSearch();
  const [error, setError] = useState<string>();
  const handle = useHandleValidators();
  const today = format(new Date(), "yyyy-MM-dd");
  // By invitation only: the code is asked for (the one of an invite link is already in).
  const registration = useRegistration();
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
        setError(refuseFields(form, e, FIELD_OF_REASON));
      }
    },
  });

  return (
    <AuthLayout
      waitFor={[capabilities]}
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
            <form.AppField name="inviteCode">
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
          <form.AppField name="displayName" validators={{ onChange: displayNameRule }}>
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
          <form.AppField name="email" validators={{ onChange: emailRule }}>
            {(field) => (
              <field.TextField label={t("signUp.email")} type="email" autoComplete="email" />
            )}
          </form.AppField>
          <form.AppField name="password" validators={{ onChange: newPasswordRule }}>
            {(field) => (
              <field.TextField
                label={t("signUp.password")}
                hint={t("signUp.passwordHint")}
                type="password"
                autoComplete="new-password"
              />
            )}
          </form.AppField>
          <form.AppField name="birthdate" validators={{ onChange: birthdateRule(today) }}>
            {(field) => (
              <field.TextField
                label={t("signUp.birthdate")}
                hint={t("signUp.birthdateHint")}
                type="date"
                autoComplete="bday"
              />
            )}
          </form.AppField>
          <form.AppField name="acceptTerms" validators={{ onChange: acceptTermsRule }}>
            {(field) => <field.Checkbox>{t("signUp.terms")}</field.Checkbox>}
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
