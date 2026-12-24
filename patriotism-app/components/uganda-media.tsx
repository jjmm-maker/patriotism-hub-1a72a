"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import type { Entry } from "@/lib/uganda-content";
import credits from "@/lib/uganda-credits.json";

const bucket = () => supabase.storage.from("explore-uganda");
const formats: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "video/webm": "webm",
};
const local = (path: string) => Object.hasOwn(credits, path);
const remote = /^[a-f0-9-]{36}\/[a-f0-9-]{36}\.(jpg|png|webp|mp4|webm)$/;
export const video = (path: string) => /\.(mp4|webm)$/.test(path);
export function Credit({ path }: { path: string }) {
  if (!local(path)) return null;
  const c = credits[path as keyof typeof credits];
  return (
    <small className="ug-credit">
      <a href={c.source} target="_blank" rel="noreferrer">
        Photo by {c.author}
      </a>{" "}
      ·{" "}
      {c.link ? (
        <a href={c.link} target="_blank" rel="noreferrer">
          {c.license}
        </a>
      ) : (
        c.license
      )}
    </small>
  );
}
export function Media({ item, full = false }: { item: Entry; full?: boolean }) {
  const path = item.media;
  const [signed, setSigned] = useState({ path: "", url: "" });
  const [failed, setFailed] = useState("");
  useEffect(() => {
    if (!remote.test(path)) return;
    let active = true;
    async function load() {
      const { data, error } = await bucket().createSignedUrl(path, 3600);
      if (active) {
        if (error || !data) setFailed(path);
        else {
          setFailed("");
          setSigned({ path, url: data.signedUrl });
        }
      }
    }
    void load();
    const timer = window.setInterval(load, 50 * 60 * 1000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [path]);
  const src = local(path) ? path : signed.path === path ? signed.url : "";
  if (failed === path || (!local(path) && !remote.test(path)))
    return <span className="ug-error">Media unavailable</span>;
  if (!src) return <span role="status">Loading media…</span>;
  return video(path) ? (
    <video
      aria-label={item.title}
      playsInline
      controls={full}
      muted={!full}
      src={src}
      preload="metadata"
      onError={() => setFailed(path)}
    />
  ) : (
    <Image
      unoptimized
      src={src}
      alt={item.title}
      fill
      sizes="100vw"
      loading={item.section === "intro" ? "eager" : "lazy"}
      onError={() => setFailed(path)}
    />
  );
}
export function Modal({
  title,
  close,
  children,
  busy = false,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  busy?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="ug-modal"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="ug-row">
        <h3>{title}</h3>
        <button
          type="button"
          disabled={busy}
          onClick={close}
          aria-label="Close"
        >
          ×
        </button>
      </div>
      {children}
    </dialog>
  );
}
export async function saveEntry(item: Entry, file: File | null) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw Error("Please sign in again.");
  let media = item.removed ? "" : item.media;
  if (file && !item.removed) {
    const ext = formats[file.type];
    if (!ext || (file.type.startsWith("video/") && item.section !== "album"))
      throw Error("Choose a supported media format.");
    if (!file.size || file.size > 41943040)
      throw Error("Choose a non-empty file of up to 40 MB.");
    media = user.id + "/" + crypto.randomUUID() + "." + ext;
    const { error } = await bucket().upload(media, file, {
      contentType: file.type,
      upsert: false,
    });
    if (error) throw Error("Upload failed. " + error.message);
  }
  const changes = {
    title: item.title.trim(),
    label: item.label.trim(),
    body: item.body.trim(),
    position: item.position,
    removed: item.removed,
    annual: item.annual,
    day: item.day,
    media,
    version: crypto.randomUUID(),
    updated_by: user.id,
    updated_at: new Date().toISOString(),
  };
  const table = supabase.from("explore_uganda");
  const query = item.version
    ? table.update(changes).eq("id", item.id).eq("version", item.version)
    : table.insert({ ...changes, id: item.id, section: item.section });
  const { data, error } = await query.select().maybeSingle();
  if (error || !data) {
    if (file && media !== item.media && remote.test(media))
      await bucket().remove([media]);
    if (!error || error.code === "23505")
      throw Error(
        "Another user changed this entry. Close the editor and refresh before editing again.",
      );
    throw Error("Save failed. " + error.message);
  }
  if (item.media !== media && remote.test(item.media)) {
    // Storage policies allow only the original uploader or an administrator to clean up.
    await bucket()
      .remove([item.media])
      .catch(() => undefined);
  }
  return data as Entry;
}

export function Editor({
  item,
  close,
  saved,
}: {
  item: Entry;
  close: () => void;
  saved: (item: Entry) => void;
}) {
  const [draft, set] = useState(item);
  const [file, choose] = useState<File | null>(null);
  const [busy, wait] = useState(false);
  const [error, report] = useState("");
  const [confirming, confirmRemoval] = useState(false);
  const { section } = item;
  const event = section === "calendar",
    header = section === "heading",
    intro = section === "intro",
    album = section === "album";
  const title = item.title
    ? "Edit " + item.title
    : "New " + (event ? "event" : album ? "photo or video" : "entry");
  const label =
    section === "books"
      ? "Author"
      : section === "history"
        ? "Year or period"
        : section === "trainers"
          ? "Role"
          : event
            ? "Event category"
            : section === "places"
              ? "Region"
              : "Short label";
  async function commit(removed = false) {
    if (busy) return;
    wait(true);
    report("");
    try {
      if (!removed && !draft.title.trim()) throw Error("Enter a title.");
      if (!removed && album && !file && !draft.media)
        throw Error("Select a photo or video.");
      saved(await saveEntry({ ...draft, removed }, file));
    } catch (e) {
      report(
        e instanceof Error ? e.message : "Unable to save. Please try again.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <Modal title={title} close={close} busy={busy}>
      {confirming ? (
        <>
          <p>Remove “{item.title}” from Explore Uganda for everyone?</p>
          <div className="ug-actions">
            <button disabled={busy} onClick={() => confirmRemoval(false)}>
              Cancel
            </button>
            <button
              className="ug-danger"
              disabled={busy}
              onClick={() => void commit(true)}
            >
              Confirm removal
            </button>
          </div>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void commit();
          }}
        >
          <fieldset disabled={busy}>
            <label>
              {section === "trainers" ? "Name and rank" : "Title"}
              <input
                required
                maxLength={140}
                value={draft.title}
                onChange={(e) => set({ ...draft, title: e.target.value })}
              />
            </label>
            <label>
              {label}
              <input
                maxLength={160}
                value={draft.label}
                onChange={(e) => set({ ...draft, label: e.target.value })}
              />
            </label>
            <label>
              {album ? "Caption and credit" : "Description"}
              <textarea
                rows={4}
                maxLength={3000}
                value={draft.body}
                onChange={(e) => set({ ...draft, body: e.target.value })}
              />
            </label>
            {event && (
              <>
                <label>
                  Date
                  <input
                    required
                    type="date"
                    min="1900-01-01"
                    max="9999-12-31"
                    value={draft.day || ""}
                    onChange={(e) => set({ ...draft, day: e.target.value })}
                  />
                </label>
                <label className="ug-check">
                  <input
                    type="checkbox"
                    checked={draft.annual}
                    onChange={(e) =>
                      set({ ...draft, annual: e.target.checked })
                    }
                  />
                  Repeat on this date every year
                </label>
              </>
            )}
            {!header && !event && (
              <>
                {draft.media && (
                  <div className="ug-existing">
                    <div className="ug-frame">
                      <Media item={draft} full />
                    </div>
                    {!intro && !album && (
                      <button
                        type="button"
                        onClick={() => set({ ...draft, media: "" })}
                      >
                        Clear photo
                      </button>
                    )}
                  </div>
                )}
                <label>
                  {draft.media ? "Replace" : "Upload"}{" "}
                  {album ? "photo or video" : "photo"}
                  <input
                    type="file"
                    accept={
                      "image/jpeg,image/png,image/webp" +
                      (album ? ",video/mp4,video/webm" : "")
                    }
                    onChange={(e) => choose(e.target.files?.[0] || null)}
                  />
                </label>
                <small>
                  JPEG, PNG, WebP{album ? ", MP4 or WebM" : ""} · Up to 40 MB
                </small>
                {file && (
                  <label className="ug-check">
                    <input key={file.name} type="checkbox" required />I have
                    permission to share this file and any identifiable people
                    shown.
                  </label>
                )}
                {!intro && (
                  <label>
                    Display order
                    <input
                      type="number"
                      required
                      min={0}
                      max={99999}
                      value={draft.position}
                      onChange={(e) =>
                        set({ ...draft, position: Number(e.target.value) })
                      }
                    />
                  </label>
                )}
              </>
            )}
            <p>Changes are visible to all approved users.</p>
            <div className="ug-actions">
              {item.title && !header && !intro && (
                <button
                  className="ug-danger"
                  type="button"
                  onClick={() => confirmRemoval(true)}
                >
                  Remove
                </button>
              )}
              <button type="button" onClick={close}>
                Cancel
              </button>
              <button type="submit" className="ug-primary">
                {busy ? "Saving…" : "Save changes"}
              </button>
            </div>
          </fieldset>
        </form>
      )}
      {error && (
        <p role="alert" className="ug-error">
          {error}
        </p>
      )}
    </Modal>
  );
}
