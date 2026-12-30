# tokuly-film-title

A local Expo module (autolinked from `apps/mobile/modules`, Android only) that writes a film's title at the top of
expo-video's full screen, as the web's player does. It has no JS side: the title is the one a screen gives its player
(`metadata.title` of the video source), and a film without one shows none.

expo-video 58 plays a film full screen in an activity of its own with media3's controls, which have no place for a
title, and it has no option for one. The module adds the words to those controls when that activity starts. They come
and go with the dark ground media3 draws behind its buttons, frame by frame, so they are read over a white film and
move nothing that is there.

No third-party code: `media3-ui`, which expo-video already brings.
