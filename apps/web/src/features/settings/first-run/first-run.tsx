import { useStore } from "@tanstack/react-form";
import { displayNameRule } from "@tokuly/core/profile/rules";
import { FIRST_RUN_STEPS, type FirstRunStep, nextFirstRunStep } from "@tokuly/core/session";
import { useId } from "react";
import { Button } from "#/components/ui/button";
import { savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { LogoMark } from "#/components/ui/logo";
import { FollowSuggestions, InviteCard } from "#/features/friends";
import { SharingOffer } from "#/features/map";
import { PushCard } from "#/features/notifications";
import { accountClient } from "#/lib/api";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { adoptMe } from "../data";
import { ProfileImages } from "../profile/profile-images";
import { moveFirstRun } from "./first-run-gate";

/** The step `step` of the account's first run (`FirstRunGate`). */
export function FirstRun({ userId, step }: { userId: string; step: FirstRunStep }) {
  const { t } = useTranslation("settings");
  const me = useMe();
  const savedName = me?.user?.displayName ?? "";
  const formId = useId();
  const next = () => moveFirstRun(userId, nextFirstRunStep(step));
  const last = nextFirstRunStep(step) === null;
  const index = FIRST_RUN_STEPS.indexOf(step);

  // The name starts as the one sign-up saved, and is sent when it was changed.
  const form = useAppForm({
    defaultValues: { displayName: savedName },
    onSubmit: async ({ value, formApi }) => {
      const displayName = value.displayName.trim();
      try {
        if (displayName !== savedName)
          adoptMe((await accountClient().updateProfile({ displayName })).me);
        if (savedWhole(formApi, value)) next();
      } catch (error) {
        showRefusal(formApi, error, { DISPLAY_NAME_INVALID: "displayName" }, "settings");
      }
    },
  });
  const busy = useStore(form.store, (state) => state.isSubmitting);
  const goOn = last ? t("firstRun.finish") : t("firstRun.next");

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
            <form.AppForm>
              <form.Form id={formId} className="sticker rounded-card bg-surface p-4">
                <form.AppField name="displayName" validators={{ onChange: displayNameRule }}>
                  {(field) => (
                    <field.TextField
                      label={t("firstRun.nameLabel")}
                      hint={t("firstRun.nameHint")}
                      autoComplete="nickname"
                      data-testid="first-run-name"
                    />
                  )}
                </form.AppField>
              </form.Form>
            </form.AppForm>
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
          {step === "profile" ? (
            <form.AppForm>
              <form.SubmitButton size="lg" block form={formId}>
                {goOn}
              </form.SubmitButton>
            </form.AppForm>
          ) : (
            <Button size="lg" block onClick={next}>
              {goOn}
            </Button>
          )}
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
