import { createFileRoute } from "@tanstack/react-router";
import { ControlRoomScreen } from "#/features/live/studio/control-room";

// `/studio/live/new`: going live. `/studio/live/<id>`: the control room of a stream of the caller,
// the same screen: a stream made on it carries on there with its camera running, so it has no key.
export const Route = createFileRoute("/_app/studio/live/$streamId/")({ component: ControlPage });

function ControlPage() {
  const { streamId } = Route.useParams();
  return <ControlRoomScreen streamId={streamId} />;
}
