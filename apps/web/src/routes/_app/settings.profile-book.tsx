import { createFileRoute, redirect } from "@tanstack/react-router";

/** The プロフ帳 is a part of the one profile editor. */
export const Route = createFileRoute("/_app/settings/profile-book")({
  beforeLoad: () => {
    throw redirect({ to: "/settings/profile", hash: "profile-book", replace: true });
  },
});
