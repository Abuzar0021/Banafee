"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { marked } from "marked";
import type { Post, PostMeta } from "@/lib/posts";

type MediaFile = { name: string; url: string };
type View = "posts" | "media";

const emptyPost = (): Post => ({
  slug: "",
  title: "",
  date: new Date().toISOString().slice(0, 10),
  excerpt: "",
  cover: "",
  tags: [],
  content: "",
});

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  return data as T;
}

export default function AdminPage() {
  const [checked, setChecked] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    api<{ configured: boolean; authed: boolean }>("/api/admin/session")
      .then((d) => {
        setConfigured(d.configured);
        setAuthed(d.authed);
      })
      .finally(() => setChecked(true));
  }, []);

  if (!checked)
    return (
      <Shell>
        <p className="text-mist">Loading…</p>
      </Shell>
    );
  if (!authed)
    return <Login configured={configured} onSuccess={() => setAuthed(true)} />;
  return <Dashboard onLogout={() => setAuthed(false)} />;
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-ink pt-32 pb-20 px-5">
      <div className="mx-auto max-w-6xl">{children}</div>
    </div>
  );
}

/* ---------------- Login ---------------- */

function Login({ configured, onSuccess }: { configured: boolean; onSuccess: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-5">
      <form onSubmit={submit} className="card-lux w-full max-w-sm p-10">
        <p className="font-display text-gold-gradient text-2xl font-bold tracking-[0.16em]">
          BANAFEE
        </p>
        <p className="mt-1 text-[0.62rem] tracking-[0.34em] uppercase text-ash">
          Admin Dashboard
        </p>
        <div className="gold-hairline my-7" />
        {!configured ? (
          <p className="text-sm leading-relaxed text-mist">
            Admin is not configured yet. Set the <code className="text-gold">ADMIN_PASSWORD</code>{" "}
            environment variable on the server, then reload this page.
          </p>
        ) : (
          <>
            <label className="block text-[0.68rem] tracking-[0.22em] uppercase text-mist">
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="admin-input mt-2"
                autoFocus
              />
            </label>
            {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
            <button type="submit" disabled={busy} className="btn-gold mt-6 w-full justify-center disabled:opacity-60">
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </>
        )}
      </form>
    </div>
  );
}

/* ---------------- Dashboard ---------------- */

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [view, setView] = useState<View>("posts");
  const [editing, setEditing] = useState<Post | null>(null);

  const logout = async () => {
    await api("/api/admin/logout", { method: "POST" }).catch(() => {});
    onLogout();
  };

  return (
    <Shell>
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-display text-gold-gradient text-3xl font-bold tracking-[0.12em]">
            BANAFEE
          </p>
          <p className="mt-1 text-[0.62rem] tracking-[0.34em] uppercase text-ash">
            Admin Dashboard
          </p>
        </div>
        <div className="flex items-center gap-3">
          {(["posts", "media"] as View[]).map((v) => (
            <button
              key={v}
              onClick={() => {
                setView(v);
                setEditing(null);
              }}
              className={`px-5 py-2.5 text-[0.7rem] tracking-[0.24em] uppercase border transition-colors ${
                view === v
                  ? "border-gold bg-gold/10 text-gold-bright"
                  : "border-gold/20 text-mist hover:border-gold/50"
              }`}
            >
              {v === "posts" ? "Blog Posts" : "Media"}
            </button>
          ))}
          <Link href="/" className="px-5 py-2.5 text-[0.7rem] tracking-[0.24em] uppercase border border-gold/20 text-mist hover:border-gold/50 transition-colors">
            View Site
          </Link>
          <button onClick={logout} className="px-5 py-2.5 text-[0.7rem] tracking-[0.24em] uppercase border border-red-400/30 text-red-300 hover:border-red-400/70 transition-colors">
            Log out
          </button>
        </div>
      </div>

      {view === "posts" &&
        (editing ? (
          <PostEditor post={editing} onDone={() => setEditing(null)} />
        ) : (
          <PostList onEdit={setEditing} />
        ))}
      {view === "media" && <MediaManager />}
    </Shell>
  );
}

/* ---------------- Posts ---------------- */

function PostList({ onEdit }: { onEdit: (p: Post) => void }) {
  const [posts, setPosts] = useState<PostMeta[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api<{ posts: PostMeta[] }>("/api/admin/posts")
      .then((d) => setPosts(d.posts))
      .catch((e) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  const remove = async (slug: string) => {
    if (!confirm(`Delete post "${slug}"? This cannot be undone.`)) return;
    try {
      await api(`/api/admin/posts/${slug}`, { method: "DELETE" });
      load();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Delete failed");
    }
  };

  const edit = async (slug: string) => {
    try {
      const d = await api<{ post: Post }>(`/api/admin/posts/${slug}`);
      onEdit(d.post);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Load failed");
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-2xl text-bone">Blog Posts</h2>
        <button onClick={() => onEdit(emptyPost())} className="btn-gold !py-2.5 !px-5">
          + New Post
        </button>
      </div>
      {error && <p className="text-red-400">{error}</p>}
      {!posts ? (
        <p className="text-mist">Loading…</p>
      ) : posts.length === 0 ? (
        <p className="text-mist">No posts yet — create your first one.</p>
      ) : (
        <div className="divide-y divide-gold/10 border border-gold/15">
          {posts.map((p) => (
            <div key={p.slug} className="flex flex-wrap items-center justify-between gap-3 bg-coal px-6 py-4">
              <div className="min-w-0">
                <p className="truncate font-display text-lg text-bone">{p.title}</p>
                <p className="mt-0.5 text-[0.68rem] tracking-[0.16em] uppercase text-ash">
                  {p.date} · /blog/{p.slug}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <a
                  href={`/blog/${p.slug}`}
                  target="_blank"
                  className="border border-gold/20 px-4 py-2 text-[0.66rem] tracking-[0.2em] uppercase text-mist hover:border-gold/60 transition-colors"
                >
                  View
                </a>
                <button
                  onClick={() => edit(p.slug)}
                  className="border border-gold/40 px-4 py-2 text-[0.66rem] tracking-[0.2em] uppercase text-gold hover:bg-gold/10 transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => remove(p.slug)}
                  className="border border-red-400/30 px-4 py-2 text-[0.66rem] tracking-[0.2em] uppercase text-red-300 hover:border-red-400/70 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function PostEditor({ post, onDone }: { post: Post; onDone: () => void }) {
  const isNew = !post.title;
  const [p, setP] = useState<Post>({ ...post, cover: post.cover ?? "" });
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPicker, setShowPicker] = useState(false);

  const set = (patch: Partial<Post>) => setP((cur) => ({ ...cur, ...patch }));

  const previewHtml = useMemo(
    () => (preview ? (marked.parse(p.content) as string) : ""),
    [preview, p.content]
  );

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      await api("/api/admin/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(p),
      });
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-2xl text-bone">{isNew ? "New Post" : `Edit: ${post.title}`}</h2>
        <button onClick={onDone} className="text-[0.7rem] tracking-[0.2em] uppercase text-mist hover:text-gold transition-colors">
          ← Back to list
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <label className="block text-[0.66rem] tracking-[0.2em] uppercase text-mist">
          Title
          <input
            className="admin-input mt-2"
            value={p.title}
            onChange={(e) => {
              set({ title: e.target.value });
              if (!slugTouched) set({ slug: slugify(e.target.value) });
            }}
          />
        </label>
        <label className="block text-[0.66rem] tracking-[0.2em] uppercase text-mist">
          Slug (URL)
          <input
            className="admin-input mt-2"
            value={p.slug}
            disabled={!isNew}
            onChange={(e) => {
              setSlugTouched(true);
              set({ slug: slugify(e.target.value) });
            }}
          />
        </label>
        <label className="block text-[0.66rem] tracking-[0.2em] uppercase text-mist">
          Date
          <input
            type="date"
            className="admin-input mt-2"
            value={p.date}
            onChange={(e) => set({ date: e.target.value })}
          />
        </label>
        <label className="block text-[0.66rem] tracking-[0.2em] uppercase text-mist">
          Tags (comma separated)
          <input
            className="admin-input mt-2"
            value={(p.tags ?? []).join(", ")}
            onChange={(e) =>
              set({ tags: e.target.value.split(",").map((t) => t.trim()).filter(Boolean) })
            }
          />
        </label>
        <label className="block text-[0.66rem] tracking-[0.2em] uppercase text-mist lg:col-span-2">
          Excerpt
          <input
            className="admin-input mt-2"
            value={p.excerpt}
            onChange={(e) => set({ excerpt: e.target.value })}
          />
        </label>
        <div className="lg:col-span-2">
          <span className="block text-[0.66rem] tracking-[0.2em] uppercase text-mist">Cover image</span>
          <div className="mt-2 flex gap-2">
            <input
              className="admin-input"
              placeholder="/media/… or /images/…"
              value={p.cover ?? ""}
              onChange={(e) => set({ cover: e.target.value })}
            />
            <button
              onClick={() => setShowPicker(true)}
              className="shrink-0 border border-gold/40 px-4 text-[0.66rem] tracking-[0.18em] uppercase text-gold hover:bg-gold/10 transition-colors"
            >
              Choose
            </button>
          </div>
          {p.cover && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={p.cover} alt="Cover preview" className="mt-3 h-32 w-auto border border-gold/20 object-cover" />
          )}
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <span className="text-[0.66rem] tracking-[0.2em] uppercase text-mist">
            Content (Markdown)
          </span>
          <button
            onClick={() => setPreview((v) => !v)}
            className={`px-4 py-1.5 text-[0.64rem] tracking-[0.2em] uppercase border transition-colors ${
              preview ? "border-gold text-gold-bright bg-gold/10" : "border-gold/25 text-mist"
            }`}
          >
            {preview ? "Edit" : "Preview"}
          </button>
        </div>
        {preview ? (
          <div
            className="prose-lux mt-2 min-h-[320px] border border-gold/20 bg-coal p-6"
            dangerouslySetInnerHTML={{ __html: previewHtml }}
          />
        ) : (
          <textarea
            className="admin-input mt-2 min-h-[320px] font-mono text-[0.85rem] leading-relaxed"
            value={p.content}
            onChange={(e) => set({ content: e.target.value })}
            placeholder={"## Heading\n\nWrite your story here…"}
          />
        )}
      </div>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
      <div className="mt-6 flex gap-3">
        <button onClick={save} disabled={busy} className="btn-gold disabled:opacity-60">
          {busy ? "Saving…" : "Save & Publish"}
        </button>
        <button onClick={onDone} className="btn-ghost">
          Cancel
        </button>
      </div>

      {showPicker && (
        <MediaPicker
          onPick={(url) => {
            set({ cover: url });
            setShowPicker(false);
          }}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}

/* ---------------- Media ---------------- */

function useMedia() {
  const [files, setFiles] = useState<MediaFile[] | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(() => {
    api<{ files: MediaFile[] }>("/api/admin/media")
      .then((d) => setFiles(d.files.sort((a, b) => (a.name < b.name ? 1 : -1))))
      .catch((e) => setError(e.message));
  }, []);
  useEffect(load, [load]);
  return { files, error, load };
}

function UploadButton({ onUploaded }: { onUploaded: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          setBusy(true);
          try {
            const fd = new FormData();
            fd.append("file", file);
            await api("/api/admin/media", { method: "POST", body: fd });
            onUploaded();
          } catch (err) {
            alert(err instanceof Error ? err.message : "Upload failed");
          } finally {
            setBusy(false);
            e.target.value = "";
          }
        }}
      />
      <button onClick={() => inputRef.current?.click()} disabled={busy} className="btn-gold !py-2.5 !px-5 disabled:opacity-60">
        {busy ? "Uploading…" : "+ Upload Image"}
      </button>
    </>
  );
}

function MediaManager() {
  const { files, error, load } = useMedia();

  const remove = async (name: string) => {
    if (!confirm(`Delete ${name}?`)) return;
    try {
      await api(`/api/admin/media/${name}`, { method: "DELETE" });
      load();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Delete failed");
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-2xl text-bone">Media Library</h2>
        <UploadButton onUploaded={load} />
      </div>
      {error && <p className="text-red-400">{error}</p>}
      {!files ? (
        <p className="text-mist">Loading…</p>
      ) : files.length === 0 ? (
        <p className="text-mist">No uploads yet. Site images in /images/ can also be used as covers.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {files.map((f) => (
            <div key={f.name} className="card-lux overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.url} alt={f.name} className="aspect-[4/3] w-full object-cover" />
              <div className="p-3">
                <p className="truncate text-[0.7rem] text-mist" title={f.name}>
                  {f.name}
                </p>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => navigator.clipboard.writeText(f.url)}
                    className="flex-1 border border-gold/30 py-1.5 text-[0.6rem] tracking-[0.16em] uppercase text-gold hover:bg-gold/10 transition-colors"
                  >
                    Copy URL
                  </button>
                  <button
                    onClick={() => remove(f.name)}
                    className="border border-red-400/30 px-3 py-1.5 text-[0.6rem] tracking-[0.16em] uppercase text-red-300 hover:border-red-400/70 transition-colors"
                  >
                    Del
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MediaPicker({ onPick, onClose }: { onPick: (url: string) => void; onClose: () => void }) {
  const { files } = useMedia();
  const siteImages = [
    "/images/hero-express-store.webp",
    "/images/about-city-night.webp",
    "/images/gallery-ampang-1.webp",
    "/images/gallery-ciq-2.webp",
    "/images/gallery-mart-4.webp",
    "/images/gallery-saudi-1.webp",
    "/images/gallery-jpo-1.webp",
    "/images/heritage-1970.webp",
    "/images/outlet-mall.webp",
    "/images/outlet-foodtruck.webp",
  ];
  const all = [...(files ?? []).map((f) => f.url), ...siteImages];

  return (
    <div className="lightbox !z-[10001]" onClick={onClose}>
      <div
        className="max-h-[80vh] w-full max-w-3xl overflow-y-auto border border-gold/25 bg-coal p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-xl text-bone">Choose an image</h3>
          <button onClick={onClose} className="text-gold hover:text-gold-bright">
            ✕
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {all.map((url) => (
            <button key={url} onClick={() => onPick(url)} className="group border border-gold/15 hover:border-gold/60 transition-colors">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="aspect-[4/3] w-full object-cover" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
