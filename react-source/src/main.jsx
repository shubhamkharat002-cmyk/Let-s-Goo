import React, { useEffect, useState, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter, Link } from "react-router-dom";
import { motion, useScroll, useTransform, MotionConfig } from "framer-motion";
import {
  Compass,
  BadgePercent,
  Luggage,
  Heart,
  ShoppingCart,
  UserRound,
  MapPin,
  Plane,
  ChevronRight,
  ChevronLeft,
  X,
  Menu,
} from "lucide-react";

import "swiper/css";

import { Toaster } from "react-hot-toast";

import { getPlaces } from "./service";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/600.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "./style.css";
import { Routes, Route, Navigate } from "react-router-dom";
import { Provider, useTravel } from "./store";
import { Auth, GoogleSignIn, Dashboard } from "./Account";
import { Cart, Checkout, Confirmed } from "./Booking";
import { Home, Footer, Offers, SubmitForm, pages } from "./Home";
import { Results, Details } from "./Products";
import "./upgrade.css";
const Admin = lazy(() => import("./Admin"));
function Header() {
  const {
      cart,
      wishlist,
      go,
      loc,
      user,
      login,
      profile,
      lang,
      language,
      currency,
      currencySet,
    } = useTravel(),
    [open, O] = useState(""),
    [compact, C] = useState(false);
  useEffect(() => {
    O("");
    window.scrollTo(0, 0);
  }, [loc.key]);
  useEffect(() => {
    function scroll() {
      C(window.scrollY > 120);
    }
    window.addEventListener("scroll", scroll);
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  const hi = lang === "HI";
  return (
    <>
      <header className={compact ? "compact" : ""}>
        <div className="wrap bar">
          <Link className="logo" to="/">
            <svg width="44" height="46" viewBox="0 0 44 46">
              <path
                fill="#008cff"
                d="M22 44C17 38 4 25 4 18a18 18 0 1 1 36 0c0 8-13 21-18 26"
              />
              <path
                d="M2 33Q14 34 28 13"
                stroke="#ff8a34"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
              />
              <Plane x="10" y="7" color="white" fill="white" />
            </svg>
            Let's <em>Go</em>
          </Link>
          <nav
            className={open === "menu" ? "expanded" : ""}
            onClick={(e) => {
              if (e.target.closest("a")) O("");
            }}
          >
            <Link to="/property">{hi ? "होटल जोड़ें" : "List your property"}</Link>
            <Link to="/offers">
              <BadgePercent />
              {hi ? "ऑफर" : "Offers"}
            </Link>
            <Link to="/trips">
              <Luggage />
              {hi ? "यात्राएँ" : "My Trips"}
            </Link>
            <select
              aria-label="Navigation language"
              value={lang}
              onChange={(e) => language(e.target.value)}
            >
              <option value="EN">EN</option>
              <option value="HI">हिन्दी</option>
            </select>
            <select
              aria-label="Display currency (indicative)"
              value={currency}
              onChange={(e) => currencySet(e.target.value)}
            >
              {["INR", "USD", "EUR", "GBP"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </nav>
          <Link aria-label="Wishlist" to="/saved">
            <Heart />
            {!!wishlist.length && <b>{wishlist.length}</b>}
          </Link>
          <Link aria-label="Cart" to="/cart">
            <ShoppingCart />
            {!!cart.length && (
              <motion.b
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                key={cart.length}
              >
                {cart.length}
              </motion.b>
            )}
          </Link>
          <button
            aria-label="Account"
            className="primary login"
            onClick={() => O(open === "account" ? "" : "account")}
          >
            {user ? <span>{profile.avatar}</span> : <UserRound />}
            {user ? profile.name : hi ? "लॉग इन" : "Login / Sign up"}
          </button>
          <button
            className="mobile"
            aria-label="Menu"
            onClick={() => O(open === "menu" ? "" : "menu")}
          >
            <Menu />
          </button>
          {open === "account" &&
            (user ? (
              <div className="popup account">
                {[
                  "Overview",
                  "My Profile",
                  "My Trips",
                  "Wishlist",
                  "Payment History",
                  "Settings",
                ].map((v) => (
                  <Link key={v} to={"/dashboard/" + encodeURIComponent(v)}>
                    {v}
                  </Link>
                ))}
                {user === "Admin" && <Link to="/admin">Admin dashboard</Link>}
                <button
                  onClick={() => {
                    if (confirm("Log out?")) {
                      login(null);
                      O("");
                      go("/");
                    }
                  }}
                >
                  Logout
                </button>
              </div>
            ) : (
              <dialog
                ref={(el) => {
                  if (el && !el.open) el.showModal();
                }}
                onCancel={() => O("")}
              >
                <button
                  className="close"
                  aria-label="Close"
                  onClick={() => O("")}
                >
                  <X />
                </button>
                <Auth close={() => O("")} />
              </dialog>
            ))}
        </div>
      </header>
      <div className="bottom">
        <Link to="/">
          <Compass />
          Explore
        </Link>
        <Link to="/offers">
          <BadgePercent />
          Offers
        </Link>
        <Link to="/trips">
          <Luggage />
          Trips
        </Link>
        <Link to="/dashboard">
          <UserRound />
          Profile
        </Link>
      </div>
    </>
  );
}
function Hero() {
  const [i, set] = useState(0),
    [photo, title] = [
      ["6", "Rangdum, Ladakh"],
      ["u3", "Backwaters, Kerala"],
      ["p7", "Goa"],
      ["u1", "Jaipur, Rajasthan"],
    ][i];
  const { scrollY } = useScroll(),
    y = useTransform(scrollY, [0, 500], [0, 68]);
  return (
    <div className="hero">
      <motion.div className="sky" style={{ y }}>
        <motion.img
          key={photo}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65 }}
          src={import.meta.env.BASE_URL + photo + ".webp"}
          alt={title}
        />
      </motion.div>
      <div className="wrap stage">
        <h1>
          One India.
          <br />
          Endless Journeys<span>.</span>
        </h1>
        <svg viewBox="0 0 340 140" className="route">
          <motion.path
            initial={{ strokeDashoffset: 120 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            d="M6 122Q84 120 136 60 C180 4 84 9 120 60 S238 59 298 24"
            stroke="white"
            strokeWidth="2"
            fill="none"
            strokeDasharray="6 6"
          />
          <Plane
            x="286"
            y="0"
            size="44"
            fill="white"
            transform="rotate(16 308 22)"
          />
        </svg>
        <div className="caption">
          <MapPin size={17} />
          {title}
          <button aria-label="Previous photo" onClick={() => set((i + 3) % 4)}>
            <ChevronLeft />
          </button>
          <button aria-label="Next photo" onClick={() => set((i + 1) % 4)}>
            <ChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
}
function Screens() {
  const { loc } = useTravel();
  const home = loc.pathname === "/";
  return (
    <>
      <Header />
      {home && <Hero />}
      <main className={"wrap " + (home ? "" : "page")}>
        <Suspense fallback={<div className="animate-pulse h-72 bg-blue-100" />}>
          <Routes location={loc} key={loc.key}>
            <Route path="/" element={<Home />} />
            <Route path="/offers" element={<Offers />} />
            <Route path="/results" element={<Results />} />
            <Route path="/details" element={<Details />} />
            <Route path="/saved" element={<Cart saved />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/confirmed/:id" element={<Confirmed />} />
            {["login", "signup", "forgot", "account"].map((p) => (
              <Route key={p} path={"/" + p} element={<Auth />} />
            ))}
            <Route path="/google-signin" element={<GoogleSignIn />} />
            <Route path="/dashboard/*" element={<Dashboard />} />
            <Route path="/trips" element={<Dashboard />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/contact" element={<SubmitForm />} />
            <Route path="/property" element={<SubmitForm hotel />} />
            {Object.entries(pages).map(([k, v]) => (
              <Route
                key={k}
                path={"/info/" + k}
                element={
                  <article>
                    <h2>{k}</h2>
                    <p>{v}</p>
                  </article>
                }
              />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <Toaster />
    </>
  );
}
function App() {
  const [places, P] = useState([]);
  useEffect(() => {
    getPlaces()
      .then(P)
      .catch(() => P(null));
  }, []);
  if (!places)
    return (
      <button onClick={() => location.reload()}>Reload destinations</button>
    );
  return places.length ? (
    <Provider places={places}>
      <Screens />
    </Provider>
  ) : (
    <div className="animate-pulse h-96 bg-blue-100" />
  );
}
const Router = import.meta.env.MODE === "live" ? HashRouter : BrowserRouter;
createRoot(document.getElementById("root")).render(
  <MotionConfig reducedMotion="user">
    <Router>
      <App />
    </Router>
  </MotionConfig>,
);
