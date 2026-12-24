import { createFileRoute } from "@tanstack/react-router";
import { VlogCaptureScreen } from "#/features/moments/vlog-capture";

export const Route = createFileRoute("/_app/vlog/new")({ component: VlogCaptureScreen });
