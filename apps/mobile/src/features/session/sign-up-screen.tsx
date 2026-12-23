import { useQuery } from "@tanstack/react-query";
import { errorReason, identity } from "@tokuly/api";
import { todayYmd } from "@tokuly/core/plans";
import { handleInput, handleRefusal } from "@tokuly/core/profile/rules";
import { withChallenge } from "@tokuly/core/session/challenge";
import {
  SIGN_UP_FIELD_OF_REASON,
  SIGN_UP_FIELDS,
  type SignUpField,
  signUpProblems,
} from "@tokuly/core/session/sign-up";
import { router } from "expo-router";
import { type ComponentRef, useRef, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { AccessibilityInfo, Keyboard, Switch, Text, View } from "react-native";
import { BirthdateField } from "#/components/birthdate-field";
import { Button } from "#/components/button";
import { Page, type PageRef } from "#/components/page";
import { TextField } from "#/components/text-field";
import { startFirstRun } from "#/features/settings/first-run";
import { authClient } from "#/lib/api";
import { errorMessage, reasonText } from "#/lib/errors";
import { LEGAL_DOCUMENTS, type LegalDocument, openLegal } from "#/lib/legal";
import { clientInfo, deviceZone } from "#/platform/device";
import { useHandleCheck } from "./handle-check";
import { enterAccount } from "./session";

const EMPTY = {
  displayName: "",
  handle: "",
  email: "",
  password: "",
  birthdate: "",
  acceptTerms: false,
  inviteCode: "",
};
type Form = typeof EMPTY;
type FieldName = keyof Form;

/**
 * Who may sign up on this server; unspecified until it has said so (the form
 * shows as for an open server meanwhile, and the server refuses what it does
 * not take).
 */
function useRegistration(): identity.Registration {
  const { data } = useQuery({
    queryKey: ["identity", "auth-capabilities"],
    queryFn: () => authClient().getAuthCapabilities({}),
    staleTime: Number.POSITIVE_INFINITY,
  });
  return data?.capabilities?.registration ?? identity.Registration.UNSPECIFIED;
}

/**
 * A new account (`add`: beside the one in use). `inviteCode` counts the sign-up as an intro;
 * where the server takes sign-ups by invitation only it is asked for. As on the web, the button is
 * never off: a tap says at each field what is missing, and scrolls to the first. A field that was
 * left says so by itself.
 */
export function SignUpScreen({
  add = false,
  inviteCode = "",
}: {
  add?: boolean;
  inviteCode?: string;
}) {
  const { t } = useTranslation(["auth", "mobile"]);
  const [form, setForm] = useState<Form>({ ...EMPTY, inviteCode });
  const registration = useRegistration();
  const invited = registration === identity.Registration.INVITE_ONLY;
  const [tried, setTried] = useState(false);
  const [left, setLeft] = useState<ReadonlySet<FieldName>>(new Set());
  /** What the server refused of the last try, until that field changes. */
  const [refused, setRefused] = useState<{ field: FieldName; reason: string }>();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const handleState = useHandleCheck(form.handle);
  const page = useRef<PageRef>(null);
  const parts = useRef<Partial<Record<FieldName, ComponentRef<typeof View> | null>>>({});

  const problems = signUpProblems(form, todayYmd(deviceZone()));
  if (!problems.handle && handleState.status === "unavailable")
    problems.handle = handleRefusal(handleState.reason);

  const words = (reason: string) => reasonText(reason, { namespace: "accounts" }) ?? reason;
  /** What is wrong with a field, once it is time to say so; a taken handle is news at once. */
  const problemOf = (field: FieldName): string | undefined => {
    if (refused?.field === field) return words(refused.reason);
    const reason = field === "inviteCode" ? undefined : problems[field];
    const due =
      tried || left.has(field) || (field === "handle" && handleState.status === "unavailable");
    return reason && due ? words(reason) : undefined;
  };
  const change = <Name extends FieldName>(field: Name, value: Form[Name]) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (refused?.field === field) setRefused(undefined);
  };
  const part = (field: FieldName) => ({
    ref: (view: ComponentRef<typeof View> | null) => {
      parts.current[field] = view;
    },
    // A view that only groups is flattened away on Android, and could not be measured.
    collapsable: false,
  });
  const textField = (field: Exclude<FieldName, "acceptTerms" | "birthdate">) => ({
    value: form[field],
    error: problemOf(field),
    onChangeText: (text: string) => change(field, field === "handle" ? handleInput(text) : text),
    // Passing through an empty field is no mistake yet.
    onBlur: () => form[field] && setLeft((current) => new Set(current).add(field)),
  });
  const show = (field: FieldName, reason: string) => {
    Keyboard.dismiss();
    page.current?.reveal(parts.current[field]);
    AccessibilityInfo.announceForAccessibility(words(reason));
  };

  async function submit() {
    setTried(true);
    setRefused(undefined);
    setError(null);
    const first: SignUpField | undefined = SIGN_UP_FIELDS.find((field) => problems[field]);
    if (first) return show(first, problems[first] ?? "");
    setBusy(true);
    try {
      const client = await clientInfo();
      const response = await withChallenge(
        (challengeResponse) =>
          authClient().signUp({
            ...form,
            email: form.email.trim(),
            inviteCode: form.inviteCode.trim() || inviteCode,
            addAccount: add,
            challengeResponse,
            client,
          }),
        () => authClient().getChallenge({}),
      );
      // A new account sees the first run before the app.
      const userId = response.me?.user?.id;
      if (userId) startFirstRun(userId);
      await enterAccount(response);
    } catch (e) {
      const reason = errorReason(e);
      const field = (SIGN_UP_FIELD_OF_REASON as Partial<Record<string, FieldName>>)[reason ?? ""];
      if (reason && field && parts.current[field]) {
        setRefused({ field, reason });
        show(field, reason);
      } else setError(errorMessage(e, { namespace: "accounts" }));
    } finally {
      setBusy(false);
    }
  }

  const legal = (name: LegalDocument) => (
    <Text
      testID={`sign-up-terms-${name}`}
      accessibilityRole="link"
      className="font-black underline"
      onPress={() => openLegal(name)}
    />
  );
  const toSignIn = `${t("signUp.haveAccount")} ${t("signUp.toSignIn")}`;
  const termsProblem = problemOf("acceptTerms");

  return (
    <Page testID="sign-up-screen" ref={page}>
      <Text className="text-2xl font-black text-ink">{t("signUp.title")}</Text>
      {registration === identity.Registration.CLOSED && (
        <Text
          testID="sign-up-closed"
          accessibilityRole="alert"
          className="rounded-control bg-brand-soft px-4 py-3 text-sm font-bold text-ink"
        >
          {t("signUp.closed")}
        </Text>
      )}
      {invited && (
        <View {...part("inviteCode")}>
          <TextField
            testID="sign-up-invite-code"
            label={t("signUp.inviteCode")}
            hint={t("signUp.inviteCodeHint")}
            autoCapitalize="none"
            autoCorrect={false}
            {...textField("inviteCode")}
          />
        </View>
      )}
      <View {...part("displayName")}>
        <TextField
          testID="sign-up-display-name"
          label={t("signUp.displayName")}
          hint={t("signUp.displayNameHint")}
          autoComplete="name"
          {...textField("displayName")}
        />
      </View>
      <View {...part("handle")}>
        <TextField
          testID="sign-up-handle"
          label={t("signUp.handle")}
          hint={
            handleState.status === "available"
              ? t("signUp.handleAvailable")
              : t("signUp.handleHint")
          }
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          textContentType="username"
          importantForAutofill="yes"
          maxLength={24}
          {...textField("handle")}
        />
      </View>
      <View {...part("email")}>
        <TextField
          testID="sign-up-email"
          label={t("signUp.email")}
          hint={t("signUp.emailHint")}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          importantForAutofill="yes"
          {...textField("email")}
        />
      </View>
      <View {...part("password")}>
        <TextField
          testID="sign-up-password"
          label={t("signUp.password")}
          hint={t("signUp.passwordHint")}
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
          importantForAutofill="yes"
          {...textField("password")}
        />
      </View>
      <View {...part("birthdate")}>
        <BirthdateField
          testID="sign-up-birthdate"
          label={t("signUp.birthdate")}
          hint={t("signUp.birthdateHint")}
          value={form.birthdate}
          error={problemOf("birthdate")}
          onChange={(value) => change("birthdate", value)}
        />
      </View>
      <View {...part("acceptTerms")} className="gap-1.5">
        <View
          className={`flex-row items-center gap-3 rounded-control border-2 bg-surface px-4 py-3 ${termsProblem ? "border-danger" : "border-surface"}`}
        >
          <Switch
            testID="sign-up-terms"
            accessibilityLabel={t("signUp.terms").replace(/<[^>]+>/g, "")}
            value={form.acceptTerms}
            onValueChange={(value) => change("acceptTerms", value)}
          />
          <Text
            className="flex-1 text-sm font-bold leading-6 text-ink"
            onPress={() => change("acceptTerms", !form.acceptTerms)}
          >
            <Trans
              t={t}
              i18nKey="signUp.terms"
              components={{ terms: legal("terms"), rules: legal("rules") }}
            />
          </Text>
        </View>
        {/* Its room is kept while it is empty: an answer never pushes the button from under the
            finger. What belongs to no field comes only once every field is right, terms included. */}
        <Text
          testID="sign-up-problem"
          accessibilityRole={error ? "alert" : undefined}
          className="min-h-8 px-1 text-xs font-bold text-danger"
        >
          {termsProblem ?? error}
        </Text>
      </View>
      <Button testID="sign-up-submit" size="lg" block loading={busy} onPress={() => void submit()}>
        {t("signUp.submit")}
      </Button>
      {!add && (
        <Button
          testID="sign-up-to-sign-in"
          variant="ghost"
          onPress={() => router.replace("/sign-in")}
        >
          {toSignIn}
        </Button>
      )}
      <View className="flex-row flex-wrap justify-center gap-x-4">
        {LEGAL_DOCUMENTS.map((name) => (
          <Text
            key={name}
            testID={`sign-up-legal-${name}`}
            accessibilityRole="link"
            className="py-3 text-sm text-ink-soft underline"
            onPress={() => openLegal(name)}
          >
            {t(`settings:sections.${name}.title`)}
          </Text>
        ))}
      </View>
    </Page>
  );
}
