-- How far the telling about a stream on air got: whom it is telling
-- (`reminders`, `subscribers`, `friends`, then `finished`) and the user ID of
-- the last one told. Moved in the transaction that tells a page of them, so
-- nobody is told twice. NULL: not begun, or begun by the release before, whose
-- jobs carry it.
ALTER TABLE live_streams
    ADD COLUMN announce_phase text CHECK (announce_phase IN ('reminders', 'subscribers', 'friends', 'finished')),
    ADD COLUMN announce_cursor uuid;
