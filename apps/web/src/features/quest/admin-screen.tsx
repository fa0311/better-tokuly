import { useStore } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { type common, quest, toDate } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { isHiddenSecret, questKeys } from "@tokuly/core/quest";
import { badgeReasonRule } from "@tokuly/core/quest/rules";
import { requiredRule } from "@tokuly/core/text-rules";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { UserRow, useHandleOf } from "#/components/identity";
import { FieldRow } from "#/components/ui/field";
import { refuseField, showRefusal, useAppForm } from "#/components/ui/form";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { ConsolePage, Section, ToneChip } from "#/features/admin/console";
import { profileClient } from "#/lib/api";
import { useTranslation } from "#/lib/use-translation";
import { questAdminClient, useBadgeCatalog, useLocalized } from "./api";
import { useBadgeName } from "./parts";

/**
 * `/admin/badges` (admins only): giving a player a badge by hand — event
 * prizes, the special family — taking one back, and the record of both.
 * Every call needs a reason and is recorded whether or not it changed
 * anything.
 */
export function QuestAdminScreen() {
  const { t } = useTranslation("quest");
  return (
    <ConsolePage title={t("admin.title")} oneColumn>
      <AdminTools />
    </ConsolePage>
  );
}

function AdminTools() {
  const { t } = useTranslation("quest");
  const text = useLocalized();
  const badgeName = useBadgeName();
  const queryClient = useQueryClient();
  const catalog = useBadgeCatalog();
  const [player, setPlayer] = useState<common.UserSummary | null>(null);

  const find = useAppForm({
    defaultValues: { handle: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const { profile } = await profileClient().getProfile({
          by: { case: "handle", value: value.handle.trim().replace(/^@/, "") },
        });
        setPlayer(profile?.user ?? null);
        if (!profile?.user) refuseField(formApi, "handle", "USER_NOT_FOUND");
      } catch (error) {
        setPlayer(null);
        showRefusal(formApi, error, { USER_NOT_FOUND: "handle" }, "quest");
      }
    },
  });

  const give = useAppForm({
    defaultValues: { badgeKey: "", reason: "", action: "award" as "award" | "revoke" },
    onSubmit: async ({ value, formApi }) => {
      const target = {
        userId: player?.id ?? "",
        badgeKey: value.badgeKey,
        reason: value.reason.trim(),
      };
      try {
        if (value.action === "award") {
          const { awarded } = await questAdminClient().awardBadge(target);
          toast.success(t(awarded ? "admin.awarded" : "admin.alreadyOwned"));
        } else {
          const { revoked } = await questAdminClient().revokeBadge(target);
          toast.success(t(revoked ? "admin.revoked" : "admin.notOwned"));
        }
      } catch (error) {
        return showRefusal(
          formApi,
          error,
          { REASON_REQUIRED: "reason", REASON_TOO_LONG: "reason" },
          "quest",
        );
      }
      // The same badge often goes to the next person: only the reason is asked anew.
      formApi.reset({ ...value, reason: "" }, { keepDefaultValues: true });
      await queryClient.invalidateQueries({ queryKey: ["quest", "admin"] });
    },
  });
  const badgeKey = useStore(give.store, (state) => state.values.badgeKey);

  // Special badges first: they are what is given by hand. Unearned secrets have no real key here.
  const families = [...(catalog.data?.families ?? [])].sort(
    (a, b) => Number(b.key === "special") - Number(a.key === "special"),
  );
  const options = families.flatMap((family) =>
    family.badges
      .filter((badge) => !isHiddenSecret(badge))
      .map((badge) => ({
        value: badge.key,
        label: `${badge.emoji} ${badgeName(badge)} (${text(family.name)})`,
      })),
  );
  const ready = Boolean(player && badgeKey);

  return (
    <div className="flex flex-col gap-4">
      <Section title={t("admin.give")}>
        <div className="p-4">
          <p className="text-sm text-ink-soft">{t("admin.giveHint")}</p>

          <find.AppForm>
            <find.Form className="mt-4">
              <FieldRow>
                <find.AppField
                  name="handle"
                  validators={{ onChange: requiredRule("USER_NOT_FOUND") }}
                >
                  {(field) => (
                    <field.TextField
                      kind="login"
                      className="min-w-0 flex-1"
                      namespace="quest"
                      label={t("admin.player")}
                      placeholder="@handle"
                    />
                  )}
                </find.AppField>
                <find.SubmitButton variant="secondary">{t("admin.find")}</find.SubmitButton>
              </FieldRow>
            </find.Form>
          </find.AppForm>
          {player && (
            <UserRow
              user={player}
              size="sm"
              link={false}
              className="mt-3 rounded-2xl bg-surface-2 px-3 py-2"
            />
          )}

          <give.AppForm>
            <give.Form>
              <give.AppField name="badgeKey">
                {(field) => {
                  const badge = (
                    <SelectField
                      label={t("admin.badge")}
                      value={field.state.value}
                      onChange={field.handleChange}
                      disabled={catalog.isPending}
                      options={[{ value: "", label: t("admin.pickBadge") }, ...options]}
                    />
                  );
                  return (
                    <div className="mt-4">
                      {notRead(catalog) ? (
                        <NotRead query={catalog} namespace="quest" compact loading={badge} />
                      ) : (
                        badge
                      )}
                    </div>
                  );
                }}
              </give.AppField>
              <give.AppField name="reason" validators={{ onChange: badgeReasonRule }}>
                {(field) => (
                  <field.TextArea
                    className="mt-4"
                    namespace="quest"
                    label={t("admin.reason")}
                    hint={t("admin.reasonHint")}
                  />
                )}
              </give.AppField>
              <div className="mt-4 flex flex-wrap gap-2">
                <give.SubmitButton name="action" value="award" disabled={!ready}>
                  {t("admin.award")}
                </give.SubmitButton>
                <give.SubmitButton name="action" value="revoke" variant="danger" disabled={!ready}>
                  {t("admin.revoke")}
                </give.SubmitButton>
              </div>
            </give.Form>
          </give.AppForm>
        </div>
      </Section>

      <ActionLog player={player} />
    </div>
  );
}

function ActionLog({ player }: { player: common.UserSummary | null }) {
  const handleOf = useHandleOf();
  const { t, i18n } = useTranslation("quest");
  const userId = player?.id ?? "";
  const query = useQuery({
    queryKey: questKeys.admin.actions(userId),
    queryFn: async () =>
      (await questAdminClient().listBadgeActions({ userId, limit: 100 })).actions,
  });
  const data = query.data;
  return (
    <Section
      title={t("admin.log")}
      aside={
        <span className="text-xs font-bold text-ink-soft">
          {player ? handleOf({ user: player }) : t("admin.logAll")}
        </span>
      }
    >
      {notRead(query) || !data ? (
        <NotRead query={query} namespace="quest" loading={<Skeleton className="m-4 h-24" />} />
      ) : data.length === 0 ? (
        <p className="px-4 py-3 text-sm text-ink-soft">{t("admin.logEmpty")}</p>
      ) : (
        <ul className="divide-y-2 divide-line px-4">
          {data.map((action) => {
            const awarded = action.kind === quest.BadgeActionKind.AWARDED;
            return (
              <li key={action.id} className="py-3 text-sm">
                <p className="flex flex-wrap items-center gap-x-2 font-bold">
                  <ToneChip tone={awarded ? "good" : "danger"}>
                    {t(awarded ? "admin.kindAwarded" : "admin.kindRevoked")}
                  </ToneChip>
                  <code className="font-mono">{action.badgeKey}</code>
                  {!action.changed && (
                    <span className="text-ink-faint">{t("admin.unchanged")}</span>
                  )}
                </p>
                <p className="mt-1 break-words whitespace-pre-wrap">{action.reason}</p>
                <p className="mt-1 text-xs break-all text-ink-faint">
                  {formatDate(i18n.language, toDate(action.createdAt), "dateTimeSeconds")} ·{" "}
                  <AccountLink id={action.userId}>
                    {t("admin.logPlayer", { id: action.userId })}
                  </AccountLink>{" "}
                  ·{" "}
                  {action.staffId ? (
                    <AccountLink id={action.staffId}>
                      {t("admin.logStaff", { id: action.staffId })}
                    </AccountLink>
                  ) : (
                    t("admin.logStaffGone")
                  )}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </Section>
  );
}

/** The record knows the accounts by their ID alone: it leads to the account's page of the console. */
function AccountLink({ id, children }: { id: string; children: ReactNode }) {
  return (
    <Link to="/admin/users/$userId" params={{ userId: id }} className="text-brand hover:underline">
      {children}
    </Link>
  );
}
