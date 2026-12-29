import { asksForBirthdateNow } from "@tokuly/core/session";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Heading } from "#/components/block";
import { Page } from "#/components/page";
import { useMe } from "#/features/session/store";
import { BirthdateQuestion } from "./birthdate-question";

/**
 * Asks an account made before sign-up asked for a birthdate for it, in place
 * of the screens (`children`). 「あとで」 holds while the account stays signed
 * in (`asksForBirthdateNow`): it is forgotten at sign-out or when another
 * account becomes active, so the next sign-in asks again.
 */
export function BirthdateGate({ children }: { children: ReactNode }) {
  const me = useMe();
  const userId = me?.user?.id ?? null;
  const [later, setLater] = useState<string | null>(null);
  useEffect(() => {
    if (!userId) setLater(null);
  }, [userId]);
  if (!asksForBirthdateNow(me, later)) return children;
  return <BirthdatePrompt onLater={() => setLater(userId)} />;
}

function BirthdatePrompt({ onLater }: { onLater: () => void }) {
  const { t } = useTranslation("settings");
  return (
    // No header above it: the gate stands in for the whole stack.
    <SafeAreaView edges={["top"]} className="flex-1 bg-bg">
      <Page testID="birthdate-screen">
        <View className="pt-4">
          <Heading level={1} lead={t("birthdate.lead")}>
            {t("birthdate.title")}
          </Heading>
        </View>
        <BirthdateQuestion onLater={onLater} />
      </Page>
    </SafeAreaView>
  );
}
