import React, { useState, useContext, lazy, Suspense } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useTravel, AuthContext, uid, asset } from "./store";
import { day, defaults } from "./service";
import { Ticket, totalOf, stateOf, Empty, Cart } from "./Booking";
import { Pick } from "./Search";
const Budget = lazy(() => import("./Budget"));
export function Auth({ close }) {
  const { go, loc, edit, profile, db, change } = useTravel(),
    { login } = useContext(AuthContext);
  const [stage, S] = useState(
      loc.pathname === "/signup"
        ? "Create account"
        : loc.pathname === "/forgot"
          ? "Forgot password"
          : "Login",
    ),
    [show, H] = useState(false);
  const { register, watch, handleSubmit, reset } = useForm({
    shouldUnregister: true,
  });
  const signup = stage === "Create account",
    normal = stage === "Login",
    otp = stage === "Verify OTP",
    forgot = stage === "Forgot password",
    password = watch("password") || "";
  function move(s) {
    reset();
    S(s);
  }
  function enter(role, remember = false) {
    login(role, remember);
    toast.success("Signed in · Demo");
    if (close && role !== "Admin") {
      close();
      return;
    }
    go(role === "Admin" ? "/admin" : loc.state?.back || "/", { replace: true });
  }
  function submit(v) {
    if (forgot) return move("Verify OTP");
    if (otp)
      return v.code === "426810"
        ? move("Reset password")
        : toast.error("Enter the displayed demo code");
    if (!normal && v.password !== v.repeat)
      return toast.error("Passwords must match");
    if (signup) {
      const name = v.full.trim().split(" ")[0];
      edit({ ...profile, name });
      change("Users", [
        { id: uid(), name, status: "Active", date: day() },
        ...db.Users,
      ]);
    }
    if (!normal && !signup) {
      toast.success("Demo reset complete");
      return move("Login");
    }
    enter("User", v.remember);
  }
  function googleSignIn() {
    if (close) close();
    go("/google-signin", {
      state: { back: loc.state?.back || "/" },
    });
  }
  return (
    <div className="auth box">
      <div style={{ backgroundImage: "url(" + asset("u3") + ")" }} />
      <form className="pad" onSubmit={handleSubmit(submit)} autoComplete="off">
        <h2>{stage}</h2>
        <p>
          Simulation only. Use fictional details. Passwords are never stored or
          verified.
        </p>
        {signup && (
          <>
            <input
              placeholder="Full name"
              required
              pattern=".*\S.*"
              {...register("full")}
            />
            <input
              type="email"
              placeholder="Email"
              required
              {...register("email")}
            />
            <input
              placeholder="10-digit mobile"
              required
              pattern="[6-9][0-9]{9}"
              {...register("phone")}
            />
          </>
        )}
        {(normal || forgot) && (
          <input
            placeholder="Email or mobile"
            pattern="([6-9][0-9]{9}|.+@.+[.].+)"
            required
            {...register("contact")}
          />
        )}
        {otp ? (
          <input
            required
            placeholder="Demo OTP · 426810"
            {...register("code")}
          />
        ) : (
          !forgot && (
            <>
              <input
                required
                minLength="8"
                type={show ? "text" : "password"}
                placeholder="Demo password · 8+ characters"
                autoComplete="new-password"
                {...register("password")}
              />
              <button type="button" className="link" onClick={() => H(!show)}>
                {show ? "Hide" : "Show"} password
              </button>
              {!normal && (
                <>
                  <p>
                    Strength ·{" "}
                    {password.length < 8
                      ? "Weak"
                      : password.length > 11 && /\d/.test(password)
                        ? "Strong"
                        : "Medium"}
                  </p>
                  <input
                    required
                    type={show ? "text" : "password"}
                    placeholder="Confirm password"
                    {...register("repeat")}
                  />
                </>
              )}
            </>
          )
        )}
        {signup && (
          <label>
            <input type="checkbox" required /> I accept demo terms. No
            reservation is made.
          </label>
        )}
        {normal && (
          <div className="row between">
            <label>
              <input type="checkbox" {...register("remember")} /> Remember me
            </label>
            <button type="button" onClick={() => move("Forgot password")}>
              Forgot password?
            </button>
          </div>
        )}
        <button className="primary my-4 w-full">{stage}</button>
        {normal && (
          <button
            type="button"
            className="google-sign-in w-full"
            onClick={googleSignIn}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M21.35 12.18c0-.71-.06-1.24-.19-1.77H12v3.22h5.37a4.61 4.61 0 0 1-2 3.02v2.38h3.23c1.89-1.74 2.75-4.31 2.75-6.85Z" />
              <path fill="#34A853" d="M12 21.72c2.7 0 4.96-.89 6.61-2.41l-3.23-2.38c-.89.6-2.03.95-3.38.95-2.6 0-4.8-1.76-5.59-4.12H3.07v2.46A9.37 9.37 0 0 0 12 21.72Z" />
              <path fill="#FBBC05" d="M6.41 13.76a5.66 5.66 0 0 1 0-3.52V7.78H3.07a9.37 9.37 0 0 0 0 8.44l3.34-2.46Z" />
              <path fill="#EA4335" d="M12 6.12c1.47 0 2.79.51 3.83 1.51l2.84-2.84A9.03 9.03 0 0 0 12 2.28a9.37 9.37 0 0 0-8.93 6.5l3.34 2.46C7.2 7.88 9.4 6.12 12 6.12Z" />
            </svg>
            Continue with Google
          </button>
        )}
        <div className="row">
          <button
            type="button"
            className="link"
            onClick={() => move(normal ? "Create account" : "Login")}
          >
            {normal ? "Create account" : "Back to login"}
          </button>
          {normal && (
            <>
              <button
                className="chip"
                type="button"
                onClick={() => enter("User")}
              >
                Demo login
              </button>
              <button
                className="chip"
                type="button"
                onClick={() => enter("Admin")}
              >
                Demo admin
              </button>
            </>
          )}
        </div>
      </form>
    </div>
  );
}
export function GoogleSignIn() {
  const { go, loc, login, profile, edit } = useTravel();
  const [email, setEmail] = useState("");

  function submit(event) {
    event.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) return;
    const name =
      cleanEmail
        .split("@")[0]
        .split(/[._-]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ") || "Google Traveller";
    edit({ ...profile, name, avatar: "🌄" });
    login("User");
    toast.success("Signed in with Google · Demo");
    go(loc.state?.back || "/", { replace: true });
  }

  return (
    <section className="google-account-page box">
      <svg
        width="48"
        height="48"
        viewBox="0 0 24 24"
        aria-label="Google"
        role="img"
      >
        <path fill="#4285F4" d="M21.35 12.18c0-.71-.06-1.24-.19-1.77H12v3.22h5.37a4.61 4.61 0 0 1-2 3.02v2.38h3.23c1.89-1.74 2.75-4.31 2.75-6.85Z" />
        <path fill="#34A853" d="M12 21.72c2.7 0 4.96-.89 6.61-2.41l-3.23-2.38c-.89.6-2.03.95-3.38.95-2.6 0-4.8-1.76-5.59-4.12H3.07v2.46A9.37 9.37 0 0 0 12 21.72Z" />
        <path fill="#FBBC05" d="M6.41 13.76a5.66 5.66 0 0 1 0-3.52V7.78H3.07a9.37 9.37 0 0 0 0 8.44l3.34-2.46Z" />
        <path fill="#EA4335" d="M12 6.12c1.47 0 2.79.51 3.83 1.51l2.84-2.84A9.03 9.03 0 0 0 12 2.28a9.37 9.37 0 0 0-8.93 6.5l3.34 2.46C7.2 7.88 9.4 6.12 12 6.12Z" />
      </svg>
      <h2>Sign in with Google</h2>
      <p>
        Demo account screen. Use a fictional Google email to continue. No
        Google credentials are sent or stored.
      </p>
      <form onSubmit={submit}>
        <label htmlFor="google-email">Email</label>
        <input
          id="google-email"
          type="email"
          required
          placeholder="traveller@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <button className="primary w-full" type="submit">
          Continue
        </button>
      </form>
      <button type="button" className="link" onClick={() => go("/login")}>
        Back to login
      </button>
    </section>
  );
}
export function Dashboard() {
  const {
    db,
    change,
    go,
    loc,
    profile,
    edit,
    trips,
    fmt,
    login,
    user,
    search,
  } = useTravel();
  const page = decodeURIComponent(
    loc.pathname.split("/")[2] ||
      (loc.pathname === "/trips" ? "My Trips" : "Overview"),
  );
  const states = ["Upcoming", "Completed", "Cancelled"],
    sections = [
      "Overview",
      "My Profile",
      "My Trips",
      ...states,
      "Wishlist",
      "Payment History",
      "My Reviews",
      "Notifications",
      "Settings",
    ];
  const reviews = db.Reviews.filter((r) => r.mine),
    visible = trips.filter(
      (t) => !states.includes(page) || stateOf(t) === page,
    );
  return (
    <div className="layout">
      <aside className="box side">
        <h3>
          {profile.avatar} {profile.name}
        </h3>
        {sections.map((s) => (
          <button
            key={s}
            className={page === s ? "selected" : ""}
            onClick={() => go("/dashboard/" + encodeURIComponent(s))}
          >
            {s}
          </button>
        ))}
        <button
          onClick={() => {
            if (!user) go("/login", { state: { back: loc.pathname } });
            else if (confirm("Log out of this demo?")) {
              login(null);
              go("/");
            }
          }}
        >
          {user ? "Logout" : "Sign in"}
        </button>
      </aside>
      <section>
        <h2>{page}</h2>
        {page === "Overview" && (
          <>
            <h3>Welcome, {profile.name}</h3>
            <div className="stats">
              {["Bookings", ...states].map((s, i) => (
                <article key={s}>
                  {s}
                  <strong>
                    {i
                      ? trips.filter((t) => stateOf(t) === s).length
                      : trips.length}
                  </strong>
                </article>
              ))}
            </div>
            <h3>
              Total demo spending ·{" "}
              {fmt(
                trips
                  .filter((t) => stateOf(t) !== "Cancelled")
                  .reduce((a, t) => a + totalOf(t), 0),
              )}
            </h3>
            {!!trips.length && (
              <Suspense>
                <Budget
                  trips={trips.filter((t) => stateOf(t) !== "Cancelled")}
                />
              </Suspense>
            )}
            <p>Recommended for you</p>
            {db.Destinations.slice(0, 4).map((x) => (
              <button
                className="chip"
                key={x.id}
                onClick={() => search(defaults("Holidays", x.name))}
              >
                {x.name}
              </button>
            ))}
            <h3>Recent bookings</h3>
          </>
        )}
        {["Overview", "My Trips", ...states, "Payment History"].includes(
          page,
        ) &&
          (visible.length ? (
            visible
              .slice(0, page === "Overview" ? 2 : undefined)
              .map((t) => <Ticket t={t} key={t.id} />)
          ) : (
            <Empty text="No bookings here yet" />
          ))}
        {page === "My Profile" && (
          <form
            className="box"
            onSubmit={(e) => {
              e.preventDefault();
              edit({
                ...profile,
                ...Object.fromEntries(new FormData(e.target)),
              });
              toast.success("Profile updated");
            }}
          >
            <label>
              Display name
              <input
                required
                maxLength="20"
                defaultValue={profile.name}
                name="name"
              />
            </label>
            <label>
              Avatar
              <select defaultValue={profile.avatar} name="avatar">
                {["🌄", "🏝️", "🌻", "🧳"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <button className="primary mt-4">Save profile</button>
          </form>
        )}
        {page === "Wishlist" && <Cart saved />}
        {page === "Settings" && (
          <article>
            <label>
              <input
                type="checkbox"
                checked={profile.alerts}
                onChange={() => edit({ ...profile, alerts: !profile.alerts })}
              />{" "}
              Show local booking notifications
            </label>
          </article>
        )}
        {page === "Notifications" && (
          <article>
            {profile.alerts
              ? trips.length
                ? trips.map((t) => (
                    <p key={t.id}>
                      {t.id} · {stateOf(t)}
                    </p>
                  ))
                : "No notifications yet"
              : "Notifications disabled"}
          </article>
        )}
        {page === "My Reviews" && (
          <>
            <form
              className="box"
              onSubmit={(e) => {
                e.preventDefault();
                const data = Object.fromEntries(new FormData(e.target));
                change("Reviews", [
                  { ...data, mine: true, id: uid(), name: profile.name },
                  ...db.Reviews,
                ]);
                e.target.reset();
              }}
            >
              <select name="to">
                {db.Destinations.map((p) => (
                  <option key={p.id}>{p.name}</option>
                ))}
              </select>
              <input
                aria-label="Rating"
                type="number"
                defaultValue={5}
                name="rating"
                min="1"
                max="5"
                required
              />
              <input
                required
                name="details"
                placeholder="Write a demo review"
              />
              <button className="primary">Add review</button>
            </form>
            {reviews.map((x) => (
              <article key={x.id}>
                {x.details} · {x.rating}★{" "}
                <button
                  onClick={() =>
                    change(
                      "Reviews",
                      db.Reviews.filter((r) => r.id !== x.id),
                    )
                  }
                >
                  Remove
                </button>
              </article>
            ))}
          </>
        )}
      </section>
    </div>
  );
}
