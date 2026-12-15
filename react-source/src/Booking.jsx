import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import { CheckCircle, ShoppingBag } from "lucide-react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { asset, useTravel } from "./store";
import { day, nice, money, totals, defaults } from "./service";
import { description, canRefund } from "./Products";
import { Pick } from "./Search";
export function Empty({ text }) {
  const { go } = useTravel();
  return (
    <div className="box empty">
      <ShoppingBag size={40} />
      <h3>{text}</h3>
      <button className="primary" onClick={() => go("/")}>
        Explore trips
      </button>
    </div>
  );
}
function Summary({ checkout }) {
  const { cart, fmt, bill, code, apply, db, go } = useTravel(),
    [value, V] = useState(code);
  return (
    <aside className="box summary">
      <h3>{cart.length} booking(s)</h3>
      {!checkout && (
        <>
          <div className="row">
            <input
              aria-label="Coupon code"
              value={value}
              placeholder="Coupon code"
              onChange={(e) => V(e.target.value.toUpperCase().trim())}
            />
            <button
              className="link"
              onClick={() => {
                if (
                  !totals(
                    cart,
                    db.Coupons.find((c) => c.name === value),
                  ).discount
                )
                  return toast.error("Invalid, expired or ineligible coupon");
                apply(value);
                toast.success("Discount applied");
              }}
            >
              Apply
            </button>
          </div>
          <button className="link" onClick={() => go("/offers")}>
            See offers
          </button>
        </>
      )}
      {code && (
        <div>
          {code} {bill.discount ? "applied" : "ineligible"}{" "}
          {!checkout && (
            <button
              className="link"
              onClick={() => {
                apply("");
                V("");
              }}
            >
              Remove
            </button>
          )}
        </div>
      )}
      {Object.entries(bill).map(([k, n]) => (
        <div key={k} className="between row capitalize">
          <span>
            {k === "fees"
              ? "Convenience fees"
              : k === "taxes"
                ? "Estimated taxes"
                : k}
          </span>
          <b>
            {k === "discount" ? "−" : ""}
            {fmt(n)}
          </b>
        </div>
      ))}
      {!checkout && (
        <>
          <button
            className="primary"
            onClick={() =>
              cart.some((x) => x.start.slice(0, 10) < day())
                ? toast.error("Update expired dates")
                : go("/checkout")
            }
          >
            Proceed to checkout
          </button>
          <button className="link" onClick={() => go("/")}>
            Continue exploring
          </button>
        </>
      )}
      <small>Simulated prices · Billed in INR</small>
    </aside>
  );
}
export function Item({ x, children }) {
  const { place, fmt } = useTravel();
  return (
    <article className="row booking">
      <img alt="" src={asset(x.photo || place(x.to)?.photo)} />
      <div>
        <b>
          {x.name} · {fmt(x.price)}
        </b>
        <p>{description(x)}</p>
        <div className="row">{children}</div>
      </div>
    </article>
  );
}
export function Cart({ saved = false }) {
  const { go, cart, C, wishlist, W, toggle, liked, search, add, place } =
    useTravel();
  const items = saved ? wishlist : cart,
    remove = (i) => (saved ? W : C)(items.filter((_, j) => i !== j));
  if (!items.length)
    return (
      <Empty text={saved ? "Your wishlist is empty" : "Your cart is empty"} />
    );
  return (
    <>
      <div className="row between">
        <h2>{saved ? "Wishlist" : "Your cart"}</h2>
        {saved && (
          <button onClick={() => confirm("Clear your wishlist?") && W([])}>
            Clear wishlist
          </button>
        )}
      </div>
      <div className={saved ? "" : "layout reverse"}>
        <div>
          {items.map((x, i) =>
            x.type === "Destination" ? (
              <article key={i}>
                <b>{x.name} </b>
                <button onClick={() => search(defaults("Holidays", x.name))}>
                  Explore
                </button>{" "}
                · <button onClick={() => remove(i)}>Remove</button>
              </article>
            ) : (
              <Item x={x} key={i}>
                {saved ? (
                  <button
                    onClick={() => {
                      if (x.start < day())
                        return search({ ...x, start: day(7), end: day(10) });
                      add(x);
                      remove(i);
                    }}
                  >
                    Move to cart
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() =>
                        search(
                          {
                            ...defaults(x.type, x.to),
                            ...x,
                            start: x.start.slice(0, 10),
                            end: x.end?.slice(0, 10) || day(10),
                            kind: x.kind === x.type ? "" : x.kind || "",
                            legs: x.legs || [],
                          },
                          i,
                        )
                      }
                    >
                      Edit details
                    </button>
                    <button
                      onClick={() => {
                        if (!liked(x)) toggle(x);
                        remove(i);
                      }}
                    >
                      Save for later
                    </button>
                  </>
                )}
                <button
                  onClick={() => {
                    if (saved || confirm("Remove this booking?")) remove(i);
                  }}
                >
                  Remove
                </button>
              </Item>
            ),
          )}
        </div>
        {!saved && <Summary />}
      </div>
    </>
  );
}
const steps = ["Review", "Travellers", "Contact", "Payment", "Confirmation"];
export function Progress({ step }) {
  return (
    <ol className="steps">
      {steps.map((s, i) => (
        <li className={i <= step ? "selected" : ""} key={s}>
          {i + 1} {s}
        </li>
      ))}
    </ol>
  );
}
export function Checkout() {
  const { cart, bill, finish, go } = useTravel(),
    [step, S] = useState(0),
    [method, M] = useState("UPI"),
    [status, P] = useState("");
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm();
  const lock = useRef(false),
    timer = useRef();
  React.useEffect(() => () => clearTimeout(timer.current), []);
  if (!cart.length) return <Empty text="No unpaid bookings" />;
  const count = Math.max(...cart.map((x) => x.count));
  function pay(success) {
    if (lock.current) return;
    if (cart.some((x) => x.start.slice(0, 10) < day()))
      return toast.error("Travel date expired");
    lock.current = true;
    P("processing");
    timer.current = setTimeout(() => {
      if (success) {
        finish(method, getValues());
      } else {
        P("failed");
        lock.current = false;
      }
    }, 850);
  }
  function input(key, label, props = {}) {
    return (
      <label className="input" key={key}>
        {label}
        <input
          required
          autoComplete="off"
          pattern=".*\S.*"
          {...props}
          {...register(key)}
        />
      </label>
    );
  }
  return (
    <>
      <Progress step={step} />
      <div className="layout reverse">
        <form
          className="box"
          onSubmit={handleSubmit(() => {
            if (step < 3) {
              S(step + 1);
              window.scrollTo(0, 0);
            } else pay(true);
          })}
        >
          <h2>{steps[step]}</h2>
          <p>Demo only. Use fictional information. No real payment is taken.</p>
          {step === 0 && cart.map((x, i) => <Item key={i} x={x} />)}
          {step === 1 && (
            <>
              <p>
                Each booking uses the first travellers on this list up to its
                group size.
              </p>
              {Array.from({ length: count }, (_, i) => (
                <fieldset key={i}>
                  <legend>Traveller {i + 1}</legend>
                  <div className="grid2">
                    {input("name" + i, "Full name", { minLength: 2 })}
                    {input("age" + i, "Age", {
                      type: "number",
                      min: i ? 0 : 18,
                      max: 110,
                    })}
                    <label className="input">
                      Gender
                      <select {...register("gender" + i)}>
                        <option>Prefer not to say</option>
                        <option>Female</option>
                        <option>Male</option>
                        <option>Other</option>
                      </select>
                    </label>
                    {input("nationality" + i, "Nationality")}
                  </div>
                </fieldset>
              ))}
            </>
          )}
          {step === 2 && (
            <div className="grid2">
              {input("email", "Email", { type: "email" })}
              {input("mobile", "Mobile", {
                pattern: "[6-9][0-9]{9}",
                title: "10 digit Indian mobile",
              })}
              {input("address", "Address")}
              {input("city", "City")}
              {input("state", "State")}
              {input("pin", "PIN code", {
                pattern: "[1-9][0-9]{5}",
                title: "Six digits",
              })}
            </div>
          )}
          {step === 3 && (
            <>
              <Pick
                title="Payment method"
                value={method}
                set={M}
                values={[
                  "UPI",
                  "Credit Card",
                  "Debit Card",
                  "Net Banking",
                  "Wallet",
                ]}
              />
              <article>{method} · Fictional account •••• 1234</article>
              {status === "failed" && (
                <p role="alert">Payment failed. Your cart is unchanged.</p>
              )}
              <button
                type="button"
                className="link"
                disabled={lock.current}
                onClick={() => pay(false)}
              >
                Simulate failure
              </button>
            </>
          )}
          <div className="row between mt-6">
            <button
              type="button"
              disabled={lock.current}
              onClick={() => (step ? S(step - 1) : go("/cart"))}
            >
              Back
            </button>
            <button className="primary" disabled={lock.current}>
              {step !== 3
                ? "Continue"
                : status === "processing"
                  ? "Processing…"
                  : status === "failed"
                    ? "Retry payment"
                    : "Simulate payment · " + money(bill.total)}
            </button>
          </div>
        </form>
        <Summary checkout />
      </div>
    </>
  );
}
export const totalOf = (t) =>
  t.total ?? t.items.reduce((a, x) => a + x.price, 0);
export function stateOf(t) {
  return t.status === "Cancelled"
    ? "Cancelled"
    : t.items.every(
          (x) => (x.round || x.nights ? x.end : x.start)?.slice(0, 10) < day(),
        )
      ? "Completed"
      : "Upcoming";
}
async function pdf(t) {
  const { jsPDF } = await import("jspdf"),
    doc = new jsPDF();
  const lines = doc.splitTextToSize(
    [
      "Let's Go | DEMO RECEIPT",
      t.id + " " + (t.date || "") + " " + stateOf(t),
      "No money taken. Invalid for travel.",
      ...t.items.map(
        (x) => x.name + " / " + description(x) + " INR " + x.price,
      ),
      "Discount INR " +
        (t.discount || 0) +
        " / Tax INR " +
        (t.taxes || 0) +
        " / Fees INR " +
        (t.fees || 0),
      "Total INR " + totalOf(t),
    ]
      .join("\n\n")
      .replace(/[^\x20-\x7E\n]/g, " "),
    172,
  );
  while (lines.length) {
    doc.text(lines.splice(0, 37), 15, 15);
    if (lines.length) doc.addPage();
  }
  doc.save(t.id + ".pdf");
}
export function Ticket({ t }) {
  const { trips, T, fmt } = useTravel();
  return (
    <article>
      <div className="row between">
        <b>
          {t.id} · {t.date}
        </b>
        <span className="rating">{stateOf(t)}</span>
      </div>
      {t.items.map((x, i) => (
        <Item key={i} x={x} />
      ))}
      <p>
        {t.method} · {t.status === "Cancelled" ? "Demo refund" : "Demo paid"} ·{" "}
        {fmt(totalOf(t))}
      </p>
      <div className="row">
        <button onClick={() => pdf(t)}>Download PDF</button>
        <button onClick={() => window.print()}>Print</button>
        {t.status !== "Cancelled" &&
          t.items.every(
            (x) => x.start.slice(0, 10) > day() && canRefund(x),
          ) && (
            <button
              onClick={() =>
                confirm("Cancel this entire booking and simulate a refund?") &&
                T(
                  trips.map((y) =>
                    t.id === y.id ? { ...y, status: "Cancelled" } : y,
                  ),
                )
              }
            >
              Cancel booking
            </button>
          )}
      </div>
    </article>
  );
}
export function Confirmed() {
  const { trips, loc, go } = useTravel(),
    t = trips.find((x) => x.id === loc.pathname.split("/").pop());
  return t ? (
    <>
      <Progress step={4} />
      <motion.div
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        className="row"
      >
        <CheckCircle color="green" />
        <h2>Demo booking confirmed</h2>
      </motion.div>
      <p>{loc.state?.names?.join(", ")}</p>
      <Ticket t={t} />
      <div className="row">
        <button className="primary" onClick={() => go("/trips")}>
          My trips
        </button>
        <button onClick={() => go("/")}>Home</button>
      </div>
    </>
  ) : (
    <Empty text="No receipt found" />
  );
}
