import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { type common, fromDate, plans, toDate } from "@tokuly/api";
import { FREE_FOR } from "@tokuly/core/audience/plans";
import { freeClock } from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import {
  FREE_AREA_MAX,
  FREE_FIELD_OF_REASON,
  FREE_NOTE_MAX,
  freeAreaRule,
  freeNoteRule,
} from "@tokuly/core/plans/rules";
import { CalendarClock, ChevronDown, Moon, PartyPopper, Sun, Zap } from "lucide-react";
import { type ComponentProps, type ReactNode, useEffect, useState } from "react";
import { AudienceField } from "#/components/audience-field";
import { PeopleField } from "#/components/people-picker";
import { askPermission } from "#/components/permission";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { FieldMessage, FieldRow } from "#/components/ui/field";
import { FitText } from "#/components/ui/fit-text";
import { opensAgain, savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { PlainButton } from "#/components/ui/plain-button";
import { SwitchRow } from "#/components/ui/switch";
import { cn } from "#/lib/cn";
import { currentPosition, permissionState } from "#/lib/permissions";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { answerFreeStatus, freeClient, keys, useFriends } from "../api";
import { fromDateTimeInput, planTimeZone, toDateTimeInput } from "../dates";
import { rememberAudience, rememberedAudience } from "./model";

/** A `datetime-local` value as the API's timestamp, read on the account's clock. */
function fromInput(value: string) {
  const date = fromDateTimeInput(value);
  return date ? fromDate(date) : undefined;
}

/** The device's position, or nothing when it is not available or not allowed (asked when switched on). */
async function roughPosition(): Promise<common.LatLng | undefined> {
  if ((await permissionState("location")) !== "granted") return undefined;
  try {
    const position = await currentPosition({ maximumAge: 300_000, timeout: 5_000 });
    return { lat: position.coords.latitude, lng: position.coords.longitude } as common.LatLng;
  } catch {
    return undefined;
  }
}

const EMPTY = {
  /** Which button sent it. */
  window: plans.FreeWindow.NOW as plans.FreeWindow,
  note: "",
  audience: plans.FreeAudience.FRIENDS as plans.FreeAudience,
  /** `null` until friends are chosen here: those of last time, once the list knows who they are. */
  chosen: null as common.UserSummary[] | null,
  areaName: "",
  withArea: false,
  from: "",
  until: "",
};

/**
 * "ひま！" — the sheet that says so. The note and the audience are on top and
 * optional (the audience is remembered from last time); tapping a window
 * publishes the status, so the usual case is two taps: open, choose.
 */
export function SetFreeSheet({
  open,
  onOpenChange,
  current,
  finalFocus,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  current?: plans.FreeStatus;
  /** Where the focus goes once it closes: what was pressed for it may be another thing by then. */
  finalFocus?: ComponentProps<typeof Dialog>["finalFocus"];
}) {
  const { t, i18n } = useTranslation("plans");
  const queryClient = useQueryClient();
  // Unread is quiet: the form opens with nobody chosen, and its picker reads the friends itself.
  const friends = useFriends();
  const myId = useMe()?.user?.id ?? "";
  const [rememberedIds, setRememberedIds] = useState<string[]>([]);
  const [more, setMore] = useState(false);
  const [custom, setCustom] = useState(false);
  const form = useAppForm({
    defaultValues: EMPTY,
    onSubmit: async ({ value, formApi }) => {
      const { window, audience } = value;
      const timed = window === plans.FreeWindow.CUSTOM;
      try {
        const area = value.withArea ? await roughPosition() : undefined;
        const request = freeClient().setFreeStatus({
          window,
          startsAt: timed && value.from ? fromInput(value.from) : undefined,
          endsAt: timed && value.until ? fromInput(value.until) : undefined,
          note: value.note.trim(),
          area,
          areaName: value.areaName.trim(),
          audience,
          chosenUserIds:
            audience === plans.FreeAudience.CHOSEN ? chosenUsers.map((user) => user.id) : [],
        });
        const { status } = await answerFreeStatus(queryClient, request, (answer) => answer.status);
        rememberAudience(myId, audience, chosenUsers);
        void queryClient.invalidateQueries({ queryKey: keys.free });
        if (value.withArea && !area) say(PLANS_ANSWERS, "places:editor.noPosition");
        const end = toDate(status?.endsAt);
        say(
          PLANS_ANSWERS,
          "free.published",
          {},
          { detail: end ? { time: freeClock(i18n, end, planTimeZone(), Date.now()) } : false },
        );
        if (savedWhole(formApi, value)) onOpenChange(false);
      } catch (error) {
        showRefusal(formApi, error, FREE_FIELD_OF_REASON, "plans");
      }
    },
  });
  const { audience, chosen, window: picked } = useStore(form.store, (state) => state.values);
  const sending = useStore(form.store, (state) => state.isSubmitting);

  // Each opening starts from the current status, or from what was chosen last time.
  useEffect(() => {
    if (!open) return;
    const remembered = rememberedAudience(myId);
    const start = new Date(Math.ceil(Date.now() / 900_000) * 900_000);
    setRememberedIds(remembered.chosenIds);
    setMore(Boolean(current?.areaName || current?.area));
    setCustom(false);
    opensAgain(form);
    form.reset(
      {
        ...EMPTY,
        note: current?.note ?? "",
        audience: current?.audience || remembered.audience,
        chosen: current ? current.chosen : null,
        areaName: current?.areaName ?? "",
        withArea: Boolean(current?.area),
        from: toDateTimeInput(start),
        until: toDateTimeInput(new Date(start.getTime() + 3 * 3_600_000)),
      },
      { keepDefaultValues: true },
    );
    // What the sheet starts from is read once, as it opens.
  }, [open]);

  // The friends chosen last time, once the friend list knows who they are.
  const chosenUsers =
    chosen ??
    (friends.data ?? []).flatMap((friend) =>
      friend.user && rememberedIds.includes(friend.user.id) ? [friend.user] : [],
    );

  const needsPeople = audience === plans.FreeAudience.CHOSEN && chosenUsers.length === 0;
  const pending = sending ? picked : undefined;
  /** A window is the button that sends the form. */
  const publish = (window: plans.FreeWindow) => {
    form.setFieldValue("window", window);
    void form.handleSubmit();
  };

  return (
    <form.AppForm>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
        finalFocus={finalFocus}
        title={current ? t("free.sheet.editTitle") : t("free.sheet.title")}
        description={t("free.sheet.lead")}
      >
        <div className="flex flex-col gap-5">
          <form.AppField name="note" validators={{ onChange: freeNoteRule }}>
            {(field) => (
              <field.TextField
                namespace="plans"
                label={t("free.sheet.note")}
                placeholder={t("free.sheet.notePlaceholder")}
                maxLength={FREE_NOTE_MAX}
              />
            )}
          </form.AppField>

          <AudienceField
            offer={FREE_FOR}
            value={audience}
            onChange={(next) => form.setFieldValue("audience", next)}
            people={
              <div>
                <PeopleField
                  picked={chosenUsers}
                  onChange={(users) => form.setFieldValue("chosen", users)}
                  addLabel={t("free.sheet.choose")}
                  title={t("free.sheet.chooseTitle")}
                />
                <div className="mt-1.5">
                  <FieldMessage error={needsPeople ? t("free.sheet.needPeople") : undefined} />
                </div>
              </div>
            }
          />

          <div>
            <button
              type="button"
              aria-expanded={more}
              onClick={() => setMore(!more)}
              className="flex items-center gap-1 px-1 text-sm font-bold text-ink-soft hover:text-ink"
            >
              {t("free.sheet.place")}
              <ChevronDown className={cn("size-4 transition-transform", more && "rotate-180")} />
            </button>
            {more && (
              <div className="mt-2 flex flex-col gap-1">
                <form.AppField name="areaName" validators={{ onChange: freeAreaRule }}>
                  {(field) => (
                    <field.TextField
                      namespace="plans"
                      aria-label={t("free.sheet.areaName")}
                      placeholder={t("free.sheet.areaPlaceholder")}
                      maxLength={FREE_AREA_MAX}
                    />
                  )}
                </form.AppField>
                <form.AppField name="withArea">
                  {(field) => (
                    <field.Control>
                      {(checked: boolean, change) => (
                        <SwitchRow
                          label={t("free.sheet.area")}
                          hint={t("free.sheet.areaHint")}
                          checked={checked}
                          onChange={(on) => {
                            if (!on) return change(false);
                            void askPermission("location", {
                              reason: t("free.sheet.areaHint"),
                            }).then(change);
                          }}
                        />
                      )}
                    </field.Control>
                  )}
                </form.AppField>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <p className="px-1 text-sm font-bold text-ink-soft">{t("free.sheet.when")}</p>
            <div className="grid grid-cols-2 gap-2.5">
              <WindowButton
                tint="bg-lime"
                icon={<Zap />}
                label={t("free.window.now")}
                hint={t("free.windowHint.now")}
                loading={pending === plans.FreeWindow.NOW}
                disabled={needsPeople}
                sending={sending}
                onClick={() => publish(plans.FreeWindow.NOW)}
              />
              <WindowButton
                tint="bg-sun"
                icon={<Sun />}
                label={t("free.window.today")}
                hint={t("free.windowHint.today")}
                loading={pending === plans.FreeWindow.TODAY}
                disabled={needsPeople}
                sending={sending}
                onClick={() => publish(plans.FreeWindow.TODAY)}
              />
              <WindowButton
                tint="bg-sky"
                icon={<Moon />}
                label={t("free.window.tonight")}
                hint={t("free.windowHint.tonight")}
                loading={pending === plans.FreeWindow.TONIGHT}
                disabled={needsPeople}
                sending={sending}
                onClick={() => publish(plans.FreeWindow.TONIGHT)}
              />
              <WindowButton
                tint="bg-pink"
                icon={<PartyPopper />}
                label={t("free.window.weekend")}
                hint={t("free.windowHint.weekend")}
                loading={pending === plans.FreeWindow.WEEKEND}
                disabled={needsPeople}
                sending={sending}
                onClick={() => publish(plans.FreeWindow.WEEKEND)}
              />
            </div>

            <button
              type="button"
              aria-expanded={custom}
              onClick={() => setCustom(!custom)}
              className="mt-1 flex items-center gap-1.5 self-start px-1 text-sm font-bold text-ink-soft hover:text-ink"
            >
              <CalendarClock className="size-4" />
              {t("free.window.custom")}
              <ChevronDown className={cn("size-4 transition-transform", custom && "rotate-180")} />
            </button>
            {custom && (
              <div className="flex flex-col gap-3 rounded-card bg-surface-2 p-3">
                <FieldRow className="grid gap-3 sm:grid-cols-2">
                  <form.AppField name="from">
                    {(field) => (
                      <field.TextField type="datetime-local" label={t("free.sheet.from")} />
                    )}
                  </form.AppField>
                  <form.AppField
                    name="until"
                    validators={{
                      onChangeListenTo: ["from"],
                      onChange: ({ value, fieldApi }) =>
                        value && value > fieldApi.form.state.values.from
                          ? undefined
                          : "WINDOW_INVALID",
                    }}
                  >
                    {(field) => (
                      <field.TextField
                        type="datetime-local"
                        namespace="plans"
                        label={t("free.sheet.until")}
                      />
                    )}
                  </form.AppField>
                </FieldRow>
                <Button
                  variant="lime"
                  loading={pending === plans.FreeWindow.CUSTOM}
                  disabled={needsPeople}
                  sending={sending}
                  onClick={() => publish(plans.FreeWindow.CUSTOM)}
                >
                  {t("free.sheet.publishCustom")}
                </Button>
              </div>
            )}
            <p className="px-1 text-xs font-bold text-ink-faint">⏳ {t("free.sheet.expires")}</p>
          </div>
        </div>
      </Dialog>
    </form.AppForm>
  );
}

function WindowButton({
  tint,
  icon,
  label,
  hint,
  loading,
  disabled,
  sending,
  onClick,
}: {
  tint: string;
  icon: ReactNode;
  label: string;
  hint: string;
  loading: boolean;
  disabled: boolean;
  sending: boolean;
  onClick(): void;
}) {
  return (
    <PlainButton
      onClick={onClick}
      disabled={disabled}
      sending={sending}
      aria-busy={loading || undefined}
      className={cn(
        "pressable sticker flex min-h-20 flex-col items-start justify-center gap-0.5 rounded-card px-4 py-3 text-left text-[#17122b] disabled:opacity-50 aria-disabled:opacity-50",
        tint,
        loading && "animate-pulse",
      )}
    >
      <span className="flex max-w-full items-center gap-1.5 text-lg font-black [&>svg]:size-5 [&>svg]:shrink-0">
        {icon}
        <FitText as="span" smallest={12}>
          {label}
        </FitText>
      </span>
      <span className="text-xs font-bold">{hint}</span>
    </PlainButton>
  );
}
