import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, notes, social } from "@tokuly/api";
import { notesKeys, type TimelineData } from "@tokuly/core/notes";
import { unblockUser } from "#/features/settings/data";
import { testQueryClient } from "#/testing/query";
import { FollowButton } from "../relation";

/** How many replies the server counts for the viewer now, and what following answers. */
let mockReplies = 1n;
let mockState = 0;
const mockService = {
  follow: async () => ({ state: mockState }),
  unblockUser: async () => ({}),
  batchGetNotes: jest.fn(async ({ noteIds }: { noteIds: string[] }) => ({
    notes: noteIds.map((id) => mockNote(id, mockReplies)),
  })),
};
function mockNote(id: string, replyCount: bigint) {
  return create(notes.NoteSchema, { id, counters: { noteId: id, replyCount } });
}
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/lib/api", () => ({
  api: () => ({ service: () => mockService }),
  apiWith: jest.fn(),
  authClient: jest.fn(),
}));
jest.mock("#/features/session/account", () => ({
  currentAccount: () => ({ sessionId: "main", userId: "me", api: { service: () => mockService } }),
  isActive: () => true,
}));

const home = notesKeys.timeline({ kind: "home" });

/** A phone with a note by somebody else on its timeline: one reply, as many as the viewer may see. */
function phone() {
  const queryClient = testQueryClient();
  queryClient.setQueryData<TimelineData>(home, {
    pages: [
      {
        entries: [create(notes.TimelineEntrySchema, { note: mockNote("n", 1n) })],
        nextCursor: "",
      },
    ],
    pageParams: [""],
  });
  mockReplies = 2n;
  return queryClient;
}

const replies = (queryClient: ReturnType<typeof phone>) =>
  queryClient.getQueryData<TimelineData>(home)?.pages[0]?.entries[0]?.note?.counters?.replyCount;

async function follow(queryClient: ReturnType<typeof phone>, state: social.FollowState) {
  mockState = state;
  await render(
    <QueryClientProvider client={queryClient}>
      <FollowButton
        user={create(common.UserSummarySchema, { id: "aoi", handle: "aoi" })}
        relation={create(social.FollowRelationSchema, { following: social.FollowState.NONE })}
      />
    </QueryClientProvider>,
  );
  await act(async () => fireEvent.press(screen.getByTestId("follow-button")));
}

beforeEach(() => jest.clearAllMocks());

describe("the numbers of a note on the timeline", () => {
  it("are read again after the viewer follows somebody", async () => {
    const queryClient = phone();
    await follow(queryClient, social.FollowState.FOLLOWING);
    await waitFor(() => expect(replies(queryClient)).toBe(2n));
  });

  it("are left alone while the follow waits for an answer", async () => {
    const queryClient = phone();
    await follow(queryClient, social.FollowState.REQUESTED);
    await waitFor(() => expect(screen.getByTestId("follow-button")).toHaveAccessibleName("申請中"));
    expect(mockService.batchGetNotes).not.toHaveBeenCalled();
  });

  it("are read again after an unblock", async () => {
    const queryClient = phone();
    await unblockUser(queryClient, "aoi");
    await waitFor(() => expect(replies(queryClient)).toBe(2n));
  });
});
