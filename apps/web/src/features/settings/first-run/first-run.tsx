import { displayNameRule } from "@tokuly/core/profile/rules";
import { FIRST_RUN_STEPS, type FirstRunStep, nextFirstRunStep } from "@tokuly/core/session";
import { useState } from "react";
import * as v from "valibot";
import { Button } from "#/components/ui/button";
import { TextField } from "#/components/ui/field";
import { LogoMark } from "#/components/ui/logo";
import { FollowSuggestions, InviteCard } from "#/features/friends";
import { SharingOffer } from "#/features/map";
import { PushCard } from "#/features/notifications";
import { accountClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { adoptMe } from "../data";
import { ProfileImages } from "../profile/profile-images";
import { moveFirstRun } from "./first-run-gate";

/** The step `step` of the account's first run (`FirstRunGate`). */
export function FirstRun({ userId, step }: { userId: string; step: FirstRunStep }) {
  const { t } = useTranslation(["settings", "errors"]);
  const me = useMe();
  const savedName = me?.user?.displayName ?? "";
  // Untouched, the name is the one sign-up saved.
  const [name, setName] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const next = () => moveFirstRun(userId, nextFirstRunStep(step));
  const last = nextFirstRunStep(step) === null;
  const index = FIRST_RUN_STEPS.indexOf(step);

  /** The name, when it was changed: false when it cannot be saved (the error is shown). */
  const saveName = async (): Promise<boolean> => {
    const trimmed = (name ?? savedName).trim();
    if (trimmed === savedName) return true;
    if (!v.safeParse(displayNameRule, trimmed).success) {
      setNameError(t("errors:DISPLAY_NAME_INVALID"));
      return false;
    }
    try {
      adoptMe((await accountClient().updateProfile({ displayName: trimmed })).me);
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
    <main className="min-h-dvh bg-bg px-4 py-8" data-testid="first-run" data-step={step}>
      <div className="mx-auto flex w-full max-w-lg animate-slide-up flex-col gap-5">
        <div className="flex items-center justify-between">
          <LogoMark className="size-10" />
          <p className="text-sm font-black text-ink-soft">
            {t("firstRun.step", { current: index + 1, total: FIRST_RUN_STEPS.length })}
          </p>
        </div>
        <ol className="flex gap-1.5" aria-hidden>
          {FIRST_RUN_STEPS.map((each, i) => (
            <li
              key={each}
              className={
                i <= index
                  ? "h-1.5 flex-1 rounded-full bg-brand"
                  : "h-1.5 flex-1 rounded-full bg-surface-3"
              }
            />
          ))}
        </ol>
        <div>
          <h1 className="text-2xl font-black leading-snug">{t(`firstRun.steps.${step}.title`)}</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            {t(`firstRun.steps.${step}.lead`)}
          </p>
        </div>

        {step === "profile" && me && (
          <div className="flex flex-col gap-4">
            <ProfileImages me={me} />
            <div className="sticker rounded-card bg-surface p-4">
              <TextField
                label={t("firstRun.nameLabel")}
                hint={t("firstRun.nameHint")}
                value={name ?? savedName}
                error={nameError}
                onChange={(event) => {
                  setName(event.target.value);
                  setNameError(undefined);
                }}
                autoComplete="nickname"
                data-testid="first-run-name"
              />
            </div>
          </div>
        )}
        {step === "location" && (
          <div className="sticker rounded-card bg-surface p-4">
            <SharingOffer />
          </div>
        )}
        {step === "notifications" && <PushCard />}
        {step === "friends" && (
          <div className="flex flex-col gap-4">
            <InviteCard />
            <FollowSuggestions link={false} />
          </div>
        )}

        <p className="text-center text-xs text-ink-soft">{t(`firstRun.steps.${step}.later`)}</p>
        <div className="flex flex-col gap-2">
          <Button size="lg" block loading={busy} onClick={() => void goOn()}>
            {last ? t("firstRun.finish") : t("firstRun.next")}
          </Button>
          <div className="flex gap-2">
            {!last && (
              <Button variant="ghost" block onClick={next} disabled={busy}>
                {t("firstRun.skip")}
              </Button>
            )}
            <Button
              variant="ghost"
              block
              onClick={() => moveFirstRun(userId, null)}
              disabled={busy}
              data-testid="first-run-skip-all"
            >
              {t("firstRun.skipAll")}
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
