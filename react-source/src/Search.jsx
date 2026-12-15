import React, { useState, useEffect } from "react";
import {
  Plane,
  Hotel,
  TreePalm,
  TrainFront,
  BusFront,
  Car,
  House,
  Compass,
  BookOpen,
  CircleDollarSign,
  ArrowRightLeft,
  CalendarDays,
  Search as Lens,
  Users,
} from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import axios from "axios";
import { useTravel } from "./store";
import { day, nice, defaults, stays } from "./service";
export const modes = {
  Flights: Plane,
  Hotels: Hotel,
  Villas: House,
  Holidays: TreePalm,
  Trains: TrainFront,
  Buses: BusFront,
  Cabs: Car,
  Activities: Compass,
  Visa: BookOpen,
  Currency: CircleDollarSign,
};
const labels = {
  Villas: "Villas & Homestays",
  Holidays: "Holiday Packages",
  Activities: "Tours & Activities",
  Visa: "Visa info",
  Currency: "Currency converter",
};
const levels = {
  Flights: ["Economy", "Premium Economy", "Business", "First Class"],
  Trains: ["Sleeper", "3A", "2A", "1A", "Chair car"],
};
export function Pick({ title, values, value, set }) {
  return (
    <label className="input">
      {title}
      <select value={value ?? ""} onChange={(e) => set(e.target.value)}>
        {values.map((v) => (
          <option key={v} value={v}>
            {v === "" ? "Any" : v}
          </option>
        ))}
      </select>
    </label>
  );
}
function City({ label, value, set, options, flight }) {
  const [text, T] = useState(null),
    place = options.find((o) => o.name === value);
  const matches = options.filter((x) =>
    (x.name + " " + x.code + " " + x.airport + " " + (x.alias || ""))
      .toLowerCase()
      .includes((text || "").toLowerCase()),
  );
  function choose(o) {
    set(o.name);
    T(null);
  }
  return (
    <div
      className="city"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          if (text && matches[0]) choose(matches[0]);
          T(null);
        }
      }}
    >
      <label className="field">
        {label}
        <input
          autoComplete="off"
          aria-label={label}
          placeholder="Type a city"
          value={text ?? value}
          onClick={() => {
            if (text === null) T("");
          }}
          onFocus={() => T("")}
          onChange={(e) => T(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === "Escape") {
              e.preventDefault();
              if (e.key === "Enter" && matches[0]) choose(matches[0]);
              T(null);
              e.target.blur();
            }
          }}
        />
        <small>
          {flight
            ? place?.code + " · " + place?.airport
            : place?.country || "Choose a city"}
        </small>
      </label>
      {text !== null && (
        <div className="popup">
          {matches.map((o) => (
            <button
              key={o.name}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(o)}
            >
              {o.name} · {o.code}
            </button>
          ))}
          {!matches.length && "No matches"}
        </div>
      )}
    </div>
  );
}
function Day({ title, value, set, min = day() }) {
  return (
    <DatePicker
      selected={new Date(value + "T12:00")}
      minDate={new Date(min + "T00:00")}
      onChange={(d) => d && set(day(0, d))}
      withPortal
      customInput={
        <button type="button" className="field">
          <span>
            {title}
            <CalendarDays size={15} />
          </span>
          <strong>{nice(value)}</strong>
          <small>
            {new Date(value + "T12:00").toLocaleDateString("en", {
              weekday: "long",
            })}
          </small>
        </button>
      }
    />
  );
}
const documents = {
  Indonesia: "https://evisa.imigrasi.go.id/",
  UAE: "https://u.ae/en/information-and-services/visa-and-emirates-id",
  Maldives: "https://www.immigration.gov.mv/",
  Thailand: "https://www.thaievisa.go.th/",
  Singapore: "https://www.ica.gov.sg/",
  France: "https://france-visas.gouv.fr/",
  Switzerland: "https://www.eda.admin.ch/",
  Japan: "https://www.mofa.go.jp/j_info/visit/visa/",
};
function Utility({ visa }) {
  const [country, S] = useState("Japan"),
    [a, A] = useState("INR"),
    [b, B] = useState("USD"),
    [amount, M] = useState(1000),
    [data, D] = useState({
      rates: {
        INR: 1,
        USD: 0.012,
        EUR: 0.011,
        GBP: 0.009,
        JPY: 1.75,
        AUD: 0.018,
      },
      date: "Offline sample rates",
    });
  useEffect(() => {
    if (!visa)
      axios
        .get("https://api.frankfurter.dev/v1/latest?base=INR", {
          timeout: 5000,
        })
        .then(
          (r) =>
            r.data.rates &&
            D({ ...r.data, rates: { ...r.data.rates, INR: 1 } }),
        )
        .catch(() => {});
  }, [visa]);
  const rate = data.rates[b] / data.rates[a];
  return visa ? (
    <div className="pad">
      <Pick
        title="Travelling from India to"
        value={country}
        set={S}
        values={Object.keys(documents)}
      />
      <p>
        Entry rules depend on passport, transit and length of stay. Check
        tourist visa eligibility before booking. This planning checklist does
        not submit an application.
      </p>
      <div key={country} className="row">
        {[
          "Valid passport",
          "Photograph",
          "Return itinerary",
          "Proof of funds",
          "Accommodation",
        ].map((v) => (
          <label key={v}>
            <input type="checkbox" /> {v}
          </label>
        ))}
      </div>
      <a
        className="link"
        href={documents[country]}
        target="_blank"
        rel="noreferrer"
      >
        Official visa guidance for {country}
      </a>
    </div>
  ) : (
    <div className="row pad">
      <label className="input">
        Amount
        <input
          type="number"
          min="0"
          value={amount}
          onChange={(e) => M(Math.max(0, +e.target.value))}
        />
      </label>
      <Pick title="From" value={a} set={A} values={Object.keys(data.rates)} />
      <button
        aria-label="Swap currencies"
        onClick={() => {
          A(b);
          B(a);
        }}
      >
        <ArrowRightLeft />
      </button>
      <Pick title="To" value={b} set={B} values={Object.keys(data.rates)} />
      <div>
        <strong>
          {(amount * rate).toFixed(2)} {b}
        </strong>
        <p>
          1 {a} = {rate.toFixed(5)} {b} · {data.date}
        </p>
      </div>
    </div>
  );
}
export default function Search({ initial, editing = null }) {
  const { db, search, lang } = useTravel(),
    [q, set] = useState(initial),
    [open, O] = useState(false);
  const { type: t, round, legs } = q,
    stay = stays(t),
    flight = t === "Flights",
    holiday = t === "Holidays",
    cab = t === "Cabs",
    multi = legs.length > 0,
    origin = !stay && t !== "Activities";
  const patch = (obj) => set((prev) => ({ ...prev, ...obj }));
  const cities = db.Destinations.filter(
    (x) => !["Trains", "Buses", "Cabs"].includes(t) || x.country === "India",
  ).map((x) => ({
    ...x,
    alias: {
      Kochi: "Kerala",
      Srinagar: "Kashmir",
      Leh: "Ladakh",
      Bengaluru: "Bangalore",
    }[x.name],
  }));
  function run() {
    if (
      !cities.some((x) => x.name === q.to) ||
      (origin && !cities.some((x) => x.name === q.from))
    )
      return toast.error("Choose a listed destination");
    if (cab && !q.time) return toast.error("Choose a pickup time");
    if (origin && q.from === q.to && !(cab && q.mode !== "Outstation"))
      return toast.error("Choose different cities");
    if (
      q.start < day() ||
      ((stay || round) && q.end <= q.start) ||
      legs.some(
        (l, i) =>
          l.start < (legs[i - 1]?.start || q.start) ||
          l.to === (legs[i - 1]?.to || q.to),
      )
    )
      return toast.error("Check each date and route");
    if (
      q.infants > q.adults ||
      q.adults + q.children + q.infants > (cab ? 6 : 9)
    )
      return toast.error("Check group size and infant supervision");
    O(false);
    search(
      {
        ...q,
        tier: levels[t]?.[q.level] || q.kind || "Standard",
        count: q.adults + q.children + q.infants,
      },
      editing,
    );
  }
  const choose = (key, title, values) => (
    <Pick
      title={title}
      values={values}
      value={q[key]}
      set={(v) => patch({ [key]: v })}
    />
  );
  const counter = (k, title, min = 0) => (
    <div className="row between" key={k}>
      <span>{title}</span>
      <button onClick={() => patch({ [k]: Math.max(min, q[k] - 1) })}>−</button>
      {q[k]}
      <button
        aria-label={"Add " + title}
        onClick={() => patch({ [k]: Math.min(9, q[k] + 1) })}
      >
        +
      </button>
    </div>
  );
  return (
    <section className="panel">
      <div className="tabs">
        {Object.entries(modes).map(([name, Icon]) => (
          <button
            key={name}
            className={name === t ? "active" : ""}
            onClick={() => {
              set(defaults(name));
              O(false);
            }}
          >
            <Icon size={24} />
            {lang === "HI"
              ? {
                  Flights: "उड़ानें",
                  Hotels: "होटल",
                  Holidays: "यात्रा पैकेज",
                  Trains: "ट्रेन",
                  Buses: "बस",
                  Villas: "होमस्टे",
                  Activities: "गतिविधियाँ",
                  Cabs: "कैब",
                  Visa: "वीज़ा",
                  Currency: "मुद्रा",
                }[name]
              : labels[name] || name}
            {t === name && <motion.i layoutId="tab" />}
          </button>
        ))}
      </div>
      {["Visa", "Currency"].includes(t) ? (
        <Utility visa={t === "Visa"} />
      ) : (
        <motion.div
          key={t}
          initial={{ opacity: 0.5, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="form"
        >
          <div className="choices">
            {flight || cab ? (
              ["One Way", "Round Trip", ...(flight ? ["Multi City"] : [])].map(
                (v, i) => (
                  <button
                    key={v}
                    className={
                      i === (multi ? 2 : round ? 1 : 0) ? "chosen" : ""
                    }
                    onClick={() =>
                      patch({
                        round: i === 1,
                        legs: i === 2 ? [{ to: "Goa", start: q.end }] : [],
                      })
                    }
                  >
                    <i />
                    {v}
                  </button>
                ),
              )
            ) : (
              <b>{labels[t] || t}</b>
            )}
            {flight &&
              choose("fare", "Fare", ["Regular", "Student", "Senior Citizen"])}
            {cab &&
              choose("mode", "Journey", [
                "Outstation",
                "Local",
                "Airport transfer",
              ])}
            {t === "Trains" &&
              choose("quota", "Quota", ["General", "Tatkal", "Ladies"])}
          </div>
          <div className="fields">
            {origin && (
              <div className="origin">
                <City
                  label={cab ? "Pickup" : "From"}
                  value={q.from}
                  set={(from) => patch({ from })}
                  options={cities}
                  flight={flight}
                />
                <button
                  className="swap"
                  aria-label="Swap cities"
                  onClick={() => patch({ from: q.to, to: q.from })}
                >
                  <ArrowRightLeft size={17} />
                </button>
              </div>
            )}
            <City
              label={cab ? "Drop" : origin ? "To" : "Destination"}
              value={q.to}
              set={(to) => patch({ to, property: "" })}
              options={cities}
              flight={flight}
            />
            <Day
              title={stay ? "Check-in" : "Departure"}
              value={q.start}
              set={(start) =>
                patch({ start, end: q.end > start ? q.end : day(1, start) })
              }
            />
            {stay || round ? (
              <Day
                title={stay ? "Check-out" : "Return"}
                min={day(1, q.start)}
                value={q.end}
                set={(end) => patch({ end })}
              />
            ) : (
              flight &&
              !multi && (
                <button
                  className="field return"
                  onClick={() => patch({ round: true })}
                >
                  Return<small>+ Add return</small>
                </button>
              )
            )}
            <div className="guests">
              <button className="field" onClick={() => O(!open)}>
                <span>
                  {stay ? "Guests" : "Travellers"} <Users size={16} />
                </span>
                <strong>
                  {q.adults + q.children + q.infants}{" "}
                  {q.children + q.infants
                    ? "guests"
                    : q.adults === 1
                      ? "Adult"
                      : "Adults"}
                </strong>
                <small>
                  {levels[t]?.[q.level] ||
                    (stay || holiday
                      ? q.rooms + (t === "Villas" ? " bedroom(s)" : " room(s)")
                      : "Select travellers")}
                </small>
              </button>
              {open && (
                <div className="popup">
                  {counter("adults", "Adults", 1)}
                  {counter("children", "Children")}
                  {flight && counter("infants", "Infants")}
                  {(stay || holiday) &&
                    counter("rooms", t === "Villas" ? "Bedrooms" : "Rooms", 1)}
                  {levels[t] && (
                    <Pick
                      title="Travel class"
                      values={levels[t]}
                      value={levels[t][q.level]}
                      set={(v) => patch({ level: levels[t].indexOf(v) })}
                    />
                  )}
                  <button className="primary" onClick={() => O(false)}>
                    Done
                  </button>
                </div>
              )}
            </div>
          </div>
          {legs.map((l, i) => (
            <div className="row more" key={i}>
              <b>{legs[i - 1]?.to || q.to} to</b>
              <City
                label="Next city"
                options={cities}
                value={l.to}
                set={(to) =>
                  patch({
                    legs: legs.map((v, j) => (i === j ? { ...v, to } : v)),
                  })
                }
              />
              <Day
                title="Next flight"
                min={legs[i - 1]?.start || q.start}
                value={l.start}
                set={(start) =>
                  patch({
                    legs: legs.map((v, j) => (i === j ? { ...v, start } : v)),
                  })
                }
              />
              <button
                onClick={() => patch({ legs: legs.filter((_, j) => i !== j) })}
              >
                Remove
              </button>
            </div>
          ))}
          {multi && (
            <button
              onClick={() =>
                patch({
                  legs: [
                    ...legs,
                    { to: "Jaipur", start: day(1, legs.at(-1).start) },
                  ],
                })
              }
            >
              + Add flight
            </button>
          )}
          <div className="row more">
            {["Villas", "Buses", "Activities", "Cabs", "Holidays"].includes(
              t,
            ) &&
              choose("kind", t === "Cabs" ? "Car type" : "Category", [
                "",
                ...new Set(db[t].map((r) => r.kind)),
              ])}
            {stay &&
              choose("property", "Property", [
                "",
                ...db[t]
                  .filter((x) => !x.city || x.city === q.to)
                  .map((r) => r.name),
              ])}
            {holiday &&
              choose("duration", "Nights", ["", 2, 3, 4, 5, 6, 7, 10])}
            {(stay || holiday || t === "Activities") && (
              <label className="input">
                {stay ? "Max per night (₹)" : "Budget (₹)"}
                <input
                  type="number"
                  min="0"
                  placeholder="Any"
                  value={q.budget || ""}
                  onChange={(e) => patch({ budget: e.target.value })}
                />
              </label>
            )}
            {cab && (
              <label className="input">
                Pickup time
                <input
                  type="time"
                  value={q.time}
                  onChange={(e) => patch({ time: e.target.value })}
                />
              </label>
            )}
          </div>
          <button className="primary search" onClick={run}>
            <Lens /> {lang === "HI" ? "खोजें" : "Search"}
          </button>
        </motion.div>
      )}
    </section>
  );
}
