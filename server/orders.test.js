import assert from "node:assert/strict";
import { test } from "node:test";
import { events, price } from "./events.js";
import { check } from "./orders.js";

const order = { id: "a-1", event: "paper-lanterns", seats: ["A1", "C4"], name: " Ada ", email: "ada@example.com" };

test("the total is worked out from the seats", () => {
  assert.deepEqual(check({ ...order, total: 1 }), { ...order, name: "Ada", total: 44 + 32 });
});

test("orders that make no sense are refused", () => {
  for (const wrong of [
    { event: "nobody" },
    { seats: [] },
    { seats: ["A1", "A1"] },
    { seats: ["Z9"] },
    { seats: ["A13"] },
    { name: " " },
    { email: "ada" },
    { id: "../x" },
  ]) {
    assert.throws(() => check({ ...order, ...wrong }), { name: "Error" }, JSON.stringify(wrong));
  }
});

test("every concert is in the future, on its own weekday", () => {
  for (const day of ["2026-12-26", "2027-02-28", "2028-02-29"]) {
    const list = events(new Date(day + "T23:30:00Z"));
    assert.ok(list.every((event) => event.date > day));
    assert.equal(new Date(list[0].date).getUTCDay(), 5);
  }
});

test("the front rows cost more", () => {
  const [event] = events();
  assert.ok(price(event, "B12") > price(event, "C1"));
});
