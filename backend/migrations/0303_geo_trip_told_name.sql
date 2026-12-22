-- What the people a trip is shown to read as its destination, where that is
-- not what the traveller reads (`dest_name`): someone else's place for
-- friends is told as the area it is in, whatever name the request carried.
-- NULL: they read the same.
ALTER TABLE geo_trips ADD COLUMN dest_told_name text;
