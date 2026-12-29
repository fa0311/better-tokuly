import { useStore } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type common, quest, toDate } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { isHiddenSecret, questKeys } from "@tokuly/core/quest";
import { badgeReasonRule } from "@tokuly/core/quest/rules";
import { requiredRule } from "@tokuly/core/text-rules";
import { useState } from "react";
import { toast } from "sonner";
import { UserRow, useHandleOf } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { FieldRow } from "#/components/ui/field";
import { refuseField, showRefusal, useAppForm } from "#/components/ui/form";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { useStaffAccess } from "#/features/admin";
import { profileClient } from "#/lib/api";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { questAdminClient, useBadgeCatalog, useLocalized } from "./api";
import { useBadgeName } from "./parts";

/**
 * `/quest/admin` (admins only): giving a player a badge by hand — event
 * prizes, the special family — taking one back, and the record of both.
 * Every call needs a reason and is recorded whether or not it changed
 * anything.
 */
export function QuestAdminScreen() {
  const { t } = useTranslation("quest");
  const access = useStaffAccess();
  return (
    <Page title={t("admin.title")} back="/admin">
      {access.admin ? <AdminTools /> : <EmptyState emoji="🔒" title={t("admin.forbidden")} />}
    </Page>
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
    <div className="flex flex-col gap-7">
      <section aria-label={t("admin.give")}>
        <Heading>{t("admin.give")}</Heading>
        <p className="mt-1 text-sm text-ink-soft">{t("admin.giveHint")}</p>

        <find.AppForm>
          <find.Form className="mt-4">
            <FieldRow>
              <find.AppField
                name="handle"
                validators={{ onChange: requiredRule("USER_NOT_FOUND") }}
              >
                {(field) => (
                  <field.TextField
                    className="min-w-0 flex-1"
                    namespace="quest"
                    label={t("admin.player")}
                    placeholder="@handle"
                    autoCapitalize="none"
                    autoCorrect="off"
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
      </section>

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
    <section aria-label={t("admin.log")}>
      <Heading action={player ? handleOf({ user: player }) : t("admin.logAll")}>
        {t("admin.log")}
      </Heading>
      {notRead(query) || !data ? (
        <NotRead query={query} namespace="quest" loading={<Skeleton className="mt-3 h-24" />} />
      ) : data.length === 0 ? (
        <p className="mt-2 text-sm font-bold text-ink-soft">{t("admin.logEmpty")}</p>
      ) : (
        <ul className="sticker mt-3 divide-y-2 divide-line rounded-card bg-surface px-4">
          {data.map((action) => {
            const awarded = action.kind === quest.BadgeActionKind.AWARDED;
            return (
              <li key={action.id} className="py-3 text-sm">
                <p className="flex flex-wrap items-center gap-x-2 font-bold">
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-black",
                      awarded ? "bg-lime text-[#17122b]" : "bg-danger text-white",
                    )}
                  >
                    {t(awarded ? "admin.kindAwarded" : "admin.kindRevoked")}
                  </span>
                  <code className="font-mono">{action.badgeKey}</code>
                  {!action.changed && (
                    <span className="text-ink-faint">{t("admin.unchanged")}</span>
                  )}
                </p>
                <p className="mt-1 break-words whitespace-pre-wrap">{action.reason}</p>
                <p className="mt-1 text-xs break-all text-ink-faint">
                  {formatDate(i18n.language, toDate(action.createdAt), "dateTimeSeconds")} ·{" "}
                  {t("admin.logPlayer", { id: action.userId })} ·{" "}
                  {action.staffId
                    ? t("admin.logStaff", { id: action.staffId })
                    : t("admin.logStaffGone")}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
