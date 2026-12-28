import { createFileRoute } from "@tanstack/react-router";
import { parseAssignmentsSearch } from "#/features/school/assignments-search";
import { AssignmentsScreen } from "#/features/school/exams-screen";

// `/school/assignments`: where the assignment reminders lead; `?assignment=<id>` opens one of them.
export const Route = createFileRoute("/_app/school/assignments")({
  validateSearch: parseAssignmentsSearch,
  component: AssignmentsPage,
});

function AssignmentsPage() {
  const { assignment } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <AssignmentsScreen
      linked={assignment}
      onLinkedClosed={() => void navigate({ search: {}, replace: true })}
    />
  );
}
