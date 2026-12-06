-- This creates the "items" table in the database.
-- Each item gets an id number (made automatically) and a title.

CREATE TABLE items (
  id          SERIAL PRIMARY KEY,
  title       TEXT NOT NULL,
  calories    INTEGER NOT NULL DEFAULT 0,
  gain_weight BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
