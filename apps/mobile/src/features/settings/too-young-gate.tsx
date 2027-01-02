import type { identity } from "@tokuly/api";
import { isTooYoung, tooYoungUntil, watchTooYoung } from "@tokuly/core/session";
import type { Deletion as DeletionOf } from "@tokuly/core/settings";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AppState, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { KeepsHeight } from "#/components/keeps-height";
import { Page } from "#/components/page";
import { SafeAreaView } from "#/components/safe-area";
import { signOut } from "#/features/session/session";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { BirthdateChange } from "./birthdate-screen";
import { DeletionScheduled, DeletionSheet, useDeletion } from "./deletion";

/**
 * An account under the minimum age by the birthdate it gave sees only why it cannot use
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
  const deletion = useDeletion(me);
  const [leaving, setLeaving] = useState(false);
  const [correcting, setCorrecting] = useState(false);

  // The one page of the settings such an account reaches: whoever mistyped the date asks for another.
  if (correcting) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-bg">
        <Page testID="too-young-birthdate">
          <View className="pt-4">
            <Heading level={1}>{t("birthdate.change.title")}</Heading>
          </View>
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
        <Heading level={1} lead={t("tooYoung.lead", { age: me.minAge })}>
          {t("tooYoung.title", { age: me.minAge })}
        </Heading>
        <Button
          testID="too-young-correct"
          variant="secondary"
          block
          onPress={() => setCorrecting(true)}
        >
          {t("tooYoung.correct")}
        </Button>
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
        {/* Last: what its date or its button takes moves nothing. */}
        <KeepsHeight testID="too-young-deletion" tall={me.deletionScheduledAt !== undefined}>
          {me.deletionScheduledAt ? (
            <DeletionScheduled deletion={deletion} scheduledAt={me.deletionScheduledAt} />
          ) : (
            <Deletion deletion={deletion} />
          )}
        </KeepsHeight>
      </Page>
    </SafeAreaView>
  );
}

/** The way to delete the account, which asks for its password alone. */
function Deletion({ deletion }: { deletion: DeletionOf }) {
  const { t } = useTranslation("settings");
  const [asking, setAsking] = useState(false);
  return (
    <View className="gap-3">
      <Text className="text-sm leading-relaxed text-ink">{t("tooYoung.deleteLead")}</Text>
      <Button testID="too-young-delete" variant="danger" block onPress={() => setAsking(true)}>
        {deletion.word("start")}
      </Button>
      {asking && (
        <DeletionSheet passwordOnly deletion={deletion} onClose={() => setAsking(false)} />
      )}
    </View>
  );
}
