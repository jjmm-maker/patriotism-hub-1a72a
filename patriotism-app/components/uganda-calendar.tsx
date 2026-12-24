"use client";

import { useState } from "react";
import { calendarDays, entry, type Entry } from "@/lib/uganda-content";

const pad = (n: number) => String(n).padStart(2, "0");
const months = Array.from({ length: 12 }, (_, i) =>
  new Date(2026, i, 1).toLocaleString("en-UG", { month: "long" }),
);
export default function Calendar({
  items,
  editing,
  edit,
}: {
  items: Entry[];
  editing: boolean;
  edit: (item: Entry) => void;
}) {
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Africa/Kampala",
  }).format(new Date());
  const [year, setYear] = useState(Number(today.slice(0, 4)));
  const [month, setMonth] = useState(0);
  const [day, select] = useState("");
  const events = calendarDays(items, year);
  const visible = events.filter(({ date }) =>
    day ? date === day : !month || Number(date.slice(5, 7)) === month,
  );
  function change(y: number, m = 0) {
    setYear(y);
    setMonth(m);
    select("");
  }
  function add() {
    const date =
      day ||
      (year === Number(today.slice(0, 4)) &&
      (!month || month === Number(today.slice(5, 7)))
        ? today
        : year + "-" + pad(month || 1) + "-01");
    edit({
      ...entry(crypto.randomUUID(), "calendar", "", "School event"),
      day: date,
    });
  }
  return (
    <>
      <div className="ug-tools">
        <div className="ug-years">
          <button
            aria-label="Previous year"
            disabled={year <= 1900}
            onClick={() => change(year - 1, month)}
          >
            ‹
          </button>
          <strong>{year}</strong>
          <button
            aria-label="Next year"
            disabled={year >= 9999}
            onClick={() => change(year + 1, month)}
          >
            ›
          </button>
        </div>
        <select
          aria-label="Month"
          value={month}
          onChange={(e) => change(year, Number(e.target.value))}
        >
          <option value={0}>All months</option>
          {months.map((name, i) => (
            <option key={name} value={i + 1}>
              {name}
            </option>
          ))}
        </select>
        <button
          onClick={() => {
            change(Number(today.slice(0, 4)), Number(today.slice(5, 7)));
            select(today);
          }}
        >
          Today
        </button>
        {editing && (
          <button className="ug-primary" onClick={add}>
            + Add event
          </button>
        )}
      </div>
      <div className={"ug-calendar" + (month ? " ug-single" : "")}>
        <div className="ug-months">
          {months.map((name, i) => {
            if (month && month !== i + 1) return null;
            const offset = (new Date(year, i, 1).getDay() + 6) % 7;
            return (
              <section key={name}>
                <button
                  className="ug-month"
                  onClick={() => change(year, month ? 0 : i + 1)}
                >
                  {name} <span>{month ? "All months ↗" : "↗"}</span>
                </button>
                <div className="ug-days">
                  {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
                    <b key={d}>{d}</b>
                  ))}
                  {Array.from(
                    { length: new Date(year, i + 1, 0).getDate() },
                    (_, n) => {
                      const date = year + "-" + pad(i + 1) + "-" + pad(n + 1);
                      const titles = events
                        .filter((e) => e.date === date)
                        .map((e) => e.item.title)
                        .join(", ");
                      return (
                        <button
                          key={date}
                          style={
                            n === 0
                              ? { gridColumnStart: offset + 1 }
                              : undefined
                          }
                          title={titles || date}
                          aria-label={date + " " + titles}
                          aria-pressed={date === day}
                          aria-current={today === date ? "date" : undefined}
                          className={titles ? "ug-mark" : ""}
                          onClick={() => {
                            setMonth(i + 1);
                            select(day === date ? "" : date);
                          }}
                        >
                          {n + 1}
                        </button>
                      );
                    },
                  )}
                </div>
              </section>
            );
          })}
        </div>
        <div className="ug-agenda">
          <div className="ug-row">
            <h4>
              {day
                ? Number(day.slice(-2)) + " " + months[month - 1]
                : month
                  ? months[month - 1]
                  : "Year at a glance"}
            </h4>
            {day && <button onClick={() => select("")}>See month</button>}
          </div>
          {!visible.length && <p>No events scheduled for this period.</p>}
          {visible.map(({ item, date }) => (
            <article key={item.id}>
              <time dateTime={date}>
                {date.slice(-2)}{" "}
                {months[Number(date.slice(5, 7)) - 1].slice(0, 3)}
              </time>
              <div>
                <strong>{item.title}</strong>
                <small>{item.label}</small>
                <p>{item.body}</p>
                {editing && (
                  <button onClick={() => edit(item)}>Edit event</button>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
