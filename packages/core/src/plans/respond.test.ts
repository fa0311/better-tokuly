import { QueryClient } from "@tanstack/query-core";
import { create, plans } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { planKeys } from "./keys";
import { answerFree, myPart, respondToPlan, rsvpChoices } from "./respond";

const { GOING, INVITED, WAITLISTED } = plans.Rsvp;
const plan = (init: { myRsvp?: plans.Rsvp; placesLeft?: number }) =>
  create(plans.PlanSchema, { id: "p1", ...init });
const t = ((key: string) => key) as never;

it("offers a full plan's place on its waitlist, except to who is in it", () => {
  const first = (given: plans.Plan) => rsvpChoices(t, given)[0]?.label;
  expect(first(plan({ placesLeft: 3 }))).toBe("rsvp.going");
  expect(first(plan({}))).toBe("rsvp.going");
  expect(first(plan({ placesLeft: 0 }))).toBe("rsvp.joinWaitlist");
  expect(first(plan({ placesLeft: 0, myRsvp: GOING }))).toBe("rsvp.going");
  expect(first(plan({ placesLeft: 0, myRsvp: WAITLISTED }))).toBe("rsvp.going");
});

it("says what else a label may become, where a plan can be full", () => {
  const others = (given: plans.Plan) => rsvpChoices(t, given).map((choice) => choice.others);
  expect(others(plan({}))).toEqual([[], [], [], []]);
  expect(others(create(plans.PlanSchema, { id: "p1", capacity: 2 }))[0]).toContain(
    "rsvp.joinWaitlist",
  );
});

it("finds the caller among a plan's people", () => {
  const given = create(plans.PlanSchema, {
    participants: [{ user: { id: "aoi" } }, { user: { id: "me" }, comment: "おくれる" }],
  });
  expect(myPart(given, "me")?.comment).toBe("おくれる");
  expect(myPart(given, "ren")).toBeUndefined();
});

describe("an answer to a plan", () => {
  function setUp(respond: () => Promise<plans.RespondToPlanResponse>) {
    const queryClient = new QueryClient();
    queryClient.setQueryData(planKeys.plan("p1"), plan({ myRsvp: INVITED }));
    queryClient.setQueryData(planKeys.split("p1"), {});
    const respondToPlan = vi.fn(respond);
    const mine = () => queryClient.getQueryData<plans.Plan>(planKeys.plan("p1"))?.myRsvp;
    return { queryClient, respondToPlan, client: { respondToPlan } as never, mine };
  }

  it("shows at once, then as the server has it, and has the shares read again", async () => {
    const {
      queryClient,
      respondToPlan: sent,
      client,
      mine,
    } = setUp(async () => {
      expect(mine()).toBe(GOING);
      return create(plans.RespondToPlanResponseSchema, {
        rsvp: WAITLISTED,
        plan: plan({ myRsvp: WAITLISTED }),
      });
    });
    await respondToPlan(queryClient, client, "p1", { rsvp: GOING, comment: " いく " });
    expect(sent).toHaveBeenCalledWith({ planId: "p1", rsvp: GOING, comment: "いく" });
    expect(mine()).toBe(WAITLISTED);
    expect(queryClient.getQueryState(planKeys.split("p1"))?.isInvalidated).toBe(true);
  });

  it("goes back when it is refused", async () => {
    const { queryClient, client, mine } = setUp(async () => {
      throw new Error("over");
    });
    await expect(respondToPlan(queryClient, client, "p1", { rsvp: GOING })).rejects.toThrow("over");
    expect(mine()).toBe(INVITED);
  });
});

it("shows あそぼ！ as sent at once and takes it back when it is refused", async () => {
  const queryClient = new QueryClient();
  const status = create(plans.FreeStatusSchema, { user: { id: "aoi" } });
  queryClient.setQueryData(planKeys.freeStatus("aoi"), status);
  const shown = () =>
    queryClient.getQueryData<plans.FreeStatus>(planKeys.freeStatus("aoi"))?.answeredByMe;
  const sent = answerFree(
    queryClient,
    {
      async answerFreeStatus() {
        expect(shown()).toBe(true);
        throw new Error("gone");
      },
    } as never,
    { status },
  );
  await expect(sent).rejects.toThrow("gone");
  expect(shown()).toBe(false);
});
