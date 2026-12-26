import { db } from "./db.js";

await db.query(`
  CREATE TABLE IF NOT EXISTS orders (
    id text PRIMARY KEY,
    event text NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    total integer NOT NULL,
    status text NOT NULL,
    charge_id text,
    created_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS seats (
    event text NOT NULL,
    seat text NOT NULL,
    order_id text NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    PRIMARY KEY (event, seat)
  );`);
await db.end();
