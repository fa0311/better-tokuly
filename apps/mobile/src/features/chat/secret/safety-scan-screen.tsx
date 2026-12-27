import { accountOf, isGroup, personId } from "@tokuly/core/chat";
import type { SafetyComparison } from "@tokuly/secret-talk/state";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { useNameOf } from "#/components/identity";
import { QrScanner } from "#/components/qr-scanner";
import { currentAccount, isActive } from "#/features/session/account";
import { useMe } from "#/features/session/store";
import { useConversation } from "../data";
import { useSecretPeople } from "../members";
import { secretTalks } from "./talk";

type Outcome = Exclude<SafetyComparison, object> | "same" | "failed";
/** What ends the scan; any other code is refused under the frame, and the camera goes on. */
type Answer = "same" | "different" | "notReady" | "failed";

const isAnswer = (outcome: Outcome): outcome is Answer =>
  outcome === "same" || outcome === "different" || outcome === "notReady" || outcome === "failed";

const EMOJI: Record<Answer, string> = { same: "✅", different: "👀", notReady: "🔑", failed: "😢" };

/** Reads the safety number off the other person's phone and says whether it is this one's too. */
export function SafetyScanScreen({ conversationId }: { conversationId: string }) {
  const { t } = useTranslation("mobile");
  const myId = useMe()?.user?.id ?? "";
  const [outcome, setOutcome] = useState<Outcome>();
  /** Whose number it was, in a talk of several. */
  const [whose, setWhose] = useState<string>();
  const nameOf = useNameOf();
  const conversation = useConversation(conversationId).data;
  const people = useSecretPeople(conversation);
  /** The camera hands over the same code many times a second. */
  const seen = useRef<string>(undefined);

  const read = async (value: string) => {
    if (seen.current === value) return;
    const owner = currentAccount();
    if (!owner) return;
    seen.current = value;
    const result: Outcome = await secretTalks
      .compare(conversationId, myId, value)
      .then((found) => {
        if (typeof found !== "object") return found;
        setWhose(found.same);
        return "same" as const;
      })
      .catch(() => "failed" as const);
    // Another code came into the frame meanwhile: that one's answer counts.
    if (isActive(owner) && seen.current === value) setOutcome(result);
  };

  const name =
    conversation && isGroup(conversation)
      ? nameOf({ user: accountOf(people.find((person) => personId(person) === whose)) })
      : "";
  if (outcome && isAnswer(outcome))
    return (
      <SafeAreaView
        edges={["bottom"]}
        className="flex-1 items-center justify-center gap-3 bg-bg px-6"
        testID={`safety-${outcome}`}
      >
        <Text className="text-6xl" accessibilityElementsHidden importantForAccessibility="no">
          {EMOJI[outcome]}
        </Text>
        <Text accessibilityRole="alert" className="text-center text-xl font-black text-ink">
          {outcome === "same" && name
            ? t("safety.result.sameWith", { name })
            : t(`safety.result.${outcome}`)}
        </Text>
        <Text className="text-center text-base text-ink-soft">
          {t(`safety.result.${outcome}Body`)}
        </Text>
        <View className="mt-3 flex-row flex-wrap justify-center gap-3">
          {outcome !== "same" && (
            <Button
              testID="safety-again"
              variant="secondary"
              onPress={() => {
                seen.current = undefined;
                setOutcome(undefined);
              }}
            >
              {t("safety.again")}
            </Button>
          )}
          <Button
            testID="safety-done"
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace(`/chat/${conversationId}`)
            }
          >
            {t("safety.done")}
          </Button>
        </View>
      </SafeAreaView>
    );

  return (
    <QrScanner
      testID="safety-scan-screen"
      onCode={(value) => void read(value)}
      lead={t("safety.scanLead")}
      refused={outcome && t(`safety.refused.${outcome}`)}
      reason={t("safety.scanReason")}
      fallback={t("safety.scanFallback")}
      unsupported={t("safety.unsupported")}
    />
  );
}
