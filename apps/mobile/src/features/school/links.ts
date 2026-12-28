import { webScreenHref } from "#/features/web/handoff";
import type { LinkTarget } from "#/seams/links";

/**
 * School opens here: today (`/school`), the study timer (where its
 * reminder and a friend's profile card lead), the assignments, where the
 * assignment reminders lead, the exams, the timetable, and the study rooms,
 * where an invitation leads, and a friend's timetable, where the card on
 * their profile leads, and the settings. The list of friends' timetables stays
 * on the web screens, signed in.
 */
export default [
  { path: /^\/school\/?$/, screen: () => "/school" },
  { path: /^\/school\/study\/?$/, screen: () => "/school/study" },
  { path: /^\/school\/settings\/?$/, screen: () => "/school/settings" },
  { path: /^\/school\/assignments\/?$/, screen: () => "/school/assignments" },
  { path: /^\/school\/exams\/?$/, screen: () => "/school/exams" },
  { path: /^\/school\/exams\/([^/?#]+)\/?$/, screen: (match) => `/school/exam?examId=${match[1]}` },
  { path: /^\/school\/timetable\/?$/, screen: () => "/school/timetable" },
  {
    path: /^\/school\/timetable\/([^/?#]+)\/?$/,
    screen: (match) => `/school/friend?userId=${match[1]}`,
  },
  { path: /^\/school\/rooms\/?$/, screen: () => "/school/rooms" },
  { path: /^\/school\/rooms\/([^/?#]+)\/?$/, screen: (match) => `/school/room?roomId=${match[1]}` },
  { path: /^\/school\/.+$/, takesLink: true, screen: (_match, link) => webScreenHref(link) },
] satisfies LinkTarget[];
