import { useStore } from "@tanstack/react-form";
import { admin, common } from "@tokuly/api";
import {
  ACTION_REASON_MAX,
  actionReasonRule,
  STAFF_NOTE_MAX,
  staffNoteRule,
} from "@tokuly/core/admin/rules";
import { useState } from "react";
import { useNewest } from "#/components/identity";
import { useLeaveGuard } from "#/components/leave-guard";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { ConfirmDialog } from "#/components/ui/confirm";
import { useAppForm } from "#/components/ui/form";
import { SwitchRow } from "#/components/ui/switch";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { actionKey } from "../labels";
import { Section } from "../ui/console-page";
import { DurationSelect, useDurationLabel } from "../ui/duration";

/** What `ResolveCase` is asked to do. */
export interface Resolution {
  action: admin.ModerationActionKind;
  removeContent: boolean;
  reason: string;
  note: string;
  suspensionSeconds: number;
}

const ACTIONS = [
  admin.ModerationActionKind.DISMISS,
  admin.ModerationActionKind.MARK_ADULTS_ONLY,
  admin.ModerationActionKind.REMOVE_CONTENT,
  admin.ModerationActionKind.WARN,
  admin.ModerationActionKind.SUSPEND,
  admin.ModerationActionKind.BAN,
] as const;

/** A change of a birthdate that a person asked for: it is put on record, or it is not. */
const BIRTHDATE_ACTIONS = [
  admin.ModerationActionKind.CHANGE_BIRTHDATE,
  admin.ModerationActionKind.DISMISS,
] as const;

/** What can be marked as for adults only: what people post, and the packs and videos they publish. */
const MARKABLE: readonly common.SubjectType[] = [
  common.SubjectType.VIDEO,
  common.SubjectType.SHORT,
  common.SubjectType.LIVE_STREAM,
  common.SubjectType.CLIP,
  common.SubjectType.NOTE,
  common.SubjectType.STORY,
  common.SubjectType.MOMENT,
  common.SubjectType.VLOG,
  common.SubjectType.STAMP_PACK,
];

type ResolveAction = (typeof ACTIONS)[number] | (typeof BIRTHDATE_ACTIONS)[number];

const SANCTIONS: readonly ResolveAction[] = [
  admin.ModerationActionKind.WARN,
  admin.ModerationActionKind.SUSPEND,
  admin.ModerationActionKind.BAN,
];

/**
 * Closes an open case: pick what to do, say why, confirm. Actions the API
 * would refuse for this case (taking an account "down", sanctioning an owner
 * who is gone) are not offered.
 */
export function ResolvePanel({
  moderationCase,
  loading,
  onResolve,
}: {
  moderationCase: admin.ModerationCase;
  loading: boolean;
  onResolve(resolution: Resolution): void;
}) {
  const newest = useNewest();
  const { t } = useTranslation("admin");
  const durationLabel = useDurationLabel();
  const form = useAppForm({
    defaultValues: {
      action: undefined as ResolveAction | undefined,
      removeContent: false,
      seconds: 7 * 86_400,
      reason: "",
      note: "",
    },
    onSubmit: () => setConfirming(true),
  });
  const { action, removeContent, seconds } = useStore(form.store, (state) => state.values);
  const [confirming, setConfirming] = useState(false);
  const guard = useLeaveGuard(useStore(form.store, (state) => !state.isDefaultValue));

  const aboutBirthdate = moderationCase.subject?.type === common.SubjectType.BIRTHDATE_REQUEST;
  const aboutAccount = moderationCase.subject?.type === common.SubjectType.USER;
  const ownerGone = !moderationCase.subjectOwner || moderationCase.subjectOwner.deleted;
  const actions = aboutBirthdate
    ? BIRTHDATE_ACTIONS
    : ACTIONS.filter(
        (candidate) =>
          candidate !== admin.ModerationActionKind.MARK_ADULTS_ONLY ||
          MARKABLE.includes(moderationCase.subject?.type ?? common.SubjectType.UNSPECIFIED),
      );
  const unavailable = (candidate: ResolveAction): string | undefined => {
    if (candidate === admin.ModerationActionKind.REMOVE_CONTENT && aboutAccount)
      return t("moderation.resolve.accountNotRemovable");
    if (SANCTIONS.includes(candidate) && ownerGone) return t("moderation.resolve.ownerGone");
    return undefined;
  };

  const isSanction = action !== undefined && SANCTIONS.includes(action);
  const needsReason =
    action !== undefined && action !== admin.ModerationActionKind.DISMISS && !aboutBirthdate;
  // The person who asked is told why not, if the moderator says so.
  const mayGiveReason = aboutBirthdate && action === admin.ModerationActionKind.DISMISS;
  // A known picture is not shown again unless the case is dismissed.
  const mustRemove = moderationCase.urgent;
  const alsoRemoves = isSanction && (removeContent || mustRemove) && !aboutAccount;
  const removes = action === admin.ModerationActionKind.REMOVE_CONTENT || alsoRemoves;

  const labelOf = (candidate: ResolveAction) =>
    aboutBirthdate && candidate === admin.ModerationActionKind.DISMISS
      ? t("moderation.birthdate.keep")
      : t(actionKey(candidate));

  const submit = () => {
    if (action === undefined) return;
    const { reason, note } = form.state.values;
    onResolve({
      action,
      removeContent: alsoRemoves,
      reason: needsReason || mayGiveReason ? reason.trim() : "",
      note: note.trim(),
      suspensionSeconds: action === admin.ModerationActionKind.SUSPEND ? seconds : 0,
    });
    setConfirming(false);
  };

  return (
    <Section title={t("moderation.resolve.title")}>
      {guard.question}
      <form.AppForm>
        <form.Form className="flex flex-col gap-4 p-4">
          <ChoiceGroup
            label={t("moderation.resolve.title")}
            value={action}
            onChange={(next) => form.setFieldValue("action", next)}
            className="flex flex-col gap-1.5"
          >
            {actions.map((candidate) => {
              const blocked = unavailable(candidate);
              const selected = action === candidate;
              return (
                <Choice
                  key={candidate}
                  value={candidate}
                  disabled={Boolean(blocked)}
                  className={cn(
                    "flex items-start gap-3 rounded-xl border-2 px-3 py-2 text-left transition-colors data-[disabled]:opacity-50",
                    selected ? "border-brand bg-brand-soft" : "border-line hover:border-ink-faint",
                  )}
                >
                  <span
                    className={cn(
                      "mt-1 grid size-4 shrink-0 place-items-center rounded-full border-2",
                      selected ? "border-brand" : "border-ink-faint",
                    )}
                  >
                    {selected && <span className="size-2 rounded-full bg-brand" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold">{labelOf(candidate)}</span>
                    <span className="block text-xs text-ink-soft">
                      {blocked ??
                        t(
                          `moderation.${aboutBirthdate ? "birthdate" : "resolve"}.hints.${admin.ModerationActionKind[candidate]}`,
                        )}
                    </span>
                  </span>
                </Choice>
              );
            })}
          </ChoiceGroup>

          {action === admin.ModerationActionKind.SUSPEND && (
            <form.AppField name="seconds">
              {(field) => (
                <field.Control>
                  {(value: number, change) => <DurationSelect value={value} onChange={change} />}
                </field.Control>
              )}
            </form.AppField>
          )}
          {isSanction && !aboutAccount && (
            <SwitchRow
              label={t("moderation.resolve.alsoRemove")}
              hint={t(
                mustRemove
                  ? "moderation.resolve.mustRemoveHint"
                  : "moderation.resolve.alsoRemoveHint",
              )}
              checked={removeContent || mustRemove}
              disabled={mustRemove}
              onChange={(next) => form.setFieldValue("removeContent", next)}
            />
          )}
          {(needsReason || mayGiveReason) && (
            <form.AppField name="reason" validators={{ onChange: actionReasonRule(needsReason) }}>
              {(field) => (
                <field.TextArea
                  namespace="admin"
                  label={t(mayGiveReason ? "moderation.birthdate.reason" : "common.reason")}
                  hint={t(mayGiveReason ? "moderation.birthdate.reasonHint" : "common.reasonHint")}
                  maxLength={ACTION_REASON_MAX}
                />
              )}
            </form.AppField>
          )}
          {action !== undefined && (
            <form.AppField name="note" validators={{ onChange: staffNoteRule() }}>
              {(field) => (
                <field.TextArea
                  namespace="admin"
                  label={t("common.note")}
                  hint={t("common.noteHint")}
                  maxLength={STAFF_NOTE_MAX}
                />
              )}
            </form.AppField>
          )}

          <form.SubmitButton
            block
            variant={
              action === undefined ||
              action === admin.ModerationActionKind.DISMISS ||
              aboutBirthdate
                ? "primary"
                : "danger"
            }
            disabled={action === undefined || loading}
          >
            {t("moderation.resolve.submit")}
          </form.SubmitButton>
        </form.Form>
      </form.AppForm>

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t("moderation.resolve.confirmTitle")}
        confirmLabel={t("moderation.resolve.confirm")}
        danger={action !== admin.ModerationActionKind.DISMISS && !aboutBirthdate}
        loading={loading}
        onConfirm={submit}
      >
        {action !== undefined && (
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm">
            <li className="font-bold">
              {labelOf(action)}
              {action === admin.ModerationActionKind.SUSPEND && ` (${durationLabel(seconds)})`}
            </li>
            {removes && <li>{t("moderation.resolve.effects.removes")}</li>}
            {isSanction && moderationCase.subjectOwner && (
              <li>
                {t("moderation.resolve.effects.owner", {
                  handle: newest({ user: moderationCase.subjectOwner }).user?.handle ?? "",
                })}
              </li>
            )}
            {aboutBirthdate ? (
              <li>{t("moderation.birthdate.told")}</li>
            ) : (
              <li>
                {t("moderation.resolve.effects.reporters", { count: moderationCase.reportCount })}
              </li>
            )}
          </ul>
        )}
      </ConfirmDialog>
    </Section>
  );
}
