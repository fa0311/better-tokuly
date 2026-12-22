import { useQuery } from "@tanstack/react-query";
import { create, identity } from "@tokuly/api";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { ListSkeleton, LoadFailed, Page } from "#/components/page";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { adoptMe } from "../data";
import { AboutPart } from "./about-part";
import { CardsPart } from "./cards-part";
import { LinksPart } from "./links-part";
import { OshiPart } from "./oshi-part";
import { NS } from "./shared";
import { SongPart } from "./song-part";
import { TagsPart } from "./tags-part";

/**
 * `/settings/profile-book`: the プロフ帳, each part saved on its own with who sees it. The account
 * is read again first: a list is saved as a whole, so editing the one this device remembers would
 * undo what another device did since.
 */
export function ProfileBookScreen() {
  const { t } = useTranslation(NS);
  const me = useMe();
  const fresh = useQuery({
    queryKey: ["identity", "profile-book"],
    queryFn: async () => {
      const read = await asAccount(async (account) => {
        const { me: now } = await account.api.service(identity.AccountService).getMe({});
        return adoptMe(account, now);
      });
      return read ?? false;
    },
    gcTime: 0,
    staleTime: Number.POSITIVE_INFINITY,
  });
  const extras = me?.extras ?? create(identity.ProfileExtrasSchema);
  return (
    <Page testID="profile-book">
      <Text className="px-1 text-sm leading-relaxed text-ink-soft">
        {t("lead")}
        {me?.publicPostingLimited ? ` ${t("limited")}` : ""}
      </Text>
      {fresh.isPending ? (
        <ListSkeleton rows={6} />
      ) : fresh.isError ? (
        <LoadFailed
          testID="profile-book-failed"
          namespace={NS}
          error={fresh.error}
          retry={() => void fresh.refetch()}
        />
      ) : (
        <>
          <AboutPart extras={extras} />
          <CardsPart extras={extras} />
          <OshiPart extras={extras} />
          <TagsPart extras={extras} />
          <LinksPart extras={extras} />
          <SongPart extras={extras} />
        </>
      )}
    </Page>
  );
}
