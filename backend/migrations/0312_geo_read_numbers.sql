-- Numbers the readings of what is on people's maps, in the order they were made (Geo::read_number):
-- what a map is given carries the number drawn before it was read, what is said to be gone the one
-- drawn after, so a client can tell which of the two is the newer. One value at a time, never cached
-- by a connection: two connections draw in the order they ask.
CREATE SEQUENCE geo_read_numbers AS bigint CACHE 1;
