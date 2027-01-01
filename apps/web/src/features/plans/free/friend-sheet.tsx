import { Link, useNavigate } from "@tanstack/react-router";
import type { plans } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import { quoted } from "@tokuly/core/format";
import { freeAreaPath } from "@tokuly/core/map";
import { draftFromFreeStatus, freeExpiry, freeWhen } from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { FREE_ANSWER_MAX, freeAnswerRule } from "@tokuly/core/plans/rules";
import { BellRing, CalendarPlus, MapPin, MessageCircle, Send } from "lucide-react";
import { useState } from "react";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { FieldRow } from "#/components/ui/field";
import { useAppForm } from "#/components/ui/form";
import { SwitchRow } from "#/components/ui/switch";
import { openDirectChat } from "#/features/chat";
import { linkTo } from "#/features/engagement";
import { cn } from "#/lib/cn";
import { say } from "#/lib/say";
import { useNow } from "#/lib/use-now";
import { useTranslation } from "#/lib/use-translation";
import { planTimeZone } from "../dates";
import { type PlanDraft, setPlanDraft } from "../draft";
import { useAnswerFree, useFreeAlerts } from "./answer";

/**
 * A friend's status up close: what they wrote, until when, and what to do
 * about it — "あそぼ！" with a few words, a chat, or a plan for the two.
 */
export function FreeFriendSheet({
  status,
  draft,
  onOpenChange,
}: {
  /** The status shown; the sheet is closed while this is unset. */
  status: plans.FreeStatus | undefined;
  /** The plan the server prepared when "あそぼ！" was answered a moment ago. */
  draft?: PlanDraft;
  onOpenChange(open: boolean): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("plans");
  const navigate = useNavigate();
  const now = useNow();
  // Unread is quiet: the switch of an extra waits; the screen of ひま says it, with another try.
  const alerts = useFreeAlerts();
  const [serverDraft, setServerDraft] = useState<PlanDraft | undefined>();
  // Kept while the sheet slides away, so its content does not vanish first.
  const [last, setLast] = useState(status);
  if (status && status !== last) {
    setLast(status);
    if (status.user?.id !== last?.user?.id) setServerDraft(undefined);
  }
  const shown = status ?? last;
  const user = shown?.user;
  if (!shown || !user) return null;

  const answered = shown.answeredByMe;
  const canMessage = messageTo(user, shown.reach, "web") !== undefined;
  const alertOn = alerts.users.some((other) => other.id === user.id);
  const startPlan = () => {
    setPlanDraft(serverDraft ?? draft ?? draftFromFreeStatus(shown, now));
    onOpenChange(false);
    void navigate({ to: "/plans/new" });
  };

  return (
    <Dialog
      open={Boolean(status)}
      onOpenChange={onOpenChange}
      title={t("free.friend.title", { name: nameOf({ user }) })}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <Avatar user={user} size="lg" outlined />
          <div className="min-w-0 flex-1">
            <p className="text-lg font-black">{freeWhen(i18n, shown, planTimeZone(), now)}</p>
            <p className="text-sm font-bold text-ink-soft">⏳ {freeExpiry(i18n, shown, now)}</p>
            <FreeArea status={shown} />
          </div>
        </div>
        {shown.note && (
          <p className="sticker-sm rounded-2xl bg-sun px-4 py-3 font-bold text-[#17122b]">
            {quoted(i18n.language, shown.note)}
          </p>
        )}

        <AnswerForm key={user.id} status={shown} onSent={setServerDraft} />
        {/* Its room is there before it: what stands under it is not pushed down by the answer. */}
        <p className={cn("-mt-2 px-1 text-sm font-bold text-success", !answered && "invisible")}>
          ✓ {t("free.friend.answered")}
        </p>

        <div className={cn("grid gap-2.5", canMessage && "grid-cols-2")}>
          {canMessage && (
            <Button
              variant="secondary"
              icon={<MessageCircle className="size-4" />}
              onClick={() => {
                onOpenChange(false);
                void openDirectChat(user.id);
              }}
            >
              {t("free.friend.chat")}
            </Button>
          )}
          <Button variant="primary" icon={<CalendarPlus className="size-4" />} onClick={startPlan}>
            {t("free.friend.plan")}
          </Button>
        </div>

        <SwitchRow
          label={
            <span className="flex items-center gap-1.5">
              <BellRing className="size-4" />
              {t("free.alerts.toggle")}
            </span>
          }
          hint={t("free.alerts.toggleHint", { name: nameOf({ user }) })}
          checked={alertOn}
          disabled={!alerts.query.data}
          sending={alerts.set.isPending}
          onChange={(enabled) => alerts.set.mutate({ userIds: [user.id], enabled })}
        />
      </div>
    </Dialog>
  );
}

/** 「あそぼ！」 with a few words. */
function AnswerForm({
  status,
  onSent,
}: {
  status: plans.FreeStatus;
  /** Gets the plan the server prepared for the two. */
  onSent(draft: PlanDraft | undefined): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("plans");
  const answer = useAnswerFree();
  const form = useAppForm({
    defaultValues: { message: "" },
    onSubmit: ({ value }) =>
      answer.mutateAsync({ status, message: value.message }).then(
        (response) => {
          onSent(response.planDraft);
          say(PLANS_ANSWERS, "free.sent", { name: nameOf({ user: status.user }) });
        },
        // Said in a toast by the answer itself.
        () => undefined,
      ),
  });
  return (
    <form.AppForm>
      <form.Form>
        <FieldRow className="flex items-end gap-2">
          <form.AppField name="message" validators={{ onChange: freeAnswerRule }}>
            {(field) => (
              <field.TextField
                className="min-w-0 flex-1"
                namespace="plans"
                aria-label={t("free.friend.message")}
                placeholder={t("free.friend.messagePlaceholder")}
                maxLength={FREE_ANSWER_MAX}
              />
            )}
          </form.AppField>
          <form.SubmitButton
            variant="lime"
            className="h-12 shrink-0"
            icon={<Send className="size-4" />}
            labels={[t("free.friend.again"), t("free.asobo")]}
          >
            {status.answeredByMe ? t("free.friend.again") : t("free.asobo")}
          </form.SubmitButton>
        </FieldRow>
      </form.Form>
    </form.AppForm>
  );
}

/** Where they are free, by the name they gave it; a rough area opens on the map. */
function FreeArea({ status }: { status: plans.FreeStatus }) {
  const { t } = useTranslation(["plans", "map"]);
  const path = freeAreaPath(status);
  const words = status.areaName || (path && t("map:actions.showOnMap"));
  if (!words) return null;
  const line = "mt-0.5 flex items-start gap-1 text-sm font-bold text-ink-soft";
  const inside = (
    <>
      <MapPin className="mt-0.5 size-4 shrink-0" />
      <span className="min-w-0 wrap-anywhere">{words}</span>
    </>
  );
  return path ? (
    <Link {...linkTo(path)} className={cn(line, "underline decoration-2 underline-offset-2")}>
      {inside}
    </Link>
  ) : (
    <p className={line}>{inside}</p>
  );
}
