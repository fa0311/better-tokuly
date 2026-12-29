import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { community } from "@tokuly/api";
import {
  type CommunityDraft,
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
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { SentFields, showRefusal, useAppForm } from "#/components/form";
import { useUnsavedGuard } from "#/components/leave-guard";
import { Page } from "#/components/page";
import { say } from "#/lib/say";
import { CommunityFields, useCommunityArt } from "./community-fields";
import { NS, useMyCommunities } from "./data";
import { useStaffWrite } from "./manage/write";

/**
 * `/new-community`: starting a community, with the fields its settings have (`CommunityFields`).
 * The person becomes its owner and lands on its page.
 */
export function CreateCommunityScreen() {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const first = useMyCommunities().data?.pages[0];
  const atLimit = first !== undefined && first.maxOwned > 0 && first.ownedCount >= first.maxOwned;
  const pictures = useCommunityArt();
  const create = useStaffWrite(
    "new",
    (account, asked: CommunityDraft) =>
      account.api.service(community.CommunityService).createCommunity({
        ...draftFields(asked),
        tags: draftTags(asked),
        rules: draftRules(asked),
        joinQuestions:
          asked.visibility === community.CommunityVisibility.RESTRICTED
            ? draftQuestions(asked)
            : [],
        iconAssetId: asked.icon?.assetId ?? "",
        bannerAssetId: asked.banner?.assetId ?? "",
      }),
    ({ community: made }) => {
      if (!made) return;
      storeCommunity(queryClient, made);
      refreshMembership(queryClient);
      say(COMMUNITY_ANSWERS, "create.done");
      guard.leave(() => router.replace(`/g/${made.handle}`));
    },
  );
  const form = useAppForm({
    defaultValues: emptyDraft(),
    onSubmit: async ({ value, formApi }) => {
      try {
        await create.send(value);
      } catch (error) {
        showRefusal(formApi, error, FIELD_OF_REASON, NS);
      }
    },
  });
  const changed = useStore(form.store, (state) => !state.isDefaultValue);
  const guard = useUnsavedGuard(changed);
  return (
    <Page testID="create-community">
      <Text className="px-1 text-sm text-ink-soft">{t("create.lead")}</Text>
      {atLimit && first && (
        <Text className="rounded-2xl bg-sun px-4 py-3 text-sm font-bold">
          {t("create.limit", { count: first.maxOwned })}
        </Text>
      )}
      <SentFields sending={create.isPending}>
        <CommunityFields form={form} pictures={pictures} />
      </SentFields>
      <form.AppForm>
        <form.SubmitButton
          testID="community-create-submit"
          block
          size="lg"
          disabled={atLimit || pictures.uploading}
        >
          {t("create.action")}
        </form.SubmitButton>
      </form.AppForm>
    </Page>
  );
}
