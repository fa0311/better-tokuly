# tokuly-day-wheels

A local Expo module (autolinked from `apps/mobile/modules`, Android only) that asks for a day years away, a birthday,
on the platform's wheels in the colours of the app's theme. The JS side is `src/platform/day-wheels.android.ts`; the
screens use `PickerSheet` with `wheels`.

It is Android's own `DatePickerDialog` in its spinner form, so the wheels, typing a year and the screen reader are the
platform's. Material 3 (`@expo/ui`, which draws the app's calendar and clock) has no wheels, and
`@react-native-community/datetimepicker` opens the same dialog in a style fixed when the app is built: on the library's
own grey in dark, whatever theme or accent the account chose. Here the ground, the words and the buttons are given with
each question, and a day goes in and comes out as a day, without a time zone.

No third-party code.
