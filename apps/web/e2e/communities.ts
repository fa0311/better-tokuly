import type { APIRequestContext } from "@playwright/test";
import { type Account, rpc } from "./support";

// Communities arranged through the API: the community spec and the screenshot world.

const COMMUNITY = "tokuly.community.v1.CommunityService";
const BOARD = "tokuly.community.v1.CommunityBoardService";

export interface Community {
  id: string;
  handle: string;
  name: string;
}
export interface Thread {
  id: string;
  shortId: string;
  title: string;
  poll?: { options: { id: string; text: string }[] };
}

export const unique = () =>
  `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 6)}`;

/** A community owned by `owner`, created through the API. */
export async function createCommunity(
  request: APIRequestContext,
  owner: Account,
  options: { visibility?: "PUBLIC" | "RESTRICTED" | "HIDDEN"; joinQuestions?: string[] } = {},
): Promise<Community> {
  const suffix = unique();
  const { community } = await rpc<{ community: Community }>(
    request,
    `${COMMUNITY}/CreateCommunity`,
    {
      name: `テスト部 ${suffix}`,
      handle: `e2e_${suffix}`,
      description: "ブラウザテスト用のコミュニティ",
      category: "COMMUNITY_CATEGORY_CLUB",
      visibility: `COMMUNITY_VISIBILITY_${options.visibility ?? "PUBLIC"}`,
      joinQuestions: options.joinQuestions ?? [],
    },
    owner,
  );
  return community;
}

export async function inviteCode(
  request: APIRequestContext,
  community: Community,
  as: Account,
): Promise<string> {
  const { invite } = await rpc<{ invite: { code: string } }>(
    request,
    `${COMMUNITY}/CreateInvite`,
    { communityId: community.id },
    as,
  );
  return invite.code;
}

/** Makes `account` a member (by invite, so it works for every visibility). */
export async function join(
  request: APIRequestContext,
  community: Community,
  owner: Account,
  account: Account,
): Promise<void> {
  const code = await inviteCode(request, community, owner);
  await rpc(request, `${COMMUNITY}/JoinCommunity`, { inviteCode: code }, account);
}

export async function firstChannelId(
  request: APIRequestContext,
  community: Community,
  as: Account,
): Promise<string> {
  const { channels } = await rpc<{ channels: { id: string }[] }>(
    request,
    `${BOARD}/ListChannels`,
    { communityId: community.id },
    as,
  );
  return channels[0]?.id ?? "";
}

export async function createThread(
  request: APIRequestContext,
  channelId: string,
  as: Account,
  title: string,
  body = "本文です",
): Promise<Thread> {
  const { thread } = await rpc<{ thread: Thread }>(
    request,
    `${BOARD}/CreateThread`,
    { channelId, title, body },
    as,
  );
  return thread;
}
