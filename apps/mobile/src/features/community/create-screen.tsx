import { useQueryClient } from "@tanstack/react-query";
import { community } from "@tokuly/api";
import {
  draftFields,
  draftQuestions,
  draftRules,
  draftTags,
  refreshMembership,
  storeCommunity,
} from "@tokuly/core/community";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { Page } from "#/components/page";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { CommunityFields, useCommunityForm } from "./community-fields";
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
  const form = useCommunityForm();
  const { draft } = form;
  const create = useStaffWrite(
    "new",
    (account, asked: typeof draft) =>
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
      router.replace(`/g/${made.handle}`);
    },
    {
      once: true,
      failed: (error) => {
        if (!form.refuse(error)) toast.error(errorMessage(error, { namespace: NS }));
      },
    },
  );
  return (
    <Page testID="create-community">
      <Text className="px-1 text-sm text-ink-soft">
        {t(form.limited ? "create.leadLimited" : "create.lead")}
      </Text>
      {atLimit && first && (
        <Text className="rounded-2xl bg-sun px-4 py-3 text-sm font-bold">
          {t("create.limit", { count: first.maxOwned })}
        </Text>
      )}
      <View pointerEvents={create.isPending ? "none" : "auto"} className="gap-4">
        <CommunityFields form={form} />
      </View>
      <Button
        testID="community-create-submit"
        block
        size="lg"
        loading={create.isPending}
        disabled={!form.ready || atLimit}
        onPress={() => {
          if (form.complete()) create.write(draft);
        }}
      >
        {t("create.action")}
      </Button>
    </Page>
  );
}
