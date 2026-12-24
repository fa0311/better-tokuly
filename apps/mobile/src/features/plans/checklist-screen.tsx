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
  planKeys,
  withMyChange,
} from "@tokuly/core/plans";
import {
  CHECKLIST_FIELD_OF_REASON,
  CHECKLIST_TEXT_MAX,
  checklistTextRule,
} from "@tokuly/core/plans/rules";
import { Check, Hand, MoreHorizontal, Plus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { showRefusal, useAppForm } from "#/components/form";
import { IconButton } from "#/components/icon-button";
import { UserFace, UserName } from "#/components/identity";
import { LoadFailed, Page, Spinner } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { Tabs } from "#/components/tabs";
import { FieldRow } from "#/components/text-field";
import { useMe } from "#/features/session/store";
import { notThere } from "#/lib/errors";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { asViewer, showPlanError } from "./actions";
import { usePlan } from "./data";
import { PlanMissing } from "./parts";

/**
 * 持ち物 and やること of a plan, as on the web: what to bring and what to do,
 * who takes care of each item, and what is done. Ticks and claims show at
 * once; whoever is going (or hosts) can add, tick and take items on.
 */
export function PlanChecklistScreen({ planId }: { planId: string }) {
  const { data: plan, isPending, isError, error, refetch, isLoadingError } = usePlan(planId);
  if (isPending) return <Spinner />;
  // A read that failed is not "not found": it says so and can be tried again.
  if (isLoadingError && !notThere(error))
    return <LoadFailed error={error} retry={() => void refetch()} />;
  if ((isError && notThere(error)) || !plan) return <PlanMissing />;
  return <Checklist plan={plan} />;
}

function Checklist({ plan }: { plan: plans.Plan }) {
  const { t } = useTranslation(["plans", "mobile"]);
  const { colors } = useTheme();
  const me = useMe();
  const myId = me?.user?.id ?? "";
  const queryClient = useQueryClient();
  const [kind, setKind] = useState<ChecklistKindKey>("bring");
  const [menuFor, setMenuFor] = useState<plans.ChecklistItem>();
  const [editing, setEditing] = useState<plans.ChecklistItem>();
  const allowed = canWork(plan);
  const people = new Map(
    plan.participants.map((participant) => [participant.user?.id ?? "", participant.user]),
  );

  const patch = (item: plans.ChecklistItem | undefined, removedId = "") =>
    queryClient.setQueryData<plans.Plan | null>(
      planKeys.plan(plan.id),
      (current) =>
        current && { ...current, checklist: mergeChecklist(current.checklist, item, removedId) },
    );
  const readAgain = () => void queryClient.invalidateQueries({ queryKey: planKeys.plan(plan.id) });
  const onError = (error: unknown) => {
    showPlanError(error);
    readAgain();
  };

  const add = useMutation({
    mutationFn: (text: string) =>
      asViewer((service) =>
        service.addChecklistItem({
          planId: plan.id,
          kind: CHECKLIST_KINDS[kind],
          text: text.trim(),
        }),
      ),
    onSuccess: (response) => response && patch(response.item),
    onError: readAgain,
  });
  const form = useAppForm({
    defaultValues: { text: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        if (await add.mutateAsync(value.text)) formApi.reset();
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
    }) => asViewer((service) => service.updateChecklistItem({ itemId: item.id, ...change })),
    onMutate: ({ item, claimed, done }) => {
      if (done !== undefined || claimed !== undefined)
        patch(withMyChange(item, { done, claimed }, myId));
    },
    onSuccess: (response) => response && patch(response.item),
    onError,
  });
  const remove = useMutation({
    mutationFn: (item: plans.ChecklistItem) =>
      asViewer((service) => service.removeChecklistItem({ itemId: item.id })),
    onMutate: (item) => patch(undefined, item.id),
    onError,
  });

  const items = checklistItems(plan, kind);
  const actions = (item: plans.ChecklistItem): SheetAction[] =>
    checklistActions(plan, item, myId).map((action) => {
      switch (action) {
        case "release":
          return {
            key: "release",
            label: t("plans:checklist.release"),
            onPress: () => update.mutate({ item, claimed: false }),
          };
        case "edit":
          return {
            key: "edit",
            label: t("plans:checklist.edit"),
            onPress: () => setEditing(item),
          };
        case "move":
          return {
            key: "move",
            label:
              item.kind === plans.ChecklistKind.TODO
                ? t("plans:checklist.toBring")
                : t("plans:checklist.toTodo"),
            onPress: () => update.mutate({ item, kind: otherChecklistKind(item.kind) }),
          };
        default:
          return {
            key: "delete",
            label: t("plans:checklist.delete"),
            destructive: true,
            onPress: () => remove.mutate(item),
          };
      }
    });

  return (
    <Page testID="checklist-screen">
      <Tabs<ChecklistKindKey>
        testID="checklist-kind"
        value={kind}
        onChange={setKind}
        items={[
          {
            value: "bring",
            label: t("plans:checklist.bring"),
            badge: openItemCount(plan, "bring"),
          },
          { value: "todo", label: t("plans:checklist.todo"), badge: openItemCount(plan, "todo") },
        ]}
      />

      <View className="overflow-hidden rounded-card bg-surface">
        {items.length === 0 ? (
          <Text className="px-4 py-8 text-center text-sm font-bold text-ink-soft">
            {kind === "bring" ? t("plans:checklist.emptyBring") : t("plans:checklist.emptyTodo")}
          </Text>
        ) : (
          items.map((item) => {
            const claimer = item.claimedByUserId ? people.get(item.claimedByUserId) : undefined;
            const hasMenu = checklistActions(plan, item, myId).length > 0;
            return (
              <View
                key={item.id}
                testID={`checklist-item-${item.id}`}
                className="min-h-14 flex-row items-center gap-3 border-b border-line px-3 py-2"
              >
                <Pressable
                  testID={`checklist-tick-${item.id}`}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: item.done, disabled: !allowed }}
                  accessibilityLabel={t("plans:checklist.tick", { text: item.text })}
                  disabled={!allowed}
                  onPress={() => update.mutate({ item, done: !item.done })}
                  hitSlop={6}
                  className={`size-8 items-center justify-center rounded-xl border-[2.5px] ${
                    item.done ? "border-ink bg-lime" : "border-ink-faint bg-surface"
                  } ${allowed ? "" : "opacity-60"}`}
                >
                  {item.done && <Check size={18} strokeWidth={3.5} color={INK_ON_BRIGHT} />}
                </Pressable>
                <Text
                  className={`flex-1 text-base font-bold ${
                    item.done ? "text-ink-faint line-through" : "text-ink"
                  }`}
                >
                  {item.text}
                </Text>
                {claimer ? (
                  <View className="max-w-28 flex-row items-center gap-1.5 rounded-full bg-surface-2 py-1 pr-2.5 pl-1">
                    <UserFace user={claimer} size="xs" />
                    {item.claimedByUserId === myId ? (
                      <Text numberOfLines={1} className="shrink text-xs font-black text-ink">
                        {t("plans:checklist.mine")}
                      </Text>
                    ) : (
                      <UserName user={claimer} size="xs" />
                    )}
                  </View>
                ) : (
                  allowed &&
                  !item.done && (
                    <Button
                      testID={`checklist-claim-${item.id}`}
                      variant="secondary"
                      size="sm"
                      icon={<Hand size={14} color={colors.ink} />}
                      onPress={() => update.mutate({ item, claimed: true })}
                    >
                      {kind === "bring"
                        ? t("plans:checklist.claimBring")
                        : t("plans:checklist.claimTodo")}
                    </Button>
                  )
                )}
                {hasMenu && (
                  <IconButton
                    testID={`checklist-menu-${item.id}`}
                    label={t("plans:checklist.more", { text: item.text })}
                    icon={<MoreHorizontal size={20} color={colors["ink-soft"]} />}
                    onPress={() => setMenuFor(item)}
                  />
                )}
              </View>
            );
          })
        )}
      </View>

      {allowed ? (
        <form.AppForm>
          <FieldRow>
            <View className="flex-1">
              <form.AppField name="text" validators={{ onChange: checklistTextRule }}>
                {(field) => (
                  <field.TextField
                    sends
                    namespace="plans"
                    testID="checklist-input"
                    labelTestID="checklist-input-label"
                    label={
                      kind === "bring" ? t("plans:checklist.bring") : t("plans:checklist.todo")
                    }
                    placeholder={
                      kind === "bring"
                        ? t("plans:checklist.addBring")
                        : t("plans:checklist.addTodo")
                    }
                    maxLength={CHECKLIST_TEXT_MAX}
                    returnKeyType="done"
                  />
                )}
              </form.AppField>
            </View>
            <View>
              <form.SubmitButton
                testID="checklist-add"
                accessibilityLabel={t("plans:checklist.add")}
                disabled={!typed}
                icon={<Plus size={18} color={colors["on-brand"]} />}
              >
                {t("plans:checklist.add")}
              </form.SubmitButton>
            </View>
          </FieldRow>
        </form.AppForm>
      ) : (
        plan.status === plans.PlanStatus.ACTIVE && (
          <Text testID="checklist-going-only" className="px-1 text-xs font-bold text-ink-faint">
            {t("plans:checklist.goingOnly")}
          </Text>
        )
      )}

      <ActionSheet
        visible={Boolean(menuFor)}
        title={menuFor?.text ?? t("mobile:plans.itemMenu")}
        actions={menuFor ? actions(menuFor) : []}
        onClose={() => setMenuFor(undefined)}
      />
      <Sheet
        visible={Boolean(editing)}
        onClose={() => setEditing(undefined)}
        testID="checklist-edit-sheet"
      >
        {editing && (
          <EditForm item={editing} onSaved={patch} onDone={() => setEditing(undefined)} />
        )}
      </Sheet>
    </Page>
  );
}

/** The words of one item. */
function EditForm({
  item,
  onSaved,
  onDone,
}: {
  item: plans.ChecklistItem;
  onSaved(item: plans.ChecklistItem | undefined): void;
  onDone(): void;
}) {
  const { t } = useTranslation("plans");
  const save = useMutation({
    mutationFn: (text: string) =>
      asViewer((service) => service.updateChecklistItem({ itemId: item.id, text: text.trim() })),
    onSuccess: (response) => {
      if (!response) return;
      onSaved(response.item);
      onDone();
    },
  });
  const form = useAppForm({
    defaultValues: { text: item.text },
    onSubmit: async ({ value, formApi }) => {
      try {
        await save.mutateAsync(value.text);
      } catch (error) {
        showRefusal(formApi, error, CHECKLIST_FIELD_OF_REASON, "plans");
      }
    },
  });
  return (
    <View className="gap-4 px-2 pb-2">
      <form.AppField name="text" validators={{ onChange: checklistTextRule }}>
        {(field) => (
          <field.TextField
            namespace="plans"
            testID="checklist-edit-input"
            label={t("checklist.edit")}
            maxLength={CHECKLIST_TEXT_MAX}
          />
        )}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton testID="checklist-edit-save" block>
          {t("checklist.save")}
        </form.SubmitButton>
      </form.AppForm>
    </View>
  );
}
