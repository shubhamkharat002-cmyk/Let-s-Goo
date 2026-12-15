import React, { lazy, Suspense, useState } from "react";
import { motion } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { ChevronLeft, ChevronRight, Plane } from "lucide-react";
import toast from "react-hot-toast";
import { asset, useTravel, uid } from "./store";
import { offers, defaults, day, themes, serviceTypes } from "./service";
import { PackageCard, HeartButton } from "./Products";
import Search from "./Search";
const Map = lazy(() => import("./ExploreMap"));
export function Rail({ title, items, render, cols = 3 }) {
  const [swiper, S] = useState();
  if (!items.length) return null;
  return (
    <motion.section
      initial={{ opacity: 0, y: 9 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "120px" }}
    >
      <div className="heading">
        <h2>{title}</h2>
        <button
          aria-label={"Previous " + title}
          onClick={() => swiper.slidePrev()}
        >
          <ChevronLeft />
        </button>
        <button aria-label={"Next " + title} onClick={() => swiper.slideNext()}>
          <ChevronRight />
        </button>
      </div>
      <Swiper
        onSwiper={S}
        spaceBetween={16}
        slidesPerView={cols === 5 ? 1.85 : 1.1}
        breakpoints={{
          680: { slidesPerView: cols === 5 ? 3.4 : 2.1 },
          1040: { slidesPerView: cols },
        }}
        rewind
      >
        {items.map((x, i) => (
          <SwiperSlide key={x.id || i}>{render(x, i)}</SwiperSlide>
        ))}
      </Swiper>
    </motion.section>
  );
}
const regions = { Kochi: "Kerala", Srinagar: "Kashmir", Leh: "Ladakh" };
function Destination({ p, i }) {
  const { search, fmt } = useTravel();
  return (
    <div className="card">
      <button onClick={() => search(defaults("Holidays", p.name))}>
        <img loading="lazy" src={asset(p.photo)} alt="" />
        <strong>
          {regions[p.name] || p.name}
          <small>
            From {fmt((p.country === "India" ? 10800 : 25920) + i * 215)} · ★{" "}
            {(4.9 - (i % 5) / 10).toFixed(1)}
          </small>
          <small>Explore {p.name}</small>
        </strong>
      </button>
      <HeartButton x={{ name: p.name, type: "Destination" }} />
    </div>
  );
}
export function Offers() {
  const { db, apply, go, loc } = useTravel(),
    [filter, F] = useState("All Offers");
  return (
    <div className="promo box">
      <div className="row">
        {[
          "All Offers",
          "Flights",
          "Hotels",
          "Holidays",
          "Buses",
          "Trains",
          "Cabs",
        ].map((v) => (
          <button
            key={v}
            className={filter === v ? "selected chip" : "chip"}
            onClick={() => F(v)}
          >
            {v}
          </button>
        ))}
      </div>
      <Rail
        title="Special offers"
        items={db.Coupons.filter(
          (c) =>
            c.expiry >= day() &&
            (filter === "All Offers" || c.type === filter || c.type === "All"),
        )}
        render={(c, i) => (
          <div className="deal">
            <img
              src={asset(
                ["plane", "u1", "p7", "6", "hotel1", "car", "train"][i % 7],
              )}
              alt=""
            />
            <div>
              <h3>
                {c.unit === "%" ? c.amount + "%" : "₹" + c.amount} off ·{" "}
                {c.type}
              </h3>
              <button
                className="link"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(c.name);
                    toast.success("Copied");
                  } catch {
                    prompt("Copy coupon", c.name);
                  }
                }}
              >
                {c.name} · Copy
              </button>
              <p>Ends {c.expiry}</p>
              <details>
                <summary>View details</summary>Save on{" "}
                {c.type === "All" ? "any booking" : c.type}. One coupon per
                cart. Taxes extra.
                <button
                  className="link"
                  onClick={() => {
                    apply(c.name);
                    toast.success("Coupon selected");
                    if (loc.pathname === "/offers")
                      window.history.state?.idx ? go(-1) : go("/");
                  }}
                >
                  Use this code
                </button>
              </details>
            </div>
          </div>
        )}
      />
    </div>
  );
}
export function Home() {
  const { q, Q, db, recent, R, search, place, fmt, go, lang } = useTravel();
  const cities = db.Destinations,
    domestic = cities.filter((p) => p.country === "India");
  const recommendations = recent[0]?.to || "Goa";
  const month = new Date().getMonth(),
    season = (
      month >= 3 && month <= 8
        ? ["Manali", "Darjeeling", "Ooty", "Leh", "Shimla"]
        : ["Goa", "Jaipur", "Kochi", "Agra", "Udaipur"]
    )
      .map(place)
      .filter(Boolean);
  const routes = [
    ["Mumbai", "New Delhi"],
    ["New Delhi", "Goa"],
    ["Mumbai", "Bengaluru"],
    ["Pune", "Jaipur"],
    ["New Delhi", "Manali"],
    ["Mumbai", "Dubai"],
  ];
  return (
    <>
      <Search initial={q} />
      {!!recent.length && (
        <section>
          <div className="row between">
            <h3>Recent searches</h3>
            <button
              className="link"
              onClick={() => {
                R([]);
                Q(defaults());
                go("/");
              }}
            >
              Clear history
            </button>
          </div>
          {recent.map((r, i) => (
            <button key={i} className="chip" onClick={() => search(r)}>
              {r.type} · {r.from && r.from + " → "}
              {r.to} · {r.start}
            </button>
          ))}
        </section>
      )}
      <Rail
        title={lang === "HI" ? "लोकप्रिय स्थान" : "Trending destinations"}
        items={cities}
        cols={5}
        render={(p, i) => <Destination p={p} i={i} />}
      />
      <Offers />
      <Rail
        title="Trending holiday packages"
        items={cities.slice(0, 9)}
        render={(p, i) => (
          <PackageCard x={offers(defaults("Holidays", p.name), db)[i % 4]} />
        )}
      />
      <section>
        <h2>Explore by interest</h2>
        <div className="interests">
          {themes.map((v, i) => {
            const p =
              place(
                [
                  "Udaipur",
                  "Rishikesh",
                  "Goa",
                  "Manali",
                  "Andaman",
                  "Leh",
                  "Kochi",
                  "Jaipur",
                  "Rishikesh",
                  "Shimla",
                  "Japan",
                  "Agra",
                ][i],
              ) || cities[0];
            return (
              <button
                key={v}
                onClick={() =>
                  search({ ...defaults("Holidays", p?.name), kind: v })
                }
              >
                <img loading="lazy" src={asset(p?.photo)} alt="" />
                {v}
              </button>
            );
          })}
        </div>
      </section>
      <Rail
        title={"Stays in " + recommendations}
        items={offers(defaults("Hotels", recommendations), db)}
        render={(x) => <PackageCard x={x} />}
      />
      <section>
        <h2>Popular flight routes</h2>
        <div className="grid3">
          {routes.map(([from, to]) => {
            const query = { ...defaults("Flights", to), from },
              x = offers(query, db)[0];
            return (
              x && (
                <button
                  className="box row"
                  key={from + to}
                  onClick={() => search(query)}
                >
                  <Plane size={20} />
                  <b>
                    {from} → {to}
                  </b>
                  <small>
                    {x.duration} min · {fmt(x.price)}
                  </small>
                </button>
              )
            );
          })}
        </div>
      </section>
      <Rail
        title={
          "Where to go in " + new Date().toLocaleString("en", { month: "long" })
        }
        items={season}
        cols={5}
        render={(p, i) => <Destination p={p} i={i} />}
      />
      <Suspense fallback={<div className="animate-pulse h-64" />}>
        <Map
          places={domestic.map((p) => [
            p.name,
            p.code,
            p.airport,
            p.photo,
            p.lat,
            p.lng,
            p.details,
          ])}
          plan={(to) => search(defaults("Holidays", to))}
        />
      </Suspense>
      <Rail
        title="Traveller reviews · Demo"
        items={db.Reviews}
        render={(x) => (
          <article>
            <div className="row">
              <span className="avatar">{x.name.slice(0, 1)}</span>
              <b>
                {x.name} · {x.to}
              </b>{" "}
              ★ {x.rating}
            </div>
            <p>{x.details}</p>
          </article>
        )}
      />
      <Rail
        title="Travel guides"
        items={db.Blogs}
        render={(x) => (
          <article className="product">
            <img src={asset(place(x.to)?.photo)} alt="" />
            <div className="pad">
              <h3>{x.name}</h3>
              <details>
                <summary>Read more</summary>
                <p>{x.details}</p>
              </details>
            </div>
          </article>
        )}
      />
      <section className="box row between">
        <h3>Get monthly travel ideas</h3>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            e.target.reset();
            toast.success("Demo subscription confirmed · No emails sent");
          }}
        >
          <input
            aria-label="Email for newsletter"
            required
            type="email"
            placeholder="Email address"
          />
          <button className="primary">Subscribe</button>
        </form>
      </section>
    </>
  );
}
export const pages = {
  About:
    "Let's Go is a travel planning demo based in India. Browse sample fares and itineraries. No real tickets are issued.",
  Privacy:
    "This demo stores preferences, cart, reviews and bookings in this browser. Use fictional information. Clear site data to remove it. Exchange rates come from Frankfurter and weather from Open-Meteo.",
  Terms:
    "All fares and availability are illustrative. Do not rely on the itineraries for actual travel.",
  Cancellation:
    "Open My Trips to cancel a future order when all items qualify. No cancellation on the travel date.",
  Refunds:
    "Eligible cancellations show a simulated refund immediately in payment history. No funds move.",
  FAQs: "How do I book? Search, select an option and add it to the cart. Can I pay? Only demo payments are available. Where are my trips? Open My Trips on this same browser.",
};
export function Footer() {
  const { search, go, db } = useTravel();
  return (
    <footer>
      <div className="wrap">
        <div className="grid4">
          <div>
            <h3>Let's Go</h3>
            <p>One India. Endless Journeys.</p>
            <button onClick={() => go("/contact")}>Support · Contact us</button>
            <p>{db.Settings[0]?.details}</p>
            <button
              onClick={() =>
                navigator.share
                  ? navigator.share({ url: location.href }).catch(() => {})
                  : prompt("Share this link on social media", location.href)
              }
            >
              Share on social media
            </button>
          </div>
          <div>
            <b>Information</b>
            {Object.keys(pages).map((k) => (
              <button key={k} onClick={() => go("/info/" + k)}>
                {k}
              </button>
            ))}
          </div>
          <div>
            <b>Booking services</b>
            {serviceTypes.map((k) => (
              <button key={k} onClick={() => search(defaults(k))}>
                {k}
              </button>
            ))}
          </div>
          <div>
            <b>Popular destinations</b>
            {db.Destinations.slice(0, 6).map((x) => (
              <button
                key={x.id}
                onClick={() => search(defaults("Holidays", x.name))}
              >
                {x.name}
              </button>
            ))}
            <button onClick={() => go("/admin")}>Admin dashboard</button>
          </div>
        </div>
        <div className="row between">
          <span>
            © {new Date().getFullYear()} Let's Go · Demo authentication,
            availability, reviews, bookings and payments.{" "}
            <a href={import.meta.env.BASE_URL + "credits.txt"}>Photo credits</a>
          </span>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}
export function SubmitForm({ hotel }) {
  const { db, change, go, search } = useTravel();
  return (
    <form
      className="box simple"
      onSubmit={(e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.target));
        if (hotel) {
          change("Hotels", [
            {
              ...data,
              id: uid(),
              kind: "Hotel",
              rating: 4,
              rank: 0,
              rate: +data.rate,
            },
            ...db.Hotels,
          ]);
          search({ ...defaults("Hotels", data.city), property: data.name });
        } else {
          change("Contact Queries", [
            { ...data, status: "Open", id: uid() },
            ...db["Contact Queries"],
          ]);
          go("/");
        }
        toast.success("Demo saved on this device");
      }}
    >
      <h2>{hotel ? "List your property" : "Contact support"}</h2>
      <p>Local demo only. Do not include personal information.</p>
      <input
        name="name"
        required
        placeholder={hotel ? "Hotel name" : "Subject"}
      />
      {hotel ? (
        <>
          <select name="city">
            {db.Destinations.map((x) => (
              <option key={x.id}>{x.name}</option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            required
            name="rate"
            placeholder="Nightly rate in INR"
          />
        </>
      ) : (
        <textarea required name="details" placeholder="Message" />
      )}
      <button className="primary mt-5">Submit</button>
    </form>
  );
}
