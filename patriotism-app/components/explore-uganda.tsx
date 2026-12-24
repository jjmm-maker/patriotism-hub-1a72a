"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  entry,
  initial,
  tabs,
  type Category,
  type Entry,
} from "@/lib/uganda-content";
import { Credit, Editor, Media, Modal, video } from "./uganda-media";
import Calendar from "./uganda-calendar";
import "./uganda.css";

type Tab = Category | "saved";
const menu = { ...tabs, saved: "Favourites" };
const defaults = Object.fromEntries(initial.map((item) => [item.id, item]));
const fields =
  "id,section,title,label,body,media,day,annual,position,removed,version";
const actions: Record<Category, string> = {
  values: "value",
  trainers: "trainer",
  album: "photo or video",
  places: "place",
  books: "book",
  history: "milestone",
  calendar: "event",
};

export default function ExploreUganda() {
  const [records, setRecords] = useState<Record<string, Entry>>(defaults);
  const [tab, select] = useState<Tab>("values");
  const [editing, toggle] = useState(false);
  const [draft, edit] = useState<Entry | null>(null);
  const [viewer, view] = useState<Entry | null>(null);
  const [search, find] = useState("");
  const [filter, show] = useState("All");
  const [account, setAccount] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [status, setStatus] = useState("Loading shared content…");
  const [ready, setReady] = useState(false);
  const request = useRef(0);
  const content = useRef<HTMLDivElement>(null);
  const load = useCallback(async () => {
    const token = ++request.current;
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw Error();
      const loaded = { ...defaults };
      for (let start = 0; ; start += 250) {
        const { data, error } = await supabase
          .from("explore_uganda")
          .select(fields)
          .order("id")
          .range(start, start + 249);
        if (error) throw error;
        for (const row of data) loaded[row.id] = row;
        if (data.length < 250) break;
      }
      if (request.current !== token) return;
      setRecords(loaded);
      setAccount(user.id);
      setReady(true);
      setStatus("");
      try {
        const ids = JSON.parse(
          localStorage.getItem("ug-favourites-" + user.id) || "[]",
        );
        if (Array.isArray(ids)) setFavorites(ids);
      } catch {
        /* Browsers can disable storage. */
      }
    } catch {
      if (token === request.current) {
        setStatus(
          "Could not refresh shared content. Check your connection and try again.",
        );
        setReady(false);
        toggle(false);
      }
    }
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => void load(), 0);
    return () => clearTimeout(timer);
  }, [load]);
  function favourite(id: string) {
    const next = favorites.includes(id)
      ? favorites.filter((x) => x !== id)
      : [...favorites, id];
    setFavorites(next);
    try {
      localStorage.setItem("ug-favourites-" + account, JSON.stringify(next));
    } catch {
      setStatus("Saved for this visit only. Device storage is unavailable.");
    }
  }
  function change(t: Tab) {
    select(t);
    find("");
    show("All");
    if (t === "saved") toggle(false);
    if (ready) setStatus("");
  }
  const intro = records.welcome;
  const heading =
    tab === "saved"
      ? entry(
          "saved",
          "heading",
          "Your favourite places",
          "Your collection",
          "Saved on this device.",
        )
      : records["heading-" + tab];
  const entries = Object.values(records)
    .filter(
      (x) =>
        !x.removed &&
        (tab === "saved"
          ? x.section === "places" && favorites.includes(x.id)
          : x.section === tab),
    )
    .sort((a, b) => a.position - b.position || a.id.localeCompare(b.id));
  const filtered = entries.filter(
    (x) =>
      (filter === "All" || (filter === "Videos") === video(x.media)) &&
      [x.title, x.label, x.body]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase().trim()),
  );
  function saved(item: Entry) {
    request.current++;
    setRecords((prev) => ({ ...prev, [item.id]: item }));
    setStatus(item.removed ? "Entry removed." : "Changes saved for everyone.");
    edit(null);
    find("");
    show("All");
  }
  return (
    <div className="ug">
      <div className="ug-hero">
        <Media item={intro} />
        <div className="ug-copy">
          <div className="ug-kicker">{intro.label}</div>
          <h1>{intro.title}</h1>
          <p>{intro.body}</p>
          <div className="ug-actions">
            <button
              className="ug-primary"
              onClick={() => {
                change("places");
                content.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }}
            >
              Discover places →
            </button>
            {editing && (
              <button onClick={() => edit(intro)}>Edit introduction</button>
            )}
          </div>
        </div>
        <Credit path={intro.media} />
      </div>
      <nav
        ref={content}
        aria-label="Explore Uganda sections"
        className="ug-tabs"
      >
        {(Object.keys(menu) as Tab[]).map((k) => (
          <button key={k} aria-pressed={tab === k} onClick={() => change(k)}>
            {menu[k]}
          </button>
        ))}
      </nav>
      <div className="ug-body">
        <div className="ug-row">
          <div className="ug-kicker">{heading.label}</div>
          <div className="ug-actions">
            <button
              aria-label="Refresh shared content"
              onClick={() => void load()}
            >
              ↻ Refresh
            </button>
            {tab !== "saved" && (
              <button
                className={editing ? "ug-primary" : "ug-dark"}
                disabled={!ready}
                onClick={() => toggle(!editing)}
              >
                {editing ? "Done editing" : "Edit section"}
              </button>
            )}
          </div>
        </div>
        {status && (
          <p className="ug-message" role="status">
            {status}
          </p>
        )}
        <h2>{heading.title}</h2>
        <p>{heading.body}</p>
        {editing && tab !== "saved" && (
          <div className="ug-tools">
            <button onClick={() => edit(heading)}>Edit heading</button>
            {tab !== "calendar" && (
              <button
                className="ug-primary"
                onClick={() =>
                  edit(
                    entry(
                      crypto.randomUUID(),
                      tab,
                      "",
                      "",
                      "",
                      "",
                      (entries.at(-1)?.position || 0) + 1,
                    ),
                  )
                }
              >
                + Add {actions[tab]}
              </button>
            )}
          </div>
        )}
        {tab === "calendar" ? (
          <Calendar items={entries} editing={editing} edit={edit} />
        ) : (
          <>
            {["places", "books", "album", "trainers"].includes(tab) && (
              <div className="ug-tools">
                <label>
                  Search {menu[tab].toLowerCase()}{" "}
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => find(e.target.value)}
                  />
                </label>
                {tab === "album" &&
                  ["All", "Photos", "Videos"].map((v) => (
                    <button
                      key={v}
                      aria-pressed={filter === v}
                      onClick={() => show(v)}
                    >
                      {v}
                    </button>
                  ))}
              </div>
            )}
            {!filtered.length && (
              <p className="ug-message">
                {tab === "saved"
                  ? "Use Save in Places to build your collection."
                  : search
                    ? "No matches. Try a different search."
                    : filter === "Videos"
                      ? "No videos yet. Choose Edit section to upload a video."
                      : "No entries in this collection."}
              </p>
            )}
            <div className={"ug-grid ug-" + tab}>
              {filtered.map((item, index) => (
                <article key={item.id}>
                  {item.media && (
                    <button
                      className="ug-frame"
                      aria-label={"Open " + item.title}
                      onClick={() => view(item)}
                    >
                      <Media item={item} />
                      <span>{video(item.media) ? "▶ Play" : "↗"}</span>
                    </button>
                  )}
                  <div className="ug-card">
                    {tab === "values" && (
                      <div className="ug-index">
                        {String(index + 1).padStart(2, "0")}
                      </div>
                    )}
                    <div className="ug-kicker">{item.label}</div>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                    {item.media && <Credit path={item.media} />}
                    <div className="ug-actions">
                      {item.section === "places" && (
                        <>
                          <button
                            disabled={!account}
                            aria-pressed={favorites.includes(item.id)}
                            onClick={() => favourite(item.id)}
                          >
                            {favorites.includes(item.id) ? "♥ Saved" : "♡ Save"}
                          </button>
                          <a
                            href={
                              "https://www.google.com/maps/search/?api=1&query=" +
                              encodeURIComponent(item.title + ", Uganda")
                            }
                            target="_blank"
                            rel="noreferrer"
                          >
                            Map ↗
                          </a>
                        </>
                      )}
                      {tab === "books" && (
                        <a
                          href={
                            "https://search.worldcat.org/search?q=" +
                            encodeURIComponent(item.title + " " + item.label)
                          }
                          target="_blank"
                          rel="noreferrer"
                        >
                          Library search ↗
                        </a>
                      )}
                      {editing && (
                        <button
                          aria-label={"Edit " + item.title}
                          onClick={() => edit(item)}
                        >
                          Edit
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
      {draft && <Editor item={draft} close={() => edit(null)} saved={saved} />}
      {viewer && (
        <Modal title={viewer.title} close={() => view(null)}>
          <div className="ug-full">
            <Media item={viewer} full />
          </div>
          <p>{viewer.body}</p>
          <Credit path={viewer.media} />
        </Modal>
      )}
    </div>
  );
}
