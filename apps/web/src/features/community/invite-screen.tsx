import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { community } from "@tokuly/api";
import {
  categoryOf,
  communityQueries,
  imageUrl,
  inviteHref,
  refreshMembership,
  storeCommunity,
} from "@tokuly/core/community";
import { INVITES_ANSWERS } from "@tokuly/core/invites";
import { toast } from "sonner";
import { Chip } from "#/components/ui/card";
import { EmojiText } from "#/features/emoji";
import { InviteLanding, type InviteStanding } from "#/features/invites";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useSessionStatus } from "#/stores/session";
import { communityClient, NS } from "./api";
import { CommunityIcon, MemberCount, VisibilityChip } from "./parts";

const S = community.MembershipStatus;

/** `/join/<code>`: the landing page (`#/features/invites`) of an invite to a community. */
export function InviteScreen({ code }: { code: string }) {
  const { t } = useTranslation(NS);
  const status = useSessionStatus();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const preview = useQuery({
    ...communityQueries.invitePreview(communityClient, code),
    // The preview names the viewer's own standing once they are signed in.
    enabled: status !== "unknown",
  });
  const open = (handle: string) => void navigate({ to: "/g/$handle", params: { handle } });
  const join = useMutation({
    mutationFn: () => communityClient().joinCommunity({ inviteCode: code }),
    onSuccess: ({ community: joined }) => {
      if (joined) storeCommunity(queryClient, joined);
      refreshMembership(queryClient, joined?.id);
      say(INVITES_ANSWERS, "landing.welcome");
      if (joined) open(joined.handle);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });

  const standing = (c: community.Community): InviteStanding => {
    if (c.viewer?.status === S.MEMBER)
      return { is: "in", open: () => open(c.handle), label: t("invite.open") };
    if (c.viewer?.status === S.BANNED) return { is: "out", says: t("ban.you") };
    return { is: "welcome", join: () => join.mutate(), joining: join.isPending };
  };
  const c = preview.data?.community;
  const inviter = preview.data?.inviter;
  const banner = imageUrl(c?.banner, 640);
  return (
    <InviteLanding
      query={preview}
      namespace={NS}
      outside={{ here: inviteHref(code) }}
      invitation={
        c && {
          cover: (
            <div
              className="h-28 bg-brand-soft bg-cover bg-center"
              style={banner ? { backgroundImage: `url("${banner}")` } : undefined}
            />
          ),
          picture: <CommunityIcon community={c} size="lg" />,
          name: c.name,
          inviter: inviter && { user: inviter },
          facts: (
            <>
              <Chip>
                <span aria-hidden>{categoryOf(c.category).emoji}</span>
                {t(`category.${categoryOf(c.category).key}`)}
              </Chip>
              {c.visibility !== community.CommunityVisibility.PUBLIC && (
                <VisibilityChip visibility={c.visibility} />
              )}
              <MemberCount count={c.memberCount} />
            </>
          ),
          about: (c.description || c.rules.length > 0) && (
            <>
              {c.description && (
                <p className="mt-1 whitespace-pre-wrap break-words leading-relaxed">
                  <EmojiText text={c.description} />
                </p>
              )}
              {c.rules.length > 0 && (
                <ol className="mt-4 flex list-decimal flex-col gap-1 pl-5 text-sm text-ink-soft">
                  {c.rules.map((rule, index) => (
                    <li key={index} className="break-words">
                      <EmojiText text={rule.title} />
                    </li>
                  ))}
                </ol>
              )}
            </>
          ),
          standing: standing(c),
        }
      }
    />
  );
}
