-- When another encoder was last refused because one with another key already sends (the control room says so).
ALTER TABLE live_streams ADD COLUMN encoder_refused_at timestamptz;
