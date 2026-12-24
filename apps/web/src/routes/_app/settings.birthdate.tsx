import { createFileRoute } from "@tanstack/react-router";
import { BirthdatePage } from "#/features/settings/birthdate/birthdate-page";

export const Route = createFileRoute("/_app/settings/birthdate")({
  component: BirthdatePage,
});
