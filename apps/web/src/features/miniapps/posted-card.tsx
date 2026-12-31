import type { common } from "@tokuly/api";
import { Suspense } from "react";
import { onDemand } from "#/components/on-demand";
import { CardFace } from "./card-face";
import type { MiniAppCardProps } from "./link-card";

// What opens a mini app loads with the first card shown.
const OpenableCard = onDemand(
  () => import("./link-card").then((module) => module.OpenableCard),
  "nothing",
);

/** A mini app's card a message or a post is (`common.MiniAppCard`), in place of its text. */
export function PostedMiniAppCard(props: { card: common.MiniAppCard } & MiniAppCardProps) {
  return (
    <Suspense
      fallback={
        <CardFace card={props.card} state="reading" tone={props.tone} className={props.className} />
      }
    >
      <OpenableCard {...props} />
    </Suspense>
  );
}
