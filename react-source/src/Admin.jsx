import React, { useState } from "react";
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from "recharts";
import { PanelLeft } from "lucide-react";
import toast from "react-hot-toast";
import { uid, useTravel } from "./store";
import { totalOf } from "./Booking";
import { day, serviceTypes, money } from "./service";
import { Pick } from "./Search";
function download(rows, fields, name) {
  const cell = (s) =>
    '"' +
    String(s ?? "")
      .replace(/^\s*[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  const file = new Blob(
    [
      [fields, ...rows.map((x) => fields.map((k) => x[k]))]
        .map((r) => r.map(cell).join(","))
        .join("\r\n"),
    ],
    { type: "text/csv" },
  );
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = name + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
function Graph({ title, rows, field, measure }) {
  const data = {};
  for (const r of rows) {
    const label = field === "date" ? r.date?.slice(0, 7) : r[field];
    data[label] = (data[label] || 0) + (measure ? r.total : 1);
  }
  const values = Object.entries(data)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, value]) => ({ label, value }));
  return (
    <article>
      <h3>{title}</h3>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={values}>
          <XAxis dataKey="label" fontSize={11} />
          <Tooltip />
          <Bar
            fill="#007bee"
            maxBarSize={40}
            radius={[6, 6, 0, 0]}
            dataKey="value"
          />
        </BarChart>
      </ResponsiveContainer>
    </article>
  );
}
function Editor({ section, rows, save }) {
  const { db } = useTravel(),
    [search, S] = useState(""),
    [filter, F] = useState(""),
    [sort, O] = useState("name"),
    [asc, A] = useState(true),
    [page, P] = useState(0),
    [edit, E] = useState(null);
  const fields = serviceTypes.includes(section)
    ? ["name", "kind", "rate", "rating", "city"]
    : {
        Destinations: [
          "name",
          "code",
          "airport",
          "country",
          "photo",
          "lat",
          "lng",
          "details",
        ],
        Users: ["name", "status", "date"],
        Bookings: ["name", "to", "type", "date", "total", "status"],
        Reviews: ["name", "to", "rating", "details"],
        Coupons: ["name", "amount", "unit", "type", "expiry"],
        Blogs: ["name", "to", "details"],
        "Contact Queries": ["name", "status", "details"],
      }[section] || ["name", "details"];
  const by =
    fields.find((k) =>
      ["kind", "country", "status", "type", "to"].includes(k),
    ) || "name";
  const filtered = rows
    .filter(
      (r) =>
        (!filter || r[by] === filter) &&
        fields.some((k) =>
          String(r[k]).toLowerCase().includes(search.toLowerCase()),
        ),
    )
    .sort(
      (a, b) =>
        String(a[sort]).localeCompare(String(b[sort]), "en", {
          numeric: true,
        }) * (asc ? 1 : -1),
    );
  const end = Math.max(0, Math.ceil(filtered.length / 6) - 1),
    n = Math.min(page, end);
  const options = {
    status:
      section === "Bookings"
        ? ["Pending", "Confirmed", "Cancelled"]
        : section === "Users"
          ? ["Active", "Inactive"]
          : ["Open", "Resolved"],
    unit: ["%", "INR"],
    type: section === "Coupons" ? ["All", ...serviceTypes] : serviceTypes,
    city: ["", ...db.Destinations.map((p) => p.name)],
    photo: [
      ...new Set([
        ...db.Destinations.map((p) => p.photo),
        "plane",
        "sea",
        "walk",
      ]),
    ],
  };
  function submit(e) {
    e.preventDefault();
    const row = { ...edit };
    for (const [k, v] of new FormData(e.target))
      row[k] = ["rate", "rating", "total", "amount", "lat", "lng"].includes(k)
        ? +v
        : v.trim();
    if (section === "Coupons") {
      row.name = row.name.toUpperCase();
      if (row.unit === "%" && row.amount > 100)
        return toast.error("Use a percentage up to 100");
    }
    if (
      rows.some((x) => x.id !== row.id && x.name === row.name) &&
      ["Coupons", "Destinations"].includes(section)
    )
      return toast.error("Name already exists");
    if (row.items) {
      row.items = row.items.map((x, i) =>
        i ? x : { ...x, to: row.to, type: row.type },
      );
    }
    save(
      edit.id
        ? rows.map((x) => (x.id === edit.id ? row : x))
        : [{ ...row, id: uid(), rank: 0 }, ...rows],
    );
    E(null);
    toast.success("Saved locally");
  }
  return (
    <>
      <div className="row">
        <input
          placeholder="Search records"
          value={search}
          onChange={(e) => {
            S(e.target.value);
            P(0);
          }}
        />
        <Pick
          title={"Filter " + by}
          values={["", ...new Set(rows.map((r) => r[by]).filter(Boolean))]}
          value={filter}
          set={(v) => {
            F(v);
            P(0);
          }}
        />
        <button
          className="chip"
          onClick={() => download(filtered, fields, section)}
        >
          Export CSV
        </button>
        <button className="primary" onClick={() => E({})}>
          Add record
        </button>
      </div>
      {edit && (
        <form className="box" key={edit.id || "new"} onSubmit={submit}>
          <h3>
            {edit.id ? "Edit" : "Create"} · {section}
          </h3>
          <div className="grid2">
            {fields.map((k) => (
              <label className="input capitalize" key={k}>
                {k}
                {options[k] ? (
                  <select name={k} defaultValue={edit[k]}>
                    {options[k].map((v) => (
                      <option key={v} value={v}>
                        {v || "All cities"}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    required
                    name={k}
                    pattern=".*\S.*"
                    defaultValue={
                      edit[k] ??
                      (["date", "expiry"].includes(k) ? day() : undefined)
                    }
                    type={
                      ["date", "expiry"].includes(k)
                        ? "date"
                        : [
                              "rate",
                              "total",
                              "rating",
                              "amount",
                              "lat",
                              "lng",
                            ].includes(k)
                          ? "number"
                          : "text"
                    }
                    step={["rating", "lat", "lng"].includes(k) ? "any" : 1}
                    min={k === "lat" ? -90 : k === "lng" ? -180 : 0}
                    max={
                      k === "rating"
                        ? 5
                        : k === "lat"
                          ? 90
                          : k === "lng"
                            ? 180
                            : undefined
                    }
                  />
                )}
              </label>
            ))}
          </div>
          <div className="row">
            <button className="primary">Save</button>
            <button type="button" onClick={() => E(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}
      <article className="scroll">
        <table>
          <thead>
            <tr>
              {fields.map((k) => (
                <th key={k}>
                  <button
                    onClick={() => {
                      O(k);
                      A(sort === k ? !asc : true);
                    }}
                  >
                    {k} {sort === k ? (asc ? "▲" : "▼") : ""}
                  </button>
                </th>
              ))}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.slice(n * 6, n * 6 + 6).map((r) => (
              <tr key={r.id}>
                {fields.map((k) => (
                  <td key={k}>{r[k]}</td>
                ))}
                <td>
                  <button onClick={() => E(r)}>Edit</button>{" "}
                  <button
                    onClick={() => {
                      if (confirm("Delete " + r.name + "?")) {
                        save(rows.filter((x) => x.id !== r.id));
                        E(null);
                      }
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filtered.length && <p>No matching records</p>}
      </article>
      <div className="row">
        <button disabled={!n} onClick={() => P(n - 1)}>
          Previous
        </button>
        {n + 1} / {end + 1}
        <button disabled={n === end} onClick={() => P(n + 1)}>
          Next
        </button>
      </div>
    </>
  );
}
export default function Admin() {
  const { db, change, user, go, trips, T } = useTravel(),
    [section, S] = useState("Overview"),
    [closed, C] = useState(false);
  if (user !== "Admin")
    return (
      <article>
        <h2>Admin dashboard</h2>
        <button className="primary" onClick={() => go("/login")}>
          Use demo admin login
        </button>
      </article>
    );
  const bookings = [
    ...trips.map((t) => ({
      ...t,
      name: t.id,
      date: t.date || day(),
      status: t.status || "Confirmed",
      type: t.items[0].type,
      to: t.items[0].to,
      total: totalOf(t),
    })),
    ...db.Bookings,
  ];
  const paid = bookings.filter((t) => t.status === "Confirmed");
  const stats = {
    Users: db.Users.length,
    Bookings: bookings.length,
    Revenue: money(paid.reduce((a, t) => a + t.total, 0)),
    Destinations: db.Destinations.length,
    Hotels: db.Hotels.length,
    Packages: db.Holidays.length,
    Pending: bookings.filter((t) => t.status === "Pending").length,
    Cancelled: bookings.filter((t) => t.status === "Cancelled").length,
  };
  function save(rows) {
    if (section === "Bookings") {
      T(rows.filter((x) => x.items));
      change(
        section,
        rows.filter((x) => !x.items),
      );
    } else change(section, rows);
  }
  return (
    <>
      <div className="row">
        <button aria-label="Toggle sidebar" onClick={() => C(!closed)}>
          <PanelLeft />
        </button>
        <b>Administration · {section}</b>
      </div>
      <p>
        Simulated data on this browser only. Changes affect this device’s demo
        catalogue.
      </p>
      <div className={closed ? "" : "layout"}>
        {!closed && (
          <aside className="box side">
            {["Overview", ...Object.keys(db)].map((k) => (
              <button
                key={k}
                className={k === section ? "selected" : ""}
                onClick={() => S(k)}
              >
                {k === "Holidays" ? "Packages" : k}
              </button>
            ))}
          </aside>
        )}
        <section>
          {section === "Reports" && (
            <article>
              <h3>Confirmed revenue by service</h3>
              {serviceTypes.map((k) => (
                <p key={k}>
                  {k} ·{" "}
                  {money(
                    paid
                      .filter((t) => t.type === k)
                      .reduce((a, t) => a + t.total, 0),
                  )}
                </p>
              ))}
              <button
                onClick={() =>
                  download(
                    bookings,
                    ["name", "date", "type", "to", "status", "total"],
                    "Bookings-report",
                  )
                }
              >
                Download booking report
              </button>
            </article>
          )}
          {section === "Overview" ? (
            <>
              <div className="stats">
                {Object.entries(stats).map(([k, v]) => (
                  <article key={k}>
                    {k}
                    <strong>{v}</strong>
                  </article>
                ))}
              </div>
              <div className="grid2">
                <Graph
                  title="Monthly revenue · INR"
                  rows={paid}
                  field="date"
                  measure
                />
                <Graph title="Monthly bookings" rows={bookings} field="date" />
                <Graph
                  title="Popular destinations"
                  rows={bookings}
                  field="to"
                />
                <Graph
                  title="Booking categories"
                  rows={bookings}
                  field="type"
                />
                <Graph
                  title="User growth · new users"
                  rows={db.Users}
                  field="date"
                />
              </div>
            </>
          ) : (
            <Editor
              key={section}
              section={section}
              rows={section === "Bookings" ? bookings : db[section]}
              save={save}
            />
          )}
        </section>
      </div>
    </>
  );
}
