import test from "node:test";
import assert from "node:assert/strict";
import { offers } from "../src/service.js";
const query = {
  type: "Flights",
  to: "Mumbai",
  count: 1,
  level: 0,
  start: "2027-05-01",
  end: "2027-05-03",
};
const price = (overrides) => offers({ ...query, ...overrides })[0].price;
test("Return fare covers both legs", () =>
  assert.equal(price({ round: true }), 2 * price({})));
test("Discount applies to the total", () =>
  assert.equal(price({ discount: true }), Math.round(price({}) * 0.9)));
test("Hotel pricing uses rooms and nights", () => {
  const stay = { type: "Hotels" };
  assert.equal(price({ ...stay, count: 2 }), price(stay));
  assert.equal(price({ ...stay, count: 3 }), 2 * price(stay));
  assert.equal(price({ ...stay, end: "2027-05-05" }), 2 * price(stay));
});
import { day, defaults, totals, seed, serviceTypes } from "../src/service.js";
const db = seed([
  ["Goa", "GOI", "Goa", "p7", 15, 73],
  ["New Delhi", "DEL", "Delhi", "u7", 28, 77],
]);
test("Selecting a result preserves its quoted price and night count", () => {
  for (const type of serviceTypes) {
    const q = defaults(type, "Goa");
    for (const x of offers(q, db)) {
      const y = offers(x, db).find((row) => row.id === x.id);
      assert.equal(y.price, x.price, type);
      assert.equal(y.nights, x.nights, type);
    }
  }
});
test("Coupon eligibility, caps and expiration", () => {
  const cart = [
    { type: "Flights", price: 200 },
    { type: "Buses", price: 200 },
  ];
  const discounts = db.Coupons.slice(0, 4).map((c) => totals(cart, c).discount);
  assert.deepEqual(discounts, [40, 400, 60, 24]);
  assert.equal(totals(cart, { ...db.Coupons[0], expiry: day(-1) }).discount, 0);
  assert.equal(totals(cart, db.Coupons[1]).total, 98);
});
test("Room count and suite upgrade are included", () => {
  const q = defaults("Hotels");
  const [base] = offers(q, db),
    [double] = offers({ ...q, rooms: 2 }, db),
    [suite] = offers({ ...q, room: "Suite" }, db);
  assert.equal(double.price, base.price * 2);
  assert.ok(suite.price > base.price);
});
