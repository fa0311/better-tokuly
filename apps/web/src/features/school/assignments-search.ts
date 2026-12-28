/** `/school/assignments?assignment=<id>` (an entry of the calendar) opens that assignment. */
export function parseAssignmentsSearch(search: Record<string, unknown>): { assignment?: string } {
  return typeof search.assignment === "string" && search.assignment
    ? { assignment: search.assignment }
    : {};
}
