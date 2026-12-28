/** The applications that may use the account (settings, connections, connected apps), in both apps. */
export default {
  title: "Connected apps",
  lead: "Apps that can access your account. Disconnect the ones you no longer use!",
  empty: "No connected apps",
  emptyBody: "Apps you connect with Tokuly show up here.",
  since: "Connected",
  lastUsed: "Last access",
  what: "What this app can do ({{count}})",
  revoke: "Disconnect",
  revokeTitle: "Disconnect “{{name}}”?",
  revokeBody: "The app loses access to your account at once, and its webhooks stop sending.",
  revoked: "Disconnected",
  madeBy: "Made by",
  sensitive: "Sensitive",
  includesRead: "includes reading",
  held: {
    title: "Sent on to another server (webhooks)",
    what: "What is sent ({{count}})",
    nothing: "Nothing is sent right now",
  },
  webhookStatus: { 1: "Active", 2: "Paused", 3: "Disabled" },
};
