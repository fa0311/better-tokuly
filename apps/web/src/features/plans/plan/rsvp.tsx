import { useStore } from "@tanstack/react-form";
import { type community, plans } from "@tokuly/api";
import type { Slot } from "@tokuly/core/actions";
import { checkInOpen, planOffers } from "@tokuly/core/plans";
import { ANSWER_COMMENT_MAX, answerCommentRule } from "@tokuly/core/plans/rules";
import { RelationButton } from "#/components/relation-button";
import { Button } from "#/components/ui/button";
import { Card, Chip } from "#/components/ui/card";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { FieldRow } from "#/components/ui/field";
import { FitText } from "#/components/ui/fit-text";
import { useAppForm } from "#/components/ui/form";
import { SteadyText } from "#/components/ui/steady-text";
import { useJoin } from "#/features/community/join";
import { ActionIcon, useReason } from "#/features/engagement";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { planTimeZone } from "../dates";
import { useMyAnswer, useMyPart } from "./respond";

/**
 * The answer slot: the caller's answer to a plan in one tap (shown at once, confirmed by the
 * server), and a few words to go with it. Who is not a member of the community whose plan it is
 * joins it here instead.
 */
export function RsvpCard({
  plan,
  community: c,
}: {
  plan: plans.Plan;
  community: community.Community | undefined;
}) {
  const [slot] = planOffers(plan, c, { surface: "page", client: "web" }).own;
  if (c && slot?.id === "joinCommunity") return <JoinFirst community={c} slot={slot} />;
  // Put out of the community: nobody asks them.
  if (c && !slot) return null;
  return <Answer plan={plan} community={c} />;
}

/** A request on its way is its state. */
function JoinFirst({ community: c, slot }: { community: community.Community; slot: Slot }) {
  const { t } = useTranslation("community");
  const joining = useJoin(c);
  return (
    <Card>
      <p className="mb-3 font-bold">{t("plan.joinFirst")}</p>
      {joining.state === "requested" ? (
        <RelationButton
          kind="join"
          about={c.name}
          state="requested"
          onClick={joining.press}
          loading={joining.loading}
        />
      ) : (
        <Button
          icon={<ActionIcon name={slot.icon} className="size-4" />}
          loading={joining.loading}
          onClick={joining.press}
          data-testid="plan-join-community"
        >
          {t(slot.label)}
        </Button>
      )}
      {joining.dialogs}
    </Card>
  );
}

function Answer({
  plan,
  community: c,
}: {
  plan: plans.Plan;
  community: community.Community | undefined;
}) {
  const { t } = useTranslation("plans");
  const mine = useMyPart(plan);
  // The host of a plan among friends is coming; a community's may give any answer.
  const staysGoing = !plan.community && plan.myRole === plans.PlanRole.HOST;
  // A plan that is off or over keeps its card: nobody answers any more, and it says why.
  const closed = plan.status !== plans.PlanStatus.ACTIVE || plan.over;
  const answer = planOffers(plan, c, { surface: "page", client: "web" }).own;
  const reasonOf = useReason(answer);
  const refused = answer.map(reasonOf).find(Boolean);
  const answers = useMyAnswer(plan);
  const form = useAppForm({
    defaultValues: { comment: mine?.comment ?? "" },
    // The answer says itself what the server has against it (a toast).
    onSubmit: ({ value }) =>
      answers
        .giveNow({
          rsvp: plan.myRsvp === plans.Rsvp.WAITLISTED ? plans.Rsvp.GOING : plan.myRsvp,
          comment: value.comment,
        })
        .catch(() => undefined),
  });

  const current = plan.myRsvp === plans.Rsvp.WAITLISTED ? plans.Rsvp.GOING : plan.myRsvp;
  const counts: Record<number, number> = {
    [plans.Rsvp.GOING]: plan.counts?.going ?? 0,
    [plans.Rsvp.MAYBE]: plan.counts?.maybe ?? 0,
    [plans.Rsvp.DECLINED]: plan.counts?.declined ?? 0,
    [plans.Rsvp.INTERESTED]: plan.counts?.interested ?? 0,
  };
  const commentChanged = useStore(
    form.store,
    (state) => state.values.comment.trim() !== (mine?.comment ?? ""),
  );
  const places = t("rsvp.capacity", {
    count: plan.capacity,
    going: plan.counts?.going ?? 0,
    capacity: plan.capacity,
  });
  const waiting = `${places} · ${t("rsvp.waitlisted", { position: plan.myWaitlistPosition || 1 })}`;
  const answered = plan.myRsvp !== plans.Rsvp.INVITED && plan.myRsvp !== plans.Rsvp.UNSPECIFIED;

  return (
    <Card className={cn(!answered && !closed && "bg-brand-soft")}>
      <p className="text-lg font-black">{answered || closed ? t("rsvp.title") : t("rsvp.ask")}</p>
      {plan.capacity > 0 && (
        // As high from the start as with one's place in the queue: an answer moves nothing under it.
        <SteadyText others={[waiting]} className="mt-1 text-sm font-bold text-ink-soft">
          {plan.myRsvp === plans.Rsvp.WAITLISTED ? waiting : places}
        </SteadyText>
      )}
      <PlanNumbers plan={plan} className="mt-2" />
      <ChoiceGroup
        label={t("rsvp.title")}
        value={current}
        onChange={(rsvp) => answers.give({ rsvp, comment: form.state.values.comment })}
        disabled={Boolean(refused)}
        className="mt-3 grid grid-cols-4 gap-1.5 sm:gap-2"
      >
        {answers.choices.map((choice) => (
          <RsvpChoice
            key={choice.key}
            rsvp={choice.rsvp}
            tone={choice.tone}
            emoji={choice.emoji}
            count={counts[choice.rsvp] ?? 0}
            others={choice.others}
            disabled={staysGoing && choice.rsvp !== plans.Rsvp.GOING}
          >
            {choice.label}
          </RsvpChoice>
        ))}
      </ChoiceGroup>
      {refused && <p className="mt-2 text-sm font-bold text-ink-soft">{refused}</p>}
      {staysGoing && !closed && (
        <p className="mt-2 text-xs font-bold text-ink-soft">{t("rsvp.hostHint")}</p>
      )}
      <form.AppForm>
        <form.Form className="mt-3">
          <FieldRow className="flex items-end gap-2">
            <form.AppField name="comment" validators={{ onChange: answerCommentRule }}>
              {(field) => (
                <field.TextField
                  className="min-w-0 flex-1"
                  namespace="plans"
                  aria-label={t("rsvp.comment")}
                  placeholder={t("rsvp.commentPlaceholder")}
                  maxLength={ANSWER_COMMENT_MAX}
                  disabled={Boolean(refused)}
                />
              )}
            </form.AppField>
            {/* There from the start: the field is as wide before the first letter as after it. Before an answer the words go with it. */}
            <form.SubmitButton
              variant="secondary"
              className="h-12 shrink-0"
              disabled={!answered || !commentChanged || Boolean(refused)}
            >
              {t("rsvp.saveComment")}
            </form.SubmitButton>
          </FieldRow>
        </form.Form>
      </form.AppForm>
    </Card>
  );
}

/** How full a plan is and who waits, wants to know or came, as far as there is anything to say. */
export function PlanNumbers({ plan, className }: { plan: plans.Plan; className?: string }) {
  const { t } = useTranslation("plans");
  const { waitlisted = 0, attended = 0 } = plan.counts ?? {};
  const left = plan.placesLeft;
  // From the start of check-in on: the first one to check in moves nothing.
  const checksIn = attended > 0 || checkInOpen(plan, planTimeZone());
  if (left === undefined && waitlisted === 0 && !checksIn) return null;
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {left !== undefined &&
        (left > 0 ? (
          <Chip>{t("plan.placesLeft", { count: left })}</Chip>
        ) : (
          <Chip className="bg-sun text-[#17122b]">{t("plan.full")}</Chip>
        ))}
      {waitlisted > 0 && <Chip>{t("plan.waitlist", { count: waitlisted })}</Chip>}
      {checksIn && <Chip>{t("plan.attended", { count: attended })}</Chip>}
    </div>
  );
}

const ANSWER_LABEL = "col-start-1 row-start-1 w-full text-xs leading-tight sm:text-sm";

function RsvpChoice({
  rsvp,
  tone,
  emoji,
  count,
  disabled,
  others,
  children,
}: {
  rsvp: plans.Rsvp;
  tone: string;
  emoji: string;
  count: number;
  disabled: boolean;
  /** What its label may say instead while it is on screen. */
  others: readonly string[];
  children: string;
}) {
  return (
    <Choice
      value={rsvp}
      disabled={disabled}
      className={(checked) =>
        cn(
          "pressable flex min-h-20 flex-col items-center justify-center gap-0.5 rounded-2xl border-[2.5px] px-1.5 py-2 text-center font-black data-[disabled]:opacity-50",
          checked ? cn("border-ink shadow-pop", tone) : "border-line bg-surface text-ink-soft",
        )
      }
    >
      <span className="text-2xl" aria-hidden>
        {emoji}
      </span>
      <span className="grid w-full grid-cols-1 items-center">
        <FitText as="span" wraps smallest={9} className={ANSWER_LABEL}>
          {children}
        </FitText>
        {/* What it says once it is pressed has its room: the answers are as high before it as after. */}
        {others
          .filter((other) => other !== children)
          .map((other) => (
            <span
              key={other}
              className="invisible col-start-1 row-start-1 grid grid-cols-1"
              aria-hidden
            >
              <FitText as="span" wraps smallest={9} className={ANSWER_LABEL}>
                {other}
              </FitText>
            </span>
          ))}
      </span>
      <span className="text-xs opacity-70">{count}</span>
    </Choice>
  );
}
