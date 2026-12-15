import React, { useState, useContext, useEffect, createContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { defaults, seed, identity, offers, totals, day } from "./service";
const Travel = createContext(null);
export const AuthContext = createContext(null);
export const useTravel = () => useContext(Travel);
export const asset = (name) =>
  import.meta.env.BASE_URL + (name || "plane") + ".webp";
export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
function read(key, fallback, storage = localStorage) {
  try {
    return JSON.parse(storage.getItem("lg-" + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function useSaved(key, initial) {
  const [value, set] = useState(() => read(key, initial));
  useEffect(() => {
    try {
      localStorage.setItem("lg-" + key, JSON.stringify(value));
    } catch {
      toast.error("Storage full. Changes may be lost.");
    }
  }, [value]);
  return [value, set];
}
export function Provider({ places, children }) {
  const go = useNavigate(),
    loc = useLocation();
  const [db, setDB] = useSaved(
      "catalog2",
      React.useMemo(() => seed(places), [places]),
    ),
    [q, Q] = useSaved("search2", defaults()),
    [recent, R] = useSaved("recent", []),
    [cart, C] = useSaved("cart", []),
    [wishlist, W] = useSaved(
      "wish2",
      read("saved", []).map((name) => ({ type: "Destination", name })),
    ),
    [trips, T] = useSaved("trips", []),
    [code, apply] = useSaved("coupon", ""),
    [currency, currencySet] = useSaved("currency", "INR"),
    [lang, language] = useSaved("lang", "EN"),
    [profile, edit] = useSaved("profile", {
      name: "Traveller",
      avatar: "🌄",
      alerts: true,
    }),
    [user, U] = useState(() =>
      read("auth", read("auth", null, sessionStorage)),
    ),
    [editIndex, editing] = useState(null);
  const login = (role, remember = false) => {
    for (const s of [localStorage, sessionStorage]) s.removeItem("lg-auth");
    if (role)
      (remember ? localStorage : sessionStorage).setItem(
        "lg-auth",
        JSON.stringify(role),
      );
    U(role);
  };
  const fmt = (n) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "INR" ? 0 : 2,
    }).format(
      n * ({ INR: 1, USD: 0.012, EUR: 0.011, GBP: 0.009 }[currency] || 1),
    );
  const change = (section, list) =>
    setDB((prev) => ({ ...prev, [section]: list }));
  function search(query, editingItem = null) {
    const next = { ...query };
    if (next.start < day()) {
      next.start = day(1);
      next.end = day(4);
    }
    Q(next);
    editing(editingItem);
    R(
      [
        next,
        ...recent.filter((x) => JSON.stringify(next) !== JSON.stringify(x)),
      ].slice(0, 5),
    );
    go("/results");
  }
  function add(x, buy = false) {
    const idx =
      loc.pathname === "/results"
        ? editIndex
        : loc.pathname === "/details"
          ? (loc.state?.editing ?? null)
          : null;
    if (cart.some((v, i) => i !== idx && identity(v) === identity(x))) {
      toast("Already in your cart");
      go("/cart");
      return;
    }
    C(
      idx === null || !cart[idx]
        ? [...cart, x]
        : cart.map((v, i) => (i === idx ? x : v)),
    );
    editing(null);
    toast.success(idx === null ? "Added to cart" : "Updated booking");
    go(buy ? "/checkout" : "/cart");
  }
  const liked = (x) =>
    wishlist.some(
      (w) => w.type === x.type && w.name === x.name && w.to === x.to,
    );
  const toggle = (x) =>
    W(
      liked(x)
        ? wishlist.filter(
            (w) => !(w.type === x.type && w.name === x.name && w.to === x.to),
          )
        : [x, ...wishlist],
    );
  const bill = totals(
    cart,
    db.Coupons.find((c) => c.name === code),
  );
  function finish(method, form) {
    const booking = {
      id: "LG" + uid().toUpperCase(),
      date: day(),
      status: "Confirmed",
      method,
      items: cart,
      ...bill,
    };
    T([booking, ...trips]);
    C([]);
    apply("");
    go("/confirmed/" + booking.id, {
      replace: true,
      state: {
        names: Object.keys(form)
          .filter((k) => k.startsWith("name"))
          .map((k) => form[k]),
      },
    });
  }
  const value = {
    db,
    setDB,
    change,
    go,
    loc,
    q,
    Q,
    search,
    editIndex,
    recent,
    R,
    wishlist,
    W,
    toggle,
    liked,
    cart,
    C,
    add,
    code,
    apply,
    bill,
    trips,
    T,
    finish,
    currency,
    currencySet,
    fmt,
    lang,
    language,
    profile,
    edit,
    user,
    login,
    place: (name) => db.Destinations.find((x) => x.name === name),
  };
  return (
    <AuthContext.Provider value={{ user, login }}>
      <Travel.Provider value={value}>{children}</Travel.Provider>
    </AuthContext.Provider>
  );
}
