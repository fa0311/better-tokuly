/** Query keys of the decisions about the viewer. A suspended account's are apart: nobody is signed in. */
export const decisionKeys = {
  all: ["decisions"] as const,
  list: (appealToken = "") => ["decisions", "list", appealToken] as const,
  one: (id: string) => ["decisions", "one", id] as const,
};
