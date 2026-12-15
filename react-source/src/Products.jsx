import toast from "react-hot-toast";
import React, { useState, useEffect, lazy, Suspense } from "react";
import {
  Heart,
  Plane,
  Star,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import axios from "axios";
import { asset, useTravel } from "./store";
import { offers, stays, day, nice, clock, defaults } from "./service";
import Search, { Pick } from "./Search";
const Map = lazy(() => import("./ExploreMap"));
export function HeartButton({ x }) {
  const { liked, toggle } = useTravel();
  return (
    <button
      className="heart"
      aria-label={"Save " + x.name}
      aria-pressed={liked(x)}
      onClick={() => toggle(x)}
    >
      <Heart size={18} fill={liked(x) ? "#ff6b35" : "none"} />
    </button>
  );
}
export function description(x) {
  return [
    x.type,
    [x.from, x.to, ...(x.legs || []).map((l) => l.to)]
      .filter(Boolean)
      .join(" → "),
    nice(x.start) +
      ((x.round || x.nights || stays(x.type)) && x.end
        ? " – " + nice(x.end)
        : ""),
    x.info,
    x.count + " traveller(s)",
    x.children ? x.children + " children" : "",
    x.infants ? x.infants + " infant(s)" : "",
    x.tier,
    x.room,
    x.type === "Flights" && x.fare,
    x.quota,
    x.mode !== "Outstation" && x.mode,
    x.seats?.length ? "Seats " + x.seats : "",
    x.board,
    x.drop,
  ]
    .filter(Boolean)
    .join(" · ");
}
export function Gallery({ x, photos }) {
  const [i, I] = useState(0);
  return (
    <div className="gallery">
      <img alt={x.name} src={asset(photos[i % photos.length])} />
      <HeartButton x={x} />
      {photos.length > 1 && (
        <>
          <button
            aria-label="Previous image"
            onClick={() => I((i + photos.length - 1) % photos.length)}
          >
            <ChevronLeft />
          </button>
          <button aria-label="Next image" onClick={() => I(i + 1)}>
            <ChevronRight />
          </button>
        </>
      )}
    </div>
  );
}
function Weather({ place }) {
  const [weather, W] = useState("");
  useEffect(() => {
    W("");
    const c = new AbortController();
    axios
      .get("https://api.open-meteo.com/v1/forecast", {
        params: {
          latitude: place.lat,
          longitude: place.lng,
          current: "temperature_2m",
        },
        signal: c.signal,
        timeout: 4500,
      })
      .then((r) => W(r.data.current.temperature_2m + " °C · Open-Meteo"))
      .catch(() => {});
    return () => c.abort();
  }, [place]);
  return (
    <p>
      Weather ·{" "}
      {weather || "Forecast unavailable · Check conditions before departure"}
    </p>
  );
}
export function PackageCard({ x }) {
  const { fmt, add, go, search } = useTravel();
  if (!x) return null;
  return (
    <article className="product">
      <Gallery x={x} photos={[x.photo]} />
      <div className="pad">
        <div className="row between">
          <b>{x.to}</b>
          <span className="rating">★ {x.rating}</span>
        </div>
        <h3>{x.name}</h3>
        <p>
          {x.info} · {x.stars}★ hotel
          <br />
          {stays(x.type)
            ? x.perks.join(" · ")
            : "Breakfast, transfers & guided walks"}
        </p>
        <del>{fmt(Math.round(x.price * 1.2))}</del>{" "}
        <strong>{fmt(x.price)}</strong>
        <div className="row">
          <button className="link" onClick={() => go("/details", { state: x })}>
            View details
          </button>
          <button className="link" onClick={() => add(x)}>
            Add to cart
          </button>
          <button className="primary" onClick={() => add(x, true)}>
            Book now
          </button>
        </div>
      </div>
    </article>
  );
}
export function Flight({ x }) {
  const { place } = useTravel();
  return (
    <>
      <h3 className="row">
        <Plane size={21} /> {x.name} ·{" "}
        {["6E", "AI", "QP", "IX", "SG", "6E"][x.rank % 6]} {214 + x.rank * 13}
      </h3>
      <div className="row between flight">
        <b>
          {clock(x.depart)} {place(x.from)?.code}
        </b>
        <span>
          {Math.floor(x.duration / 60)}h {x.duration % 60}m ·{" "}
          {x.stops ? x.stops + " stop(s)" : "Non-stop"}
        </span>
        <b>
          {clock(x.depart + x.duration)} {place(x.to)?.code}
        </b>
      </div>
      <p>
        {x.tier || "Economy"} · 15 kg checked + 7 kg cabin ·{" "}
        {x.rank % 2 ? "Refundable" : "Non-refundable"}
      </p>
      {x.round && <b>Return {nice(x.end)} at 16:00</b>}
      {x.legs?.map((l, i) => (
        <p key={i}>
          {x.legs[i - 1]?.to || x.to} → {l.to} · {nice(l.start)} at 12:00
        </p>
      ))}
    </>
  );
}
export function Results() {
  const { q, db, fmt, search, go, editIndex, add } = useTravel();
  const [filters, F] = useState({}),
    [sort, S] = useState("Recommended"),
    [modify, M] = useState(false);
  const all = offers(q, db),
    stay = stays(q.type),
    flight = q.type === "Flights",
    holiday = q.type === "Holidays";
  const list = all
    .filter((x) =>
      Object.entries(filters).every(
        ([key, value]) =>
          !value ||
          ({
            price: x.price <= +value,
            rating: x.rating >= +value,
            duration: x.duration <= +value,
            depart:
              x.depart < 720
                ? "Morning" === value
                : value === "Afternoon"
                  ? x.depart < 1080
                  : x.depart >= 1080,
            arrival:
              value === "Before 6 pm"
                ? (x.depart + x.duration) % 1440 < 1080
                : (x.depart + x.duration) % 1440 >= 1080,
            refund: !!(x.rank % 2),
            market: x.intl ? value === "International" : value === "Domestic",
            meals: value === (x.rank % 2 ? "Half board" : "Breakfast"),
            transport: value === (x.rank % 2 ? "Private car" : "Coach"),
          }[key] ??
            (x.perks.includes(key) || String(x[key]) === value)),
      ),
    )
    .sort((a, b) =>
      sort === "Fastest"
        ? a.duration - b.duration
        : sort === "Cheapest"
          ? a.price - b.price
          : sort === "Price high to low"
            ? b.price - a.price
            : b.rating - a.rating,
    );
  const field = (key, title, values) => (
    <Pick
      title={title}
      values={["", ...(values || new Set(all.map((x) => x[key])))]}
      value={filters[key]}
      set={(v) => F({ ...filters, [key]: v })}
    />
  );
  const check = (key, title = key) => (
    <label key={key}>
      <input
        type="checkbox"
        checked={!!filters[key]}
        onChange={(e) => F({ ...filters, [key]: e.target.checked })}
      />{" "}
      {title}
    </label>
  );
  return (
    <>
      <div className="heading">
        <h2>
          {q.type} · {q.from && q.from + " → "}
          {q.to}
        </h2>
        <button className="wide" onClick={() => M(!modify)}>
          Modify search
        </button>
      </div>
      <p>
        {nice(q.start)} · {q.count} traveller(s) · All prices, availability and
        reviews are simulated.
      </p>
      {modify && <Search initial={q} editing={editIndex} />}
      {flight && (
        <div className="dates">
          {Array.from({ length: 7 }, (_, i) => day(i - 2, q.start))
            .filter((d) => d >= day())
            .map((d) => {
              const delta = Math.round(
                  (Date.parse(d) - Date.parse(q.start)) / 86400000,
                ),
                next = {
                  ...q,
                  start: d,
                  end: day(delta, q.end),
                  legs: q.legs.map((l) => ({
                    ...l,
                    start: day(delta, l.start),
                  })),
                };
              return (
                <button
                  key={d}
                  className={d === q.start ? "selected" : ""}
                  onClick={() => search(next, editIndex)}
                >
                  {nice(d)}
                  <br />
                  {offers(next, db).length
                    ? fmt(Math.min(...offers(next, db).map((x) => x.price)))
                    : "Sold out"}
                </button>
              );
            })}
        </div>
      )}
      <div className="layout">
        <aside className="box filters">
          <div className="row between">
            <b>Filters</b>
            <button className="link" onClick={() => F({})}>
              Clear
            </button>
          </div>
          <label className="input">
            Maximum total (₹)
            <input
              placeholder="No limit"
              type="number"
              min="0"
              value={filters.price || ""}
              onChange={(e) => F({ ...filters, price: e.target.value })}
            />
          </label>
          {field("rating", "Minimum rating", [4, 4.5, 4.8])}
          {flight ? (
            <>
              {field("name", "Airline")}
              {field("stops", "Stops · 0 is non-stop")}
              {field("depart", "Departure", [
                "Morning",
                "Afternoon",
                "Evening",
              ])}
              {field("arrival", "Arrival", ["Before 6 pm", "After 6 pm"])}
              {field("duration", "Max minutes", [120, 180, 240, 360, 600])}
              {check("refund", "Refundable")}
            </>
          ) : (
            field("kind", "Category")
          )}
          {(stay || holiday) && field("stars", "Hotel stars")}
          {stay && (
            <>
              {field("area", "Location")}
              {[
                "Free cancellation",
                "Breakfast included",
                "Wi-Fi",
                "Air conditioning",
                "Swimming pool",
                "Parking",
              ].map((k) => check(k))}
            </>
          )}
          {holiday && (
            <>
              <Pick
                title="Destination"
                values={db.Destinations.map((p) => p.name)}
                value={q.to}
                set={(to) => search({ ...q, to }, editIndex)}
              />
              {field("nights", "Nights")}
              {field("meals", "Meals", ["Breakfast", "Half board"])}
              {field("transport", "Transport", ["Coach", "Private car"])}
              {field("market", "Region", ["Domestic", "International"])}
            </>
          )}
        </aside>
        <div>
          <div className="row between">
            <b>{list.length} options</b>
            <Pick
              title="Sort by"
              values={[
                "Recommended",
                "Cheapest",
                ...(flight ? ["Fastest"] : []),
                "Price high to low",
              ]}
              value={sort}
              set={S}
            />
          </div>
          {!list.length && (
            <article>
              <h3>No matches</h3>
              <p>Clear the filters or adjust your dates, category or budget.</p>
              <button
                className="link"
                onClick={() => {
                  F({});
                  M(true);
                }}
              >
                Change search
              </button>
            </article>
          )}
          {list.map((x) => (
            <article key={x.id} className="result">
              {(stay || holiday) && (
                <Gallery
                  x={x}
                  photos={
                    stay ? [x.photo, "hotel2", "hotel5"] : [x.photo, "hotel3"]
                  }
                />
              )}
              <div className="grow">
                {flight ? (
                  <Flight x={x} />
                ) : (
                  <>
                    <h3>{x.name}</h3>
                    <p>
                      {x.info} · {x.kind} · ★ {x.rating}
                    </p>
                    {stay ? (
                      <>
                        <b>
                          {x.stars} stars · {x.area} · {x.rank + 1} km from
                          centre
                        </b>
                        <p>
                          {x.perks.join(" · ")}
                          <br />
                          {fmt(x.unit)} / night · Est. tax{" "}
                          {fmt(Math.round(x.price * 0.05))}
                        </p>
                      </>
                    ) : holiday ? (
                      <p>
                        {x.stars}★ ·{" "}
                        {x.rank % 2
                          ? "Half board · Private car"
                          : "Breakfast · Coach"}{" "}
                        · Sightseeing
                      </p>
                    ) : (
                      <p>
                        {x.tier || "Standard"} ·{" "}
                        {x.type === "Cabs"
                          ? ["4 seats", "4 seats", "6 seats"][x.rank % 3]
                          : 22 - x.rank + " seats available"}
                      </p>
                    )}
                  </>
                )}
                <details>
                  <summary>Fare details</summary>
                  {description(x)}
                  <p>
                    Base {fmt(x.price)} · Estimated tax{" "}
                    {fmt(Math.round(x.price * 0.05))} · Service {fmt(49)}.{" "}
                    {canRefund(x)
                      ? "Cancel before departure."
                      : "Non-refundable fare."}
                  </p>
                </details>
              </div>
              <div className="actions">
                {!flight && <del>{fmt(Math.round(x.price * 1.2))}</del>}
                <strong>{fmt(x.price)}</strong>
                <button
                  className="primary"
                  onClick={() =>
                    go("/details", { state: { ...x, editing: editIndex } })
                  }
                >
                  {flight
                    ? "Select flight"
                    : stay
                      ? "View rooms"
                      : x.type === "Buses"
                        ? "Choose seats"
                        : "View details"}
                </button>
                {x.type !== "Buses" && (
                  <button className="link" onClick={() => add(x)}>
                    {editIndex === null ? "Add to cart" : "Save changes"}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
export const canRefund = (x) =>
  x.type === "Flights"
    ? Boolean(x.rank % 2)
    : stays(x.type)
      ? x.perks?.includes("Free cancellation")
      : true;
export function Details() {
  const { db, loc, go, fmt, place, add, search } = useTravel();
  const [q, Q] = useState(loc.state || defaults("Hotels")),
    [seats, Seat] = useState(q.seats || []);
  const x = offers({ ...q, budget: null }, db).find((p) => p.id === q.id),
    dest = place(q.to);
  if (!x || !dest)
    return <button onClick={() => go("/")}>Return to search</button>;
  const stay = stays(q.type),
    holiday = q.type === "Holidays",
    bus = q.type === "Buses";
  const patch = (v) => Q({ ...q, ...v });
  function book(buy) {
    if (bus && seats.length !== x.count)
      return toast.error("Choose one seat per passenger");
    if (
      x.start < day() ||
      (stay && x.end <= x.start) ||
      (x.round && x.end <= x.start)
    )
      return toast.error("Check travel dates");
    add(
      bus
        ? {
            ...x,
            seats,
            board: q.board || "Central stand",
            drop: q.drop || "Market square",
          }
        : x,
      buy,
    );
  }
  return (
    <>
      <button
        className="link"
        onClick={() => (window.history.state?.idx ? go(-1) : go("/"))}
      >
        ‹ Back
      </button>
      <h2>
        {x.name} · {x.to}
      </h2>
      <div className="layout reverse">
        <div>
          <Gallery
            x={x}
            photos={
              stay
                ? [x.photo, "hotel2", "hotel3", dest.photo]
                : [dest.photo, holiday ? "hotel4" : "plane"]
            }
          />
          <article>
            {x.type === "Flights" && <Flight x={x} />}
            <h3>About your trip</h3>
            <p>{dest.details}</p>
            <p>{description(x)}</p>
            {stay && (
              <>
                <b>
                  {x.name} · {x.stars}★
                </b>
                <p>
                  {x.area}, {x.rank + 1} km from the centre.{" "}
                  {x.perks.join(", ")}. Check in at 2 pm, check out by 11 am.
                  Photo ID required. No pets.
                </p>
                <p>
                  4 standard rooms and 2 suites available (demo). Nearby
                  attractions · {dest.details}
                </p>
                <Suspense>
                  <Map
                    country={dest.country}
                    places={[
                      [dest.name, "", "", "", dest.lat, dest.lng, dest.details],
                    ]}
                    plan={(to) => search(defaults("Holidays", to))}
                  />
                </Suspense>
              </>
            )}
            {holiday && (
              <>
                <Weather place={dest} />
                <h3>Daily itinerary</h3>
                {Array.from({ length: x.nights + 1 }, (_, i) => (
                  <p key={i}>
                    <b>Day {i + 1}</b> ·{" "}
                    {i === 0
                      ? "Arrival transfer and hotel check-in"
                      : i === x.nights
                        ? "Breakfast, checkout and departure"
                        : i === 1
                          ? dest.details
                          : [
                              "Local market & tasting",
                              "Guided nature walk",
                              "Museum and heritage tour",
                              "Leisure day",
                              "Sunset viewpoint",
                            ][i % 5]}
                  </p>
                ))}
                <b>Included</b>
                <p>
                  {x.stars}★ accommodation,{" "}
                  {x.rank % 2
                    ? "half board and private car"
                    : "breakfast and coach"}
                  , transfers & guided sightseeing.
                </p>
                <b>Excluded</b>
                <p>Airfare, insurance and personal expenses.</p>
                <details>
                  <summary>Can I change the date?</summary>Choose a new start
                  date before adding the package to your cart.
                </details>
              </>
            )}
            {bus && (
              <>
                <h3>
                  Select {x.count} seats · {fmt(x.unit)} each
                </h3>
                <div className="seats">
                  {Array.from({ length: 28 }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      disabled={n % 5 === 0}
                      aria-pressed={seats.includes(n)}
                      onClick={() =>
                        Seat(
                          seats.includes(n)
                            ? seats.filter((v) => v !== n)
                            : seats.length < x.count
                              ? [...seats, n]
                              : seats,
                        )
                      }
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <Pick
                  title="Boarding"
                  values={["Central stand", "Station road"]}
                  value={q.board}
                  set={(board) => patch({ board })}
                />
                <Pick
                  title="Dropping"
                  values={["Market square", "Main terminal"]}
                  value={q.drop}
                  set={(drop) => patch({ drop })}
                />
              </>
            )}
            <p>
              {canRefund(x)
                ? "Free cancellation before the travel date."
                : "Non-refundable booking."}
            </p>
            <b>Sample reviews · ★ {x.rating}</b>
            <p>“Clear instructions and a smooth arrival.” — Meera</p>
          </article>
          <h3>Similar options</h3>
          {offers({ ...q, kind: "", property: "" }, db)
            .filter((o) => o.id !== x.id)
            .slice(0, 3)
            .map((o) => (
              <button
                className="chip"
                key={o.id}
                onClick={() => go("/details", { state: o })}
              >
                {o.name} · {fmt(o.price)}
              </button>
            ))}
        </div>
        <aside className="box summary">
          <h3>{x.info}</h3>
          {stay && (
            <Pick
              title="Select room"
              value={q.room}
              values={["Standard", "Suite"]}
              set={(room) => patch({ room })}
            />
          )}
          {(stay || holiday) && (
            <>
              <label className="input">
                Start date
                <input
                  type="date"
                  min={day()}
                  value={q.start}
                  onChange={(e) =>
                    e.target.value && patch({ start: e.target.value })
                  }
                />
              </label>
              {stay && (
                <label className="input">
                  Check-out
                  <input
                    type="date"
                    min={day(1, q.start)}
                    value={q.end}
                    onChange={(e) =>
                      e.target.value && patch({ end: e.target.value })
                    }
                  />
                </label>
              )}
              {["adults", "children", "rooms"].map((k) => (
                <Pick
                  key={k}
                  title={k}
                  values={k === "children" ? [0, 1, 2, 3] : [1, 2, 3, 4, 5, 6]}
                  value={q[k]}
                  set={(v) => {
                    const n = { ...q, [k]: +v };
                    Q({ ...n, count: n.adults + n.children });
                  }}
                />
              ))}
            </>
          )}
          <p>
            Base {fmt(Math.round(x.price * 1.2))}
            <br />
            Discount −{fmt(Math.round(x.price * 0.2))}
            <br />
            Tax {fmt(Math.round(x.price * 0.05))} · Fee {fmt(49)}
          </p>
          <strong>
            Estimated {fmt(x.price + Math.round(x.price * 0.05) + 49)}
          </strong>
          <button className="primary" onClick={() => book(false)}>
            {q.editing != null ? "Save changes" : "Add to cart"}
          </button>
          <button className="link" onClick={() => book(true)}>
            Book now
          </button>
        </aside>
      </div>
    </>
  );
}
