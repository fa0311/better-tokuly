import { createFileRoute } from "@tanstack/react-router";
import { BotMemoryScreen } from "#/features/chat/bot-memory-screen";

export const Route = createFileRoute("/_app/settings/chat-ai/memory")({
  component: BotMemoryScreen,
});
