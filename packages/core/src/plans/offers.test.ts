import { create, plans } from "@tokuly/api";
import { expect, it } from "vitest";
import { planOffers } from "./offers";

it("offers the way to a plan only where it has a place", () => {
  const actions = (init: Parameters<typeof create<typeof plans.PlanSchema>>[1]) => {
    const plan = create(plans.PlanSchema, {
      id: "p1",
      status: plans.PlanStatus.ACTIVE,
      myRole: plans.PlanRole.GUEST,
      ...init,
    });
    const { front, more, own } = planOffers(plan, undefined, { surface: "page", client: "web" });
    return [...front, ...more, ...own].map(({ id }) => id);
  };
  const placed = actions({ place: { name: "カラオケ", location: { lat: 35.6, lng: 139.7 } } });
  expect(placed).toContain("wayThere");
  expect(actions({})).not.toContain("wayThere");
  expect(actions({})).toContain("join");
});
