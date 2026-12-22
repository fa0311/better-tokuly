import { identity } from "@tokuly/api";
import { displayNameRule } from "@tokuly/core/profile/rules";
import {
  FIRST_RUN_STEPS,
  type FirstRunStep,
  firstRunKey,
  firstRunSchema,
  nextFirstRunStep,
} from "@tokuly/core/session";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import * as v from "valibot";
import { create } from "zustand";
import { Button } from "#/components/button";
import { Page } from "#/components/page";
import { TextField } from "#/components/text-field";
import { ContactsCard } from "#/features/friends/contacts-card";
import { FollowSuggestions } from "#/features/friends/follow-suggestions";
import { InviteCard } from "#/features/friends/invite-card";
import { SharingCard } from "#/features/map/sharing-card";
import { PushCard } from "#/features/notifications/push-card";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { readJson, writeJson, writeSecure } from "#/platform/secure-storage";
import { ProfileImages } from "./profile-edit-screen";

/**
 * The first run after signing up, as on the web (`docs/develop/ui.md`, "Permissions and the first
 * run"): the steps of `@tokuly/core/session`, one a screen, each skippable, the whole of it too.
 * Where it stands is kept for the account on this device, so a restart goes on from the same step;
 * the end removes it, so it never comes back.
 */
const useFirstRun = create<{ userId: string | null; step: FirstRunStep | null }>(() => ({
  userId: null,
  step: null,
}));

const stored = v.nullable(firstRunSchema);

async function readFirstRun(userId: string): Promise<void> {
  const run = await readJson(firstRunKey(userId), stored, null);
  // Only for the account still signed in; a step taken meanwhile is not undone.
  if (useFirstRun.getState().userId !== userId)
    useFirstRun.setState({ userId, step: run?.step ?? null });
}

function moveTo(userId: string, step: FirstRunStep | null): void {
  useFirstRun.setState({ userId, step });
  void (step ? writeJson(firstRunKey(userId), { step }) : writeSecure(firstRunKey(userId), null));
}

/** Sign-up made this account: its first run comes before the app, on this device. */
export function startFirstRun(userId: string): void {
  moveTo(userId, FIRST_RUN_STEPS[0]);
}

/** The app (`children`), or the account's first run while it is not over. */
export function FirstRunGate({ children }: { children: ReactNode }) {
  const userId = useMe()?.user?.id ?? null;
  const run = useFirstRun();
  useEffect(() => {
    if (userId && run.userId !== userId) void readFirstRun(userId);
  }, [userId, run.userId]);
  if (!userId) return children;
  // A moment, while the device's storage answers: neither the app nor the run flashes by.
  if (run.userId !== userId) return null;
  if (!run.step) return children;
  return <FirstRun key={run.step} userId={userId} step={run.step} />;
}

function FirstRun({ userId, step }: { userId: string; step: FirstRunStep }) {
  const { t } = useTranslation(["settings", "errors"]);
  const me = useMe();
  const savedName = me?.user?.displayName ?? "";
  // Untouched, the name is the one sign-up saved.
  const [name, setName] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const last = nextFirstRunStep(step) === null;
  const index = FIRST_RUN_STEPS.indexOf(step);
  const next = () => moveTo(userId, nextFirstRunStep(step));

  /** The name, when it was changed: false when it cannot be saved (the error is shown). */
  const saveName = async (): Promise<boolean> => {
    const trimmed = (name ?? savedName).trim();
    if (trimmed === savedName) return true;
    if (!v.safeParse(displayNameRule, trimmed).success) {
      setNameError(t("errors:DISPLAY_NAME_INVALID"));
      return false;
    }
    try {
      // As the account whose first run this is; an answer for one that left is dropped.
      const response = await asAccount(async (account) => {
        const answer = await account.api
          .service(identity.AccountService)
          .updateProfile({ displayName: trimmed });
        if (answer.me) account.api.session.updateMe(answer.me);
        return answer;
      });
      if (!response) return false;
      return true;
    } catch (e) {
      setNameError(errorMessage(e, { namespace: "settings" }));
      return false;
    }
  };

  const goOn = async () => {
    if (step === "profile") {
      setBusy(true);
      const saved = await saveName();
      setBusy(false);
      if (!saved) return;
    }
    next();
  };

  return (
    <Page testID={`first-run-${step}`}>
      <View className="flex-row gap-1.5 pt-2">
        {FIRST_RUN_STEPS.map((each, i) => (
          <View
            key={each}
            className={
              i <= index
                ? "h-1.5 flex-1 rounded-full bg-brand"
                : "h-1.5 flex-1 rounded-full bg-surface-3"
            }
          />
        ))}
      </View>
      <Text className="text-sm font-black text-ink-soft">
        {t("firstRun.step", { current: index + 1, total: FIRST_RUN_STEPS.length })}
      </Text>
      <Text className="text-2xl font-black text-ink">{t(`firstRun.steps.${step}.title`)}</Text>
      <Text className="text-sm leading-relaxed text-ink-soft">
        {t(`firstRun.steps.${step}.lead`)}
      </Text>

      {step === "profile" && me && (
        <>
          <ProfileImages me={me} />
          <TextField
            testID="first-run-name"
            label={t("firstRun.nameLabel")}
            hint={t("firstRun.nameHint")}
            value={name ?? savedName}
            error={nameError}
            onChangeText={(text) => {
              setName(text);
              setNameError(undefined);
            }}
            autoComplete="nickname"
          />
        </>
      )}
      {step === "location" && <SharingCard />}
      {step === "notifications" && <PushCard />}
      {step === "friends" && (
        <>
          <View className="rounded-card bg-surface">
            <InviteCard />
          </View>
          <View className="rounded-card bg-surface">
            <ContactsCard />
          </View>
          <FollowSuggestions />
        </>
      )}

      <Text className="text-center text-xs text-ink-soft">{t(`firstRun.steps.${step}.later`)}</Text>
      <Button testID="first-run-next" block size="lg" loading={busy} onPress={() => void goOn()}>
        {last ? t("firstRun.finish") : t("firstRun.next")}
      </Button>
      <View className="flex-row gap-2">
        {!last && (
          <View className="flex-1">
            <Button testID="first-run-skip" variant="ghost" block disabled={busy} onPress={next}>
              {t("firstRun.skip")}
            </Button>
          </View>
        )}
        <View className="flex-1">
          <Button
            testID="first-run-skip-all"
            variant="ghost"
            block
            disabled={busy}
            onPress={() => moveTo(userId, null)}
          >
            {t("firstRun.skipAll")}
          </Button>
        </View>
      </View>
    </Page>
  );
}
