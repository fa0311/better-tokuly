import { createFileRoute, redirect } from "@tanstack/react-router";

/** Where 瞬間の一年 was: it is a chapter of the year's recap. */
export const Route = createFileRoute("/_app/moments/year")({
  beforeLoad: () => {
    throw redirect({
      to: "/recap",
      search: { p: new Date().getFullYear(), chapter: "moments" },
      replace: true,
    });
  },
});
