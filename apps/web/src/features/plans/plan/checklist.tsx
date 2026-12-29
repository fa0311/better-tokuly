import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { plans } from "@tokuly/api";
import {
  CHECKLIST_KINDS,
  type ChecklistKindKey,
  canWork,
  checklistActions,
  checklistItems,
  mergeChecklist,
  openItemCount,
  otherChecklistKind,
  withMyChange,
} from "@tokuly/core/plans";
import {
  CHECKLIST_FIELD_OF_REASON,
  CHECKLIST_TEXT_MAX,
  checklistTextRule,
} from "@tokuly/core/plans/rules";
import {
  ArrowLeftRight,
  Check,
  Hand,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  Undo2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UserName, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { FieldRow } from "#/components/ui/field";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { Tabs } from "#/components/ui/tabs";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { keys, planClient } from "../api";

type Kind = ChecklistKindKey;

/**
 * 持ち物 and やること: what to bring and what to do, who takes care of each
 * item, and what is done. Ticks and claims show at once.
 */
export function Checklist({ plan }: { plan: plans.Plan }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("plans");
  const me = useMe();
  const queryClient = useQueryClient();
  const [kind, setKind] = useState<Kind>("bring");
  const [editing, setEditing] = useState<plans.ChecklistItem>();
  const allowed = canWork(plan);
  const myId = me?.user?.id ?? "";
  const people = new Map(
    plan.participants.map((participant) => [participant.user?.id ?? "", participant.user]),
  );

  const patch = (item: plans.ChecklistItem | undefined, removedId = "") =>
    queryClient.setQueryData<plans.Plan | null>(
      keys.plan(plan.id),
      (current) =>
        current && { ...current, checklist: mergeChecklist(current.checklist, item, removedId) },
    );
  const onError = (error: unknown) => {
    toast.error(errorMessage(error, { namespace: "plans" }));
    void queryClient.invalidateQueries({ queryKey: keys.plan(plan.id) });
  };

  const form = useAppForm({
    defaultValues: { text: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const { item } = await planClient().addChecklistItem({
          planId: plan.id,
          kind: CHECKLIST_KINDS[kind],
          text: value.text.trim(),
        });
        patch(item);
        formApi.reset();
      } catch (error) {
        showRefusal(formApi, error, CHECKLIST_FIELD_OF_REASON, "plans");
      }
    },
  });
  const typed = useStore(form.store, (state) => state.values.text.trim() !== "");
  const update = useMutation({
    mutationFn: ({
      item,
      ...change
    }: {
      item: plans.ChecklistItem;
      kind?: plans.ChecklistKind;
      claimed?: boolean;
      done?: boolean;
    }) => planClient().updateChecklistItem({ itemId: item.id, ...change }),
    onMutate: ({ item, claimed, done }) => {
      // Ticks and claims are drawn before the server answers.
      if (done !== undefined || claimed !== undefined)
        patch(withMyChange(item, { done, claimed }, myId));
    },
    onSuccess: (response) => patch(response.item),
    onError,
  });
  const remove = useMutation({
    mutationFn: (item: plans.ChecklistItem) =>
      planClient().removeChecklistItem({ itemId: item.id }),
    onMutate: (item) => patch(undefined, item.id),
    onError,
  });

  const items = checklistItems(plan, kind);
  const count = (which: Kind) => openItemCount(plan, which);

  const actionsFor = (item: plans.ChecklistItem): MenuAction[] =>
    checklistActions(plan, item, myId).map((action) => {
      switch (action) {
        case "release":
          return {
            label: t("checklist.release"),
            icon: <Undo2 />,
            onSelect: () => update.mutate({ item, claimed: false }),
          };
        case "edit":
          return {
            label: t("checklist.edit"),
            icon: <Pencil />,
            onSelect: () => setEditing(item),
          };
        case "move":
          return {
            label:
              item.kind === plans.ChecklistKind.TODO
                ? t("checklist.toBring")
                : t("checklist.toTodo"),
            icon: <ArrowLeftRight />,
            onSelect: () => update.mutate({ item, kind: otherChecklistKind(item.kind) }),
          };
        default:
          return {
            label: t("checklist.delete"),
            icon: <Trash2 />,
            danger: true,
            onSelect: () => remove.mutate(item),
          };
      }
    });

  return (
    <section>
      <Heading level={3} oneLine className="mb-2 px-1">
        {t("checklist.title")}
      </Heading>
      <div className="rounded-card bg-surface p-3">
        <Tabs<Kind>
          value={kind}
          onChange={setKind}
          items={[
            { value: "bring", label: t("checklist.bring"), badge: count("bring") },
            { value: "todo", label: t("checklist.todo"), badge: count("todo") },
          ]}
        />
        {items.length === 0 ? (
          <p className="px-2 py-6 text-center text-sm font-bold text-ink-soft">
            {kind === "bring" ? t("checklist.emptyBring") : t("checklist.emptyTodo")}
          </p>
        ) : (
          <ul className="mt-2 flex flex-col">
            {items.map((item) => {
              const claimer = item.claimedByUserId ? people.get(item.claimedByUserId) : undefined;
              const actions = actionsFor(item);
              return (
                <li
                  key={item.id}
                  className="flex items-center gap-2 rounded-2xl py-1.5 pr-1 pl-1"
                  data-testid="checklist-item"
                >
                  {/* biome-ignore lint/a11y/useSemanticElements: a large tick box drawn as a button. */}
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={item.done}
                    aria-label={t("checklist.tick", { text: item.text })}
                    disabled={!allowed}
                    onClick={() => update.mutate({ item, done: !item.done })}
                    className={cn(
                      "grid size-8 shrink-0 place-items-center rounded-xl border-[2.5px] transition-colors disabled:opacity-60",
                      item.done
                        ? "border-ink bg-lime text-[#17122b]"
                        : "border-ink-faint bg-surface",
                    )}
                  >
                    {item.done && <Check className="size-5" strokeWidth={3.5} />}
                  </button>
                  <span
                    className={cn(
                      "min-w-0 flex-1 font-bold break-words",
                      item.done && "text-ink-faint line-through",
                    )}
                  >
                    {item.text}
                  </span>
                  {claimer ? (
                    <span
                      className="flex shrink-0 items-center gap-1.5 rounded-full bg-surface-2 py-1 pr-2.5 pl-1 text-xs font-black"
                      title={nameOf({ user: claimer })}
                    >
                      <Avatar user={claimer} size="xs" />
                      <span className="max-w-20 truncate">
                        {item.claimedByUserId === myId ? (
                          t("checklist.mine")
                        ) : (
                          <UserName user={claimer} link={false} />
                        )}
                      </span>
                    </span>
                  ) : (
                    allowed &&
                    !item.done && (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="h-8 shrink-0 px-3 text-xs"
                        icon={<Hand className="size-3.5" />}
                        onClick={() => update.mutate({ item, claimed: true })}
                      >
                        {kind === "bring" ? t("checklist.claimBring") : t("checklist.claimTodo")}
                      </Button>
                    )
                  )}
                  {actions.length > 0 && (
                    <Menu
                      title={item.text}
                      actions={actions}
                      trigger={
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="shrink-0"
                          aria-label={t("checklist.more", { text: item.text })}
                        >
                          <MoreHorizontal className="size-5" />
                        </Button>
                      }
                    />
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {allowed ? (
          <form.AppForm>
            <form.Form className="mt-2">
              <FieldRow className="flex items-end gap-2">
                <form.AppField name="text" validators={{ onChange: checklistTextRule }}>
                  {(field) => (
                    <field.TextField
                      className="min-w-0 flex-1"
                      namespace="plans"
                      aria-label={
                        kind === "bring" ? t("checklist.addBring") : t("checklist.addTodo")
                      }
                      placeholder={
                        kind === "bring" ? t("checklist.addBring") : t("checklist.addTodo")
                      }
                      maxLength={CHECKLIST_TEXT_MAX}
                    />
                  )}
                </form.AppField>
                <form.SubmitButton
                  size="icon"
                  className="size-12 shrink-0"
                  aria-label={t("checklist.add")}
                  icon={<Plus className="size-5" />}
                  disabled={!typed}
                />
              </FieldRow>
            </form.Form>
          </form.AppForm>
        ) : (
          plan.status === plans.PlanStatus.ACTIVE && (
            <p className="mt-2 px-2 text-xs font-bold text-ink-faint">{t("checklist.goingOnly")}</p>
          )
        )}
      </div>

      <EditItemDialog item={editing} onClose={() => setEditing(undefined)} onSaved={patch} />
    </section>
  );
}

/** Changes what an item says; closed while `item` is unset. */
function EditItemDialog({
  item,
  onClose,
  onSaved,
}: {
  item: plans.ChecklistItem | undefined;
  onClose(): void;
  onSaved(item: plans.ChecklistItem | undefined): void;
}) {
  const { t } = useTranslation("plans");
  const form = useAppForm({
    defaultValues: { text: item?.text ?? "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await planClient().updateChecklistItem({
          itemId: item?.id,
          text: value.text.trim(),
        });
        onSaved(response.item);
        onClose();
      } catch (error) {
        showRefusal(formApi, error, CHECKLIST_FIELD_OF_REASON, "plans");
      }
    },
  });
  return (
    <form.AppForm>
      <FormDialog
        open={item !== undefined}
        onOpenChange={(open) => !open && onClose()}
        title={t("checklist.edit")}
        cancelLabel={false}
        submitLabel={t("checklist.save")}
      >
        <form.AppField name="text" validators={{ onChange: checklistTextRule }}>
          {(field) => (
            <field.TextField
              namespace="plans"
              aria-label={t("checklist.edit")}
              maxLength={CHECKLIST_TEXT_MAX}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}
