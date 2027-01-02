import { useStore } from "@tanstack/react-form";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { federation, toDate } from "@tokuly/api";
import { policyKey } from "@tokuly/core/federation";
import { POLICY_REASON_MAX, policyReasonRule, serverHostRule } from "@tokuly/core/federation/rules";
import { formatDate, formatNumber } from "@tokuly/core/format";
import { shownName } from "@tokuly/core/hosts";
import { nextCursor } from "@tokuly/core/query";
import { useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { FormError, savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NewButton } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { SearchField } from "#/components/ui/search-field";
import { ConsolePage, Section } from "#/features/admin/console";
import { api } from "#/lib/api";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

const adminClient = () => api().service(federation.FederationAdminService);
const KEY = ["federation", "admin"] as const;

/** How often the numbers are asked for again while a suspended server is being cleared away; no event tells them. */
const CLEARING_INTERVAL_MS = 2000;

type PolicyName = "none" | "silence" | "limit" | "suspend";
const POLICIES: { name: PolicyName; value: federation.InstancePolicy }[] = [
  { name: "none", value: federation.InstancePolicy.UNSPECIFIED },
  { name: "silence", value: federation.InstancePolicy.SILENCE },
  { name: "limit", value: federation.InstancePolicy.LIMIT },
  { name: "suspend", value: federation.InstancePolicy.SUSPEND },
];
const FILTERS = ["all", "silence", "limit", "suspend"] as const;
type Filter = (typeof FILTERS)[number];

const TINT: Record<PolicyName, string> = {
  none: "bg-surface-2 text-ink-soft",
  silence: "bg-sky/50 text-ink",
  limit: "bg-lime/60 text-[#17122b]",
  suspend: "bg-danger text-[#17122b]",
};

/** `/admin/federation`: the servers federation brought here, what is decided about them, and why. */
export function ServersScreen() {
  const { t } = useTranslation("federation");
  const [deciding, setDeciding] = useState<Decision>();
  return (
    <ConsolePage
      title={t("staff.title")}
      oneColumn
      actions={
        <NewButton
          onClick={() => setDeciding({ host: "", policy: federation.InstancePolicy.SILENCE })}
        >
          {t("staff.decideNew")}
        </NewButton>
      }
    >
      <Servers deciding={deciding} onDecide={setDeciding} />
    </ConsolePage>
  );
}

function PolicyBadge({ policy }: { policy: federation.InstancePolicy }) {
  const { t } = useTranslation("federation");
  const name = policyKey(policy);
  return (
    <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-xs font-black", TINT[name])}>
      {t(`staff.policies.${name}`)}
    </span>
  );
}

/** The server the form is about; no host yet, one that is not in the list. */
interface Decision {
  host: string;
  policy: federation.InstancePolicy;
}

function Servers({
  deciding,
  onDecide: setDeciding,
}: {
  deciding: Decision | undefined;
  onDecide(decision: Decision | undefined): void;
}) {
  const { t, i18n } = useTranslation("federation");
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const policy = POLICIES.find((entry) => entry.name === filter)?.value;
  const instances = useInfiniteQuery({
    queryKey: [...KEY, "instances", filter, query.trim()],
    queryFn: ({ pageParam, signal }) =>
      adminClient().listInstances(
        {
          policy: filter === "all" ? undefined : policy,
          query: query.trim(),
          page: { cursor: pageParam, limit: 30 },
        },
        { signal },
      ),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    refetchInterval: ({ state }) =>
      state.data?.pages.some((page) =>
        page.instances.some((instance) => instance.accountsToClear !== undefined),
      )
        ? CLEARING_INTERVAL_MS
        : false,
  });
  const rows = instances.data?.pages.flatMap((page) => page.instances) ?? [];
  const when = (at: Parameters<typeof toDate>[0]) =>
    formatDate(i18n.language, toDate(at), "dateTime") ?? "";

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-ink-soft">{t("staff.lead")}</p>
      <div className="flex flex-wrap items-end gap-2">
        <ChoiceChips<Filter>
          label={t("common:choose.show")}
          value={filter}
          onChange={setFilter}
          options={FILTERS.map((name) => ({ value: name, label: t(`staff.filters.${name}`) }))}
        />
        <SearchField
          className="min-w-48 flex-1"
          placeholder={t("staff.search")}
          value={query}
          onChange={setQuery}
        />
      </div>

      <Section flush>
        {notRead(instances) ? (
          <NotRead
            query={instances}
            loading={
              <Held>
                <Skeleton className="h-40" />
              </Held>
            }
          />
        ) : rows.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-ink-soft">{t("staff.empty")}</p>
        ) : (
          <ul className="divide-y-2 divide-line">
            {rows.map((instance) => (
              <li key={instance.host} data-testid="instance">
                <Row
                  title={<span className="font-mono">{shownName(instance.host)}</span>}
                  badges={<PolicyBadge policy={instance.policy} />}
                  below={
                    <>
                      <span className="mt-0.5 text-xs text-ink-soft">
                        {t("staff.counts", {
                          accounts: instance.accountCount.toString(),
                          followers: instance.followerCount.toString(),
                          following: instance.followingCount.toString(),
                          interactions: instance.interactionCount.toString(),
                        })}
                      </span>
                      <span className="text-xs text-ink-faint">
                        {t("staff.lastSeen", { when: when(instance.lastSeenAt) })}
                      </span>
                      {instance.accountsToClear !== undefined && (
                        <span className="text-xs font-bold" data-testid="clearing">
                          {t("staff.clearing", {
                            accounts: formatNumber(i18n.language, instance.accountsToClear),
                          })}
                        </span>
                      )}
                      {instance.reason && <span className="mt-1 text-sm">{instance.reason}</span>}
                    </>
                  }
                >
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setDeciding({ host: instance.host, policy: instance.policy })}
                  >
                    {t("staff.change")}
                  </Button>
                </Row>
              </li>
            ))}
          </ul>
        )}
        <LoadMore query={instances} />
      </Section>

      <Decisions />
      {deciding && <DecideDialog initial={deciding} onClose={() => setDeciding(undefined)} />}
    </div>
  );
}

function Decisions() {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("federation");
  const actions = useInfiniteQuery({
    queryKey: [...KEY, "actions"],
    queryFn: ({ pageParam, signal }) =>
      adminClient().listInstanceActions(
        { host: "", page: { cursor: pageParam, limit: 30 } },
        { signal },
      ),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  });
  const rows = actions.data?.pages.flatMap((page) => page.actions) ?? [];
  return (
    <Section flush title={t("staff.log")}>
      {notRead(actions) ? (
        <NotRead
          query={actions}
          loading={
            <Held>
              <Skeleton className="h-24" />
            </Held>
          }
        />
      ) : rows.length === 0 ? (
        <p className="px-4 py-4 text-sm text-ink-soft">{t("staff.logEmpty")}</p>
      ) : (
        <ul className="divide-y-2 divide-line">
          {rows.map((action) => (
            <li key={action.id} className="px-4 py-2.5 text-sm" data-testid="instance-action">
              <p className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-black">{shownName(action.host)}</span>
                <PolicyBadge policy={action.policyBefore} />
                <span aria-hidden>→</span>
                <PolicyBadge policy={action.policyAfter} />
                <span className="text-xs text-ink-faint">
                  {formatDate(i18n.language, toDate(action.createdAt), "dateTime")}
                  {action.staff && ` · ${t("staff.by", { name: nameOf({ user: action.staff }) })}`}
                </span>
              </p>
              <p className="mt-0.5">{action.reason}</p>
            </li>
          ))}
        </ul>
      )}
      <LoadMore query={actions} />
    </Section>
  );
}

function DecideDialog({
  initial,
  onClose,
}: {
  initial: { host: string; policy: federation.InstancePolicy };
  onClose(): void;
}) {
  const { t } = useTranslation("federation");
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: { host: initial.host, policy: initial.policy, reason: "" },
    onSubmit: async ({ value, formApi }) => {
      const host = value.host.trim();
      try {
        await adminClient().setInstancePolicy({
          host,
          policy: value.policy,
          reason: value.reason.trim(),
        });
      } catch (error) {
        return showRefusal(
          formApi,
          error,
          { INVALID_HOST: "host", PUBLIC_SUFFIX: "host", REASON_REQUIRED: "reason" },
          "federation",
        );
      }
      toast.success(
        t("staff.saved", { host, policy: t(`staff.policies.${policyKey(value.policy)}`) }),
      );
      if (savedWhole(formApi, value)) onClose();
      await queryClient.invalidateQueries({ queryKey: KEY });
    },
  });
  const host = useStore(form.store, (state) => state.values.host);
  const suspending = useStore(
    form.store,
    (state) => state.values.policy === federation.InstancePolicy.SUSPEND,
  );
  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={t("staff.dialogTitle", { host: shownName(host) || "…" })}
        submitLabel={t("staff.save")}
        cancelLabel={false}
        danger={suspending}
      >
        {!initial.host && (
          <form.AppField name="host" validators={{ onChange: serverHostRule }}>
            {(field) => (
              <field.TextField
                kind="host"
                namespace="federation"
                label={t("staff.host")}
                placeholder="mastodon.example"
              />
            )}
          </form.AppField>
        )}
        <fieldset className="flex flex-col gap-2">
          <legend className="px-1 pb-1 text-sm font-bold">{t("staff.policy")}</legend>
          <form.AppField name="policy">
            {(field) =>
              POLICIES.map((entry) => (
                <label
                  key={entry.name}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-2xl border-2 px-3 py-2",
                    field.state.value === entry.value ? "border-ink" : "border-line",
                  )}
                >
                  <input
                    type="radio"
                    name="policy"
                    className="mt-1"
                    checked={field.state.value === entry.value}
                    onChange={() => field.handleChange(entry.value)}
                  />
                  <span>
                    <span className="block font-black">{t(`staff.policies.${entry.name}`)}</span>
                    <span className="block text-xs text-ink-soft">
                      {t(`staff.policyHints.${entry.name}`)}
                    </span>
                  </span>
                </label>
              ))
            }
          </form.AppField>
        </fieldset>
        <form.AppField name="reason" validators={{ onChange: policyReasonRule }}>
          {(field) => (
            <field.TextArea
              namespace="federation"
              label={t("staff.reason")}
              hint={t("staff.reasonHint")}
              maxLength={POLICY_REASON_MAX}
            />
          )}
        </form.AppField>

        <FormError error={suspending ? t("staff.suspendConfirm") : undefined} />
      </FormDialog>
    </form.AppForm>
  );
}
