import { db, transaction } from "./db.js";
import { events, price } from "./events.js";
import { charge } from "./payments.js";

export class Refused extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Checks what the browser sent, and works out the total here, not there. */
export function check({ id, event: eventId, seats, name, email } = {}) {
  const event = events().find((e) => e.id === eventId);
  if (!event) throw new Refused(404, "We don't know that concert.");
  if (typeof id !== "string" || !/^[\w-]{1,64}$/.test(id)) throw new Refused(400, "The order has no valid number.");
  if (!Array.isArray(seats) || seats.length < 1 || seats.length > 6 || new Set(seats).size !== seats.length) {
    throw new Refused(400, "Choose one to six seats.");
  }
  const prices = seats.map((seat) => price(event, String(seat)));
  if (prices.includes(null)) throw new Refused(400, "One of these seats doesn't exist.");
  if (typeof name !== "string" || !name.trim() || name.length > 100) throw new Refused(400, "Tell us your name.");
  if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email) || email.length > 200) {
    throw new Refused(400, "That email address doesn't look right.");
  }
  return { id, event: eventId, seats, name: name.trim(), email, total: prices.reduce((a, b) => a + b, 0) };
}

/** Holds the seats, takes the payment, and then confirms the order. */
export async function buy(input) {
  const wanted = check(input);
  await hold(wanted); // does nothing if this order has its seats already
  const order = await find(wanted.id);

  const chargeId = await charge(order.id, order.total * 100);
  await db.query("UPDATE orders SET status = 'paid', charge_id = $2 WHERE id = $1", [order.id, chargeId]);
  return find(order.id);
}

async function hold(order) {
  try {
    await transaction(async (client) => {
      // Somebody who left during the payment gives the seats back after a while.
      await client.query("DELETE FROM orders WHERE status = 'held' AND created_at < now() - interval '10 minutes'");
      const { rowCount } = await client.query(
        "INSERT INTO orders (id, event, name, email, total, status) VALUES ($1, $2, $3, $4, $5, 'held') ON CONFLICT (id) DO NOTHING",
        [order.id, order.event, order.name, order.email, order.total],
      );
      if (rowCount === 0) return; // the customer tries again
      for (const seat of order.seats) {
        const { rows } = await client.query(
          `INSERT INTO seats (event, seat, order_id) VALUES ($1, $2, $3)
           ON CONFLICT (event, seat) DO UPDATE SET order_id = seats.order_id RETURNING order_id`,
          [order.event, seat, order.id],
        );
        if (rows[0].order_id !== order.id) throw new Refused(409, `Seat ${seat} was just taken. Please choose another one.`);
      }
    });
  } catch (error) {
    if (error.code === "40P01") throw new Refused(409, "Someone else is buying these seats. Please try again.");
    throw error;
  }
}

export async function find(id) {
  const { rows } = await db.query(
    `SELECT o.id, o.event, o.name, o.total, o.status, o.created_at AS "createdAt", array_agg(s.seat ORDER BY s.seat) AS seats
     FROM orders o JOIN seats s ON s.order_id = o.id WHERE o.id = $1 GROUP BY o.id`,
    [id],
  );
  return rows[0];
}

export async function taken(event) {
  const { rows } = await db.query("SELECT seat FROM seats WHERE event = $1 ORDER BY seat", [event]);
  return rows.map((row) => row.seat);
}
