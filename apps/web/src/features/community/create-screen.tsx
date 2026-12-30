import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  draftFields,
  draftQuestions,
  draftRules,
  draftTags,
  emptyDraft,
  FIELD_OF_REASON,
  refreshMembership,
  storeCommunity,
} from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { toast } from "sonner";
import { useLeaveGuard } from "#/components/leave-guard";
import { refuseFields, useAppForm } from "#/components/ui/form";
import { Notice } from "#/components/ui/notice";
import { Page } from "#/components/ui/page";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { communityClient, NS, useMyCommunities } from "./api";
import { CommunityFields } from "./community-form";

/** Starting a community: the person becomes its owner and lands on its front page. */
export function CreateCommunityScreen() {
  const { t } = useTranslation(NS);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const mine = useMyCommunities();
  const atLimit = mine.maxOwned > 0 && mine.ownedCount >= mine.maxOwned;

  const form = useAppForm({
    defaultValues: emptyDraft(),
    onSubmit: async ({ value, formApi }) => {
      try {
        const { community } = await communityClient().createCommunity({
          ...draftFields(value),
          tags: draftTags(value),
          rules: draftRules(value),
          joinQuestions: draftQuestions(value),
          iconAssetId: value.icon?.assetId ?? "",
          bannerAssetId: value.banner?.assetId ?? "",
        });
        if (!community) return;
        storeCommunity(queryClient, community);
        refreshMembership(queryClient);
        say(COMMUNITY_ANSWERS, "create.done");
        await guard.leave(() =>
          navigate({ to: "/g/$handle", params: { handle: community.handle } }),
        );
      } catch (error) {
        const text = refuseFields(formApi, error, FIELD_OF_REASON, NS);
        if (text) toast.error(text);
      }
    },
  });
  const guard = useLeaveGuard(useStore(form.store, (state) => !state.isDefaultValue));

  return (
    <Page title={t("create.title")} back="/communities">
      {guard.question}
      <p className="mb-4 px-1 text-sm leading-relaxed text-ink-soft">{t("create.lead")}</p>
      {atLimit && (
        <Notice tone="warn" className="mb-4">
          {t("create.limit", { count: mine.maxOwned })}
        </Notice>
      )}
      <form.AppForm>
        <form.Form>
          <CommunityFields form={form} current={undefined} />
          <form.SubmitButton block size="lg" className="mt-6" disabled={atLimit}>
            {t("create.action")}
          </form.SubmitButton>
        </form.Form>
      </form.AppForm>
    </Page>
  );
}
