import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  Plus,
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ArrowLeft,
  History,
} from "lucide-react";
import "@fontsource-variable/inter";
import "@fontsource-variable/newsreader";
import Night from "./Night";
import Ticker from "./Ticker";
import { PullCord } from "pullcord";
import "pullcord/pullcord.css";
import "./style.css";
import Device from "./Device";
import { indianDate, nextMidnight, formatEvent, formatDueDate } from "./dates.js";
const id = location.pathname.split("/")[2],
  add = id === "new",
  base = "/api/equipment";
async function api(path, body) {
  let r, d;
  try {
    r = await fetch(
      base + path,
      body
        ? {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          }
        : {},
    );
    d = await r.json();
  } catch {
    throw Error("Could not connect to LabLedger. Please retry.");
  }
  if (!r.ok) throw d;
  return d;
}
function Status({ loan }) {
  return (
    <span className={loan ? "badge loan" : "badge"}>
      {loan ? "On loan" : "Available"}
    </span>
  );
}
function Inventory({ rows }) {
  const [q, Q] = useState(""),
    [s, S] = useState(0),
    [category, C] = useState(""),
    [p, P] = useState(0);
  const available = rows.filter((d) => !d.currentLoan).length;
  const list = rows.filter(
    (d) =>
      (!category || d.category === category) &&
      (!s || Boolean(d.currentLoan) === (s === 2)) &&
      [d.name, d.assetTag, d.category]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  const pages = Math.ceil(list.length / 8);
  return (
    <>
      <div className="hero">
        <Night />
        <div className="wrap">
          <h1>Inventory</h1>
          <section aria-label="Filter by status">
            {["All equipment", "Available", "On loan"].map((label, i) => {
              const count = [rows.length, available, rows.length - available][
                i
              ];
              return (
                <button
                  key={i}
                  aria-pressed={s === i}
                  onClick={() => {
                    S(i);
                    P(0);
                  }}
                >
                  {label}
                  <span className="count">
                    {matchMedia("(prefers-reduced-motion: reduce)").matches ? (
                      count
                    ) : (
                      <Ticker
                        key={count}
                        from={0}
                        target={count}
                        transition={{ duration: 0.35 }}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </section>
        </div>
      </div>
      <article className="wrap">
        <div className="tools">
          <div className="search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search by name or asset tag"
              aria-label="Search equipment"
              value={q}
              onChange={(e) => {
                Q(e.target.value);
                P(0);
              }}
            />
          </div>
          <div className="filter">
            <SlidersHorizontal size={17} />
            <select
              value={category}
              aria-label="Category"
              onChange={(e) => {
                C(e.target.value);
                P(0);
              }}
            >
              <option value="">All categories</option>
              {[...new Set(rows.map((d) => d.category).filter(Boolean))]
                .sort()
                .map((c) => (
                  <option key={c}>{c}</option>
                ))}
            </select>
            <ChevronDown size={15} />
          </div>
          <a className="btn" href="/equipment/new">
            <Plus size={18} />
            Add equipment
          </a>
        </div>
        <div className="row head">
          <span>Equipment</span>
          <span>Asset tag</span>
          <span>Category</span>
          <span>Status</span>
        </div>
        {list.slice(p * 8, p * 8 + 8).map((d) => (
          <a className="row" key={d._id} href={"/equipment/" + d._id}>
            <b>
              <Device d={d} />
              {d.name}
            </b>
            <code>{d.assetTag}</code>
            <span className="cat">{d.category || "—"}</span>
            <Status loan={d.currentLoan} />
            <ArrowUpRight size={17} />
          </a>
        ))}
        {!list.length ? (
          <center>
            No equipment found.{" "}
            {rows.length > 0 && (
              <button
                onClick={() => {
                  Q("");
                  C("");
                  S(0);
                }}
              >
                Clear filters
              </button>
            )}
          </center>
        ) : (
          <footer className="between">
            Showing {8 * p + 1}–{Math.min(list.length, 8 * p + 8)} of{" "}
            {list.length} items
            <div>
              <button
                aria-label="Previous"
                disabled={!p}
                onClick={() => P(p - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: pages }, (_, i) => (
                <button
                  className={i === p ? "active" : ""}
                  key={i}
                  onClick={() => P(i)}
                >
                  {i + 1}
                </button>
              ))}
              <button
                aria-label="Next"
                disabled={p + 1 >= pages}
                onClick={() => P(p + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </footer>
        )}
      </article>
    </>
  );
}
function Detail({ data: d, set }) {
  const [today, setToday] = useState(indianDate);
  const checkingOut = !add && !d.currentLoan;
  useEffect(() => {
    if (!checkingOut) return;
    let timer;
    function refresh() {
      const now = new Date();
      setToday(indianDate(now));
      timer = setTimeout(refresh, nextMidnight(now) - now);
    }
    refresh();
    return () => clearTimeout(timer);
  }, [checkingOut]);
  const l = d.currentLoan,
    [err, E] = useState({}),
    [busy, B] = useState(false),
    [note, N] = useState(
      sessionStorage.getItem("created") === id ? "Equipment added." : "",
    );
  useEffect(() => {
    sessionStorage.removeItem("created");
  }, []);
  async function submit(e) {
    e.preventDefault();
    B(true);
    E({});
    N("");
    try {
      const result = await api(
        add ? "" : "/" + id + (l ? "/return" : "/checkout"),
        l ? { loanId: l._id } : Object.fromEntries(new FormData(e.target)),
      );
      if (add) {
        sessionStorage.setItem("created", result._id);
        location.replace("/equipment/" + result._id);
        return;
      }
      set(result);
      N(l ? "Equipment returned." : "Equipment checked out.");
    } catch (x) {
      E(x);
      if (x.latest) set(x.latest);
    }
    B(false);
  }
  const field = (name, label, placeholder, type = "text") => (
    <label>
      {label}
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        min={type === "date" ? today : undefined}
      />
      <small>{err.errors?.[name]}</small>
    </label>
  );
  return (
    <>
      <h1>{add ? "Add equipment" : d.name}</h1>
      {!add && (
        <div className="info">
          <Device d={d} />
          <code>{d.assetTag}</code>
          {d.category}
          <Status loan={l} />
        </div>
      )}
      <form key={l?._id || "new"} onSubmit={submit} noValidate>
        {!add && <h2>{l ? "Current loan" : "Check out equipment"}</h2>}
        {note && <p role="status">{note}</p>}
        {err.message && <small role="alert">{err.message}</small>}
        {add ? (
          <>
            {field("name", "Equipment name", "ESP32 Development Board")}
            {field("assetTag", "Asset tag", "ESP-001")}
            {field("category", "Category (optional)", "Microcontroller")}
          </>
        ) : l ? (
          <div className="facts">
            <div>
              Borrower<b>{l.borrower}</b>
            </div>
            <div>
              Checked out<b>{formatEvent(l.checkedOutAt)}</b>
            </div>
            <div>
              Due date<b>{formatDueDate(l.dueDate)}</b>
            </div>
          </div>
        ) : (
          <>
            {field("borrower", "Borrower name", "Student name")}
            {field("dueDate", "Due date", "", "date")}
          </>
        )}
        <button className="btn" disabled={busy}>
          {busy
            ? "Saving…"
            : add
              ? "Add equipment"
              : l
                ? "Mark as returned"
                : "Check out"}
        </button>{" "}
        {add && <a href="/">Cancel</a>}
      </form>
      {!add && (
        <article className="history">
          <h2>
            <History size={20} />
            Loan history
          </h2>
          {!d.loanHistory.length
            ? "No completed loans yet."
            : [...d.loanHistory].reverse().map((x) => (
                <div className="facts" key={x._id}>
                  <div>
                    Borrower<b>{x.borrower}</b>
                  </div>
                  <div>
                    Checked out<b>{formatEvent(x.checkedOutAt)}</b>
                  </div>
                  <div>
                    Due date<b>{formatDueDate(x.dueDate)}</b>
                  </div>
                  <div>
                    Returned<b>{formatEvent(x.returnedAt)}</b>
                  </div>
                </div>
              ))}
        </article>
      )}
    </>
  );
}
function App() {
  const [dark, toggle] = useState(localStorage.theme === "dark");
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.theme = dark ? "dark" : "light";
  }, [dark]);

  const [data, set] = useState(add ? {} : null),
    [error, E] = useState("");
  function load() {
    E("");
    api(id ? "/" + id : "")
      .then(set)
      .catch((x) => E(x.message));
  }
  useEffect(() => {
    if (!add) load();
    window.onpageshow = (e) => {
      if (e.persisted) load();
    };
  }, []);
  return (
    <>
      <header>
        <nav>
          <a href="/" className="brand">
            LabLedger
          </a>
          <div className="profile">
            <i>LA</i>
            <span>Lab Assistant</span>
          </div>
          <PullCord
            pulled={dark}
            noEntrance
            onPull={() => toggle((v) => !v)}
            ariaLabel="Toggle dark mode"
          />
        </nav>
      </header>
      <main className={id ? "detail wrap" : ""}>
        {id && (
          <a href="/" className="back">
            <ArrowLeft size={17} />
            Back to inventory
          </a>
        )}
        {error ? (
          <center>
            {error} <button onClick={load}>Retry</button>
          </center>
        ) : !data ? (
          <center>Loading equipment…</center>
        ) : id ? (
          <Detail data={data} set={set} />
        ) : (
          <Inventory rows={data} />
        )}
      </main>
    </>
  );
}
createRoot(document.querySelector("#root")).render(<App />);
