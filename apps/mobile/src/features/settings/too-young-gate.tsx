import { errorReason, identity } from "@tokuly/api";
import { isTooYoung, tooYoungUntil, watchTooYoung } from "@tokuly/core/session";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AppState, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { ErrorNote, Page } from "#/components/page";
import { TextField } from "#/components/text-field";
import { signOut } from "#/features/session/session";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { BirthdateChange } from "./birthdate-screen";
import { DeletionScheduled } from "./deletion";

/**
 * An account under 13 by the birthdate it gave sees only why it cannot use
 * Tokuly, and the way to delete itself, in place of the app (`children`,
 * background work included). The server lets such a session do nothing else.
 * On that birthday the app asks again by itself, and also when it comes back
 * to the front after it.
 */
export function TooYoungGate({ children }: { children: ReactNode }) {
  const me = useMe();
  const until = tooYoungUntil(me);
  useEffect(
    () =>
      watchTooYoung(
        until,
        () => api().session.refresh(),
        (wake) => {
          const subscription = AppState.addEventListener("change", (state) => {
            if (state === "active") wake();
          });
          return () => subscription.remove();
        },
      ),
    [until],
  );
  if (!me || !isTooYoung(me)) return children;
  return <TooYoung me={me} />;
}

function TooYoung({ me }: { me: identity.Me }) {
  const { t } = useTranslation("settings");
  const [leaving, setLeaving] = useState(false);
  const [correcting, setCorrecting] = useState(false);

  // The one page of the settings such an account reaches: whoever mistyped the date asks for another.
  if (correcting) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-bg">
        <Page testID="too-young-birthdate">
          <Text className="pt-4 text-2xl font-black text-ink">{t("birthdate.change.title")}</Text>
          <BirthdateChange />
          <Button
            testID="too-young-back"
            variant="ghost"
            block
            onPress={() => setCorrecting(false)}
          >
            {t("tooYoung.back")}
          </Button>
        </Page>
      </SafeAreaView>
    );
  }
  return (
    // No header above it: the gate stands in for the whole stack.
    <SafeAreaView edges={["top"]} className="flex-1 bg-bg">
      <Page testID="too-young-screen">
        <Text className="pt-4 text-center text-6xl" accessibilityElementsHidden>
          🎂
        </Text>
        <Text className="text-2xl font-black text-ink">{t("tooYoung.title")}</Text>
        <Text className="text-sm leading-relaxed text-ink-soft">{t("tooYoung.lead")}</Text>
        <Button
          testID="too-young-correct"
          variant="secondary"
          block
          onPress={() => setCorrecting(true)}
        >
          {t("tooYoung.correct")}
        </Button>
        {me.deletionScheduledAt ? <DeletionScheduled me={me} /> : <Deletion me={me} />}
        <Button
          testID="too-young-sign-out"
          variant="ghost"
          block
          loading={leaving}
          onPress={() => {
            setLeaving(true);
            void signOut();
          }}
        >
          {t("tooYoung.signOut")}
        </Button>
      </Page>
    </SafeAreaView>
  );
}

/** Asks for the password, then schedules the deletion (cancellable for its grace period). */
function Deletion({ me }: { me: identity.Me }) {
  const { t } = useTranslation("settings");
  const [asking, setAsking] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function request() {
    const account = api();
    setBusy(true);
    setError(null);
    try {
      const response = await account
        .service(identity.AccountService)
        .requestAccountDeletion({ currentPassword: password });
      account.session.updateMe({ ...me, deletionScheduledAt: response.deletionScheduledAt });
    } catch (e) {
      setError(
        errorReason(e) === "INVALID_CREDENTIALS"
          ? t("account.password.wrongCurrent")
          : errorMessage(e, { namespace: "settings" }),
      );
      setBusy(false);
    }
  }

  if (!asking) {
    return (
      <View className="gap-3">
        <Text className="text-sm leading-relaxed text-ink">{t("tooYoung.deleteLead")}</Text>
        <Button testID="too-young-delete" variant="danger" block onPress={() => setAsking(true)}>
          {t("data.deletion.start")}
        </Button>
      </View>
    );
  }
  return (
    <View className="gap-3 rounded-3xl bg-surface-2 p-4">
      <Text className="text-lg font-black text-ink">{t("data.deletion.dialogTitle")}</Text>
      {(["grace", "everything", "handle"] as const).map((point) => (
        <Text key={point} className="text-sm leading-relaxed text-ink">
          ・{t(`data.deletion.points.${point}`)}
        </Text>
      ))}
      {me.hasPassword && (
        <TextField
          testID="too-young-password"
          label={t("account.password.current")}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="current-password"
        />
      )}
      {error && <ErrorNote>{error}</ErrorNote>}
      <Button
        testID="too-young-confirm"
        variant="danger"
        block
        loading={busy}
        disabled={me.hasPassword && !password}
        onPress={request}
      >
        {t("data.deletion.confirm")}
      </Button>
      <Button variant="ghost" block disabled={busy} onPress={() => setAsking(false)}>
        {t("data.deletion.keep")}
      </Button>
    </View>
  );
}
