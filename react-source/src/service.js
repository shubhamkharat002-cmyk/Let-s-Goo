import axios from "axios";
import catalog from "./catalog.json" with { type: "json" };
export const getPlaces = () =>
  axios
    .get((import.meta.env?.BASE_URL ?? "/") + "places.json")
    .then((r) => r.data);
export const money = (n) => "₹" + n.toLocaleString("en-IN");
export const day = (offset = 0, base = new Date()) => {
  const d =
    typeof base === "string"
      ? new Date(base.slice(0, 10) + "T12:00:00")
      : new Date(base);
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
};
export const nice = (s) =>
  new Date(s.slice(0, 10) + "T12:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export const themes = [
  "Honeymoon",
  "Adventure",
  "Family Vacation",
  "Solo Travel",
  "Beach Holidays",
  "Mountain Trips",
  "Wildlife",
  "Heritage",
  "Religious Tourism",
  "Weekend Getaways",
  "International Trips",
  "Budget Trips",
];
export const stays = (t) => ["Hotels", "Villas"].includes(t);
export const serviceTypes = Object.keys(catalog);
export const defaults = (
  type = "Flights",
  to = type === "Flights" ? "Mumbai" : "Goa",
) => ({
  type,
  to,
  from:
    stays(type) || type === "Activities"
      ? ""
      : to === "New Delhi"
        ? "Mumbai"
        : "New Delhi",
  start: day(7),
  end: day(10),
  count: 1,
  adults: 1,
  children: 0,
  infants: 0,
  rooms: 1,
  level: 0,
  round: false,
  fare: "Regular",
  time: "09:00",
  legs: [],
  mode: "Outstation",
});
export function seed(rows) {
  const db = {
    Destinations: rows.map(
      (
        [name, code, airport, photo, lat, lng, details, country = "India"],
        i,
      ) => ({
        id: "d" + i,
        name,
        code,
        airport,
        photo,
        lat,
        lng,
        details,
        country,
      }),
    ),
    Users: ["Asha", "Rohan", "Isha", "Anil", "Neha", "Maya", "Ravi", "Dev"].map(
      (name, i) => ({
        id: "u" + i,
        name,
        date: day(-i * 23),
        status: "Active",
      }),
    ),
    Bookings: [],
    Coupons: [
      "TRAVEL10",
      "WELCOME500",
      "SUMMER15",
      "FLY12",
      "STAY18",
      "BUS10",
      "RAIL5",
      "CAB8",
      "GO10",
    ].map((name, i) => ({
      id: "c" + i,
      name,
      amount: [10, 500, 15, 12, 18, 10, 5, 8, 10][i],
      unit: i === 1 ? "INR" : "%",
      type: [
        "All",
        "All",
        "All",
        "Flights",
        "Hotels",
        "Buses",
        "Trains",
        "Cabs",
        "Holidays",
      ][i],
      expiry: day(90 + i),
    })),
    Reviews: [
      [
        "Aarav",
        "Goa",
        "The sunset walk through the old quarter was our favourite part.",
      ],
      [
        "Mira",
        "Manali",
        "Our guide found a quiet trail through the cedar forest.",
      ],
      [
        "Jiya",
        "Jaipur",
        "Early entry at Amber Fort meant we could explore at our own pace.",
      ],
      ["Aman", "Kochi", "We loved trying the local food along the water."],
    ].map(([name, to, details], i) => ({
      id: "r" + i,
      name,
      to,
      details,
      rating: i === 2 ? 4 : 5,
    })),
    Blogs: [
      [
        "Goa beyond the beaches",
        "Goa",
        "Start in Fontainhas before the streets warm up. Look for hand-painted name tiles and stop at a bakery for pão. Take a local bus to Miramar for sunset and carry small change for the return trip.",
      ],
      [
        "A weekend in the Pink City",
        "Jaipur",
        "Book the first slot at Amber Fort. Save the afternoon for the shaded galleries of City Palace. On Sunday visit Hawa Mahal from the opposite side of the street before walking to Johari Bazaar.",
      ],
      [
        "A backwater trip on a budget",
        "Kochi",
        "Use the public ferry from Ernakulam to Fort Kochi to see the harbour. For a quieter day, travel south by train to Alappuzha and ask at the jetty for a village ferry timetable.",
      ],
    ].map(([name, to, details], i) => ({ name, to, details, id: "b" + i })),
    "Contact Queries": [
      {
        id: "q",
        name: "Refund timeline",
        details: "How long does a demo refund take?",
        status: "Open",
      },
    ],
    Reports: [
      {
        id: "r",
        name: "Weekly sales",
        details: "Review confirmed revenue and cancellations.",
      },
    ],
    Settings: [
      { id: "s", name: "Support hours", details: "Daily, 9 am to 6 pm IST" },
    ],
  };
  for (const [type, { rate, names }] of Object.entries(catalog)) {
    db[type] = names.map((name, i) => ({
      id: type + i,
      name,
      rate: Math.round(rate * (1 + i * 0.21)),
      rating: [4.2, 4.6, 4.9, 4.4, 4.7, 4.5][i],
      kind:
        {
          Hotels: ["Hotel", "Resort", "Boutique"],
          Villas: ["Villa", "Homestay"],
          Buses: ["AC Sleeper", "Non-AC Seater", "AC Seater", "Non-AC Sleeper"],
          Activities: names,
          Cabs: ["Hatchback", "Sedan", "SUV"],
          Holidays: themes,
        }[type]?.[i % (type === "Villas" ? 2 : 3)] || type,
      rank: i,
    }));
    if (type === "Holidays")
      db[type] = themes.map((kind, i) => ({
        ...db[type][i % 6],
        id: "h" + i,
        kind,
        rank: i,
        name: names[i % 6] + " · " + kind,
      }));
    if (type === "Activities") db[type].forEach((x) => (x.kind = x.name));
    if (type === "Buses") db[type][3].kind = "Non-AC Sleeper";
  }
  for (let i = 0; i < 24 && rows.length; i++)
    db.Bookings.push({
      id: "SAMPLE" + i,
      name: "LG-" + (4810 + i),
      date: day(-i * 7),
      type: serviceTypes[i % 8],
      to: rows[i % rows.length][0],
      status: i % 7 === 1 ? "Pending" : i % 6 === 2 ? "Cancelled" : "Confirmed",
      total: 3000 + i * 415,
    });
  return db;
}
export const clock = (min) =>
  [Math.floor(min / 60) % 24, min % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
export function offers(q, db) {
  const { type: t } = q,
    stay = stays(t),
    holiday = t === "Holidays",
    flight = t === "Flights";
  const places = db?.Destinations || [],
    dest = places.find((p) => p.name === q.to),
    origin = places.find((p) => p.name === q.from);
  const intl =
    (!!dest && dest.country !== "India") ||
    (!!origin && origin.country !== "India");
  const distance =
    q.mode === "Local"
      ? 40
      : q.mode === "Airport transfer"
        ? 24
        : Math.max(
            12,
            Math.round(
              Math.hypot(
                (origin?.lat || 0) - (dest?.lat || 0),
                (origin?.lng || 0) - (dest?.lng || 0),
              ) * 118,
            ),
          );
  const inventory = db ? db[t] : seed([])[t];
  return inventory
    .filter(
      (r) =>
        (!r.city || r.city === q.to) &&
        (!q.kind || q.kind === r.kind) &&
        (!q.property || r.name === q.property),
    )
    .map((r) => {
      const i = r.rank || 0,
        stops = [0, 1, 0, 2, 1, 0][i % 6],
        duration =
          Math.round(50 + distance / 12) +
          stops * 95 +
          [25, 10, 0, 5, 15, 35][i % 6],
        depart = [390, 735, 1110, 480, 855, 1210][i % 6];
      const nights = stay
        ? Math.max(
            1,
            Math.round((Date.parse(q.end) - Date.parse(q.start)) / 86400000),
          )
        : holiday
          ? +q.duration || 3 + (i % 5)
          : 0;
      const rooms = q.rooms || Math.ceil(q.count / 2);
      const factor =
        (intl ? 2.4 : 1) *
        (1 + (q.level || 0) * 0.32) *
        (q.round ? 2 : 1) *
        (1 + (q.legs?.length || 0)) *
        (q.fare && q.fare !== "Regular" ? 0.9 : 1);
      const unit = Math.round(
        r.rate *
          factor *
          (flight && db
            ? 1 +
              distance / 6000 +
              ((Date.parse(q.start) / 86400000) % 5) * 0.025
            : 1) *
          (q.room === "Suite" ? 1.45 : 1),
      );
      const price = Math.round(
        unit *
          (stay
            ? rooms * nights
            : t === "Cabs"
              ? distance
              : holiday
                ? (q.count * nights) / 3 + Math.max(0, rooms - 1) * 0.3
                : q.count) *
          (q.discount ? 0.9 : 1),
      );
      const perks = [
        "Wi-Fi",
        "Air conditioning",
        ...(i % 2 ? ["Swimming pool", "Free cancellation"] : ["Parking"]),
        ...(i % 3 !== 0 ? ["Breakfast included"] : []),
      ];
      return {
        ...q,
        id: r.id,
        kind: r.kind,
        name: r.name,
        price,
        unit,
        rooms,
        nights,
        stops,
        duration: holiday ? nights : duration,
        depart,
        distance,
        perks,
        stars: 3 + (i % 3),
        area: ["Centre", "Riverside", "Old town"][i % 3],
        rating: r.rating,
        rank: i,
        intl,
        photo: stay ? "hotel" + (1 + (i % 5)) : dest?.photo || "plane",
        info: stay
          ? nights + " night(s) · " + rooms + " room(s)"
          : holiday
            ? nights + " nights / " + (nights + 1) + " days"
            : t === "Cabs"
              ? distance + " km · " + q.time
              : clock(depart) + " departure",
        end: holiday ? day(nights, q.start) : q.end,
      };
    })
    .filter((x) => t !== "Cabs" || x.rank % 3 === 2 || q.count <= 4)
    .filter((x) => !+q.budget || (stay ? x.unit : x.price) <= +q.budget);
}
export const identity = (x) =>
  [
    x.id,
    x.name,
    x.from,
    x.to,
    x.start,
    x.round || x.nights ? x.end : "",
    x.count,
    x.rooms,
    x.tier || "Standard",
    x.fare,
    x.quota,
    x.room || "Standard",
    x.time,
    x.round,
    JSON.stringify(x.legs),
    x.seats,
  ].join("|");
export function totals(cart, coupon) {
  const subtotal = cart.reduce((a, x) => a + x.price, 0);
  const eligible = cart
    .filter((x) => coupon?.type === "All" || coupon?.type === x.type)
    .reduce((a, x) => a + x.price, 0);
  const discount =
    eligible && coupon?.expiry >= day()
      ? Math.min(
          eligible,
          coupon.unit === "%"
            ? Math.round((eligible * coupon.amount) / 100)
            : coupon.amount,
        )
      : 0;
  const taxes = Math.round((subtotal - discount) * 0.05),
    fees = cart.length * 49;
  return {
    subtotal,
    discount,
    taxes,
    fees,
    total: subtotal - discount + taxes + fees,
  };
}
