# tokuly-film-title

A local Expo module (autolinked from `apps/mobile/modules`, Android only) that writes at the top of expo-video's full
screen what the web's player says there: the film's title or, where somebody else drives the film (a watch party's
host), that they do.

expo-video 58 plays a film full screen in an activity of its own with media3's controls, which have no place for
words, and it has no option for any. The module adds them to those controls when that activity starts. They come and
go with the dark ground media3 draws behind its buttons, frame by frame, so they are read over a white film and move
nothing that is there.

- **The title** needs no JS: it is the one a screen gives its player (`metadata.title` of the video source). A film
  without one shows none.
- **Who drives** is told by `hold(player, reason)` (`src/platform/film-hold.ts`), for that player alone and until
  `null`. The buttons for playing, jumping and the speed are away meanwhile and the time bar only shows the time;
  subtitles and leaving full screen stay. A person who becomes the host has them at once. expo-video's own
  `buttonOptions` and `requiresLinearPlayback` are read only as its full screen opens.

No third-party code: `media3-ui`, which expo-video already brings. The lock is lucide's, as in the app.
