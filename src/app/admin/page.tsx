"use client";

import React, { useState } from "react";
import {
  Lock,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Save,
  Upload,
  Layers,
  Image as ImageIcon,
} from "lucide-react";
import type { SanityBundleDoc, SanitySkylineDoc } from "@/lib/sanityCatalog";

export default function AdminDashboardPage() {
  const [passcode, setPasscode] = useState("");
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState<"photos" | "bundles">("photos");
  const [photos, setPhotos] = useState<SanitySkylineDoc[]>([]);
  const [bundles, setBundles] = useState<SanityBundleDoc[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // New photo form
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [location, setLocation] = useState("");
  const [mood, setMood] = useState("Golden Hour");
  const [orientation, setOrientation] = useState("landscape");
  const [file, setFile] = useState<File | null>(null);

  // New bundle form
  const [bTitle, setBTitle] = useState("");
  const [bDesc, setBDesc] = useState("");
  const [bPriceDollars, setBPriceDollars] = useState("14.99");
  const [bCompareDollars, setBCompareDollars] = useState("24.95");
  const [bBadge, setBBadge] = useState("Save 40%");
  const [bSelectedSlugs, setBSelectedSlugs] = useState<string[]>([]);

  async function loadCatalog(code: string) {
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/admin/catalog", {
        headers: { "x-admin-passcode": code },
      });
      if (!res.ok) {
        setAuthed(false);
        setStatus("Invalid passcode.");
        setLoading(false);
        return;
      }
      const data = (await res.json()) as {
        photos: SanitySkylineDoc[];
        bundles: SanityBundleDoc[];
      };
      setPhotos(data.photos || []);
      setBundles(data.bundles || []);
      setAuthed(true);
    } catch {
      setStatus("Could not reach catalog API.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAddPhoto(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !title || !location) {
      setStatus("Title, location, and image file are required.");
      return;
    }
    setLoading(true);
    setStatus("Uploading photo to Sanity CDN...");
    const form = new FormData();
    form.append("title", title);
    form.append("subtitle", subtitle);
    form.append("location", location);
    form.append("mood", mood);
    form.append("orientation", orientation);
    form.append("file", file);

    const res = await fetch("/api/admin/catalog", {
      method: "POST",
      headers: { "x-admin-passcode": passcode },
      body: form,
    });
    if (res.ok) {
      setTitle("");
      setSubtitle("");
      setLocation("");
      setFile(null);
      setStatus("Added new horizon to live catalog.");
      await loadCatalog(passcode);
    } else {
      const err = (await res.json()) as { error?: string };
      setStatus(err.error || "Upload failed.");
      setLoading(false);
    }
  }

  async function handleUpdatePhoto(photo: SanitySkylineDoc) {
    setLoading(true);
    const res = await fetch("/api/admin/catalog", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-passcode": passcode,
      },
      body: JSON.stringify({
        _id: photo._id,
        entityType: "photo",
        title: photo.title,
        subtitle: photo.subtitle,
        location: photo.location,
        mood: photo.mood,
        active: photo.active !== false,
      }),
    });
    if (res.ok) {
      setStatus(`Saved "${photo.title}".`);
      await loadCatalog(passcode);
    } else {
      setStatus("Save failed.");
      setLoading(false);
    }
  }

  async function handleAddBundle(e: React.FormEvent) {
    e.preventDefault();
    if (!bTitle || bSelectedSlugs.length === 0) {
      setStatus("Package title and at least one photo are required.");
      return;
    }
    setLoading(true);
    setStatus("Saving new package...");
    const res = await fetch("/api/admin/catalog", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-passcode": passcode,
      },
      body: JSON.stringify({
        entityType: "bundle",
        title: bTitle,
        description: bDesc,
        priceCents: Math.round(parseFloat(bPriceDollars || "14.99") * 100),
        compareAtCents: Math.round(parseFloat(bCompareDollars || "24.95") * 100),
        badge: bBadge,
        photoSlugs: bSelectedSlugs,
      }),
    });
    if (res.ok) {
      setBTitle("");
      setBDesc("");
      setBSelectedSlugs([]);
      setStatus("Created new package in live catalog.");
      await loadCatalog(passcode);
    } else {
      const err = (await res.json()) as { error?: string };
      setStatus(err.error || "Failed to create package.");
      setLoading(false);
    }
  }

  async function handleUpdateBundle(bundle: SanityBundleDoc) {
    setLoading(true);
    const res = await fetch("/api/admin/catalog", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-passcode": passcode,
      },
      body: JSON.stringify({
        _id: bundle._id,
        entityType: "bundle",
        title: bundle.title,
        subtitle: bundle.subtitle,
        description: bundle.description,
        priceCents: bundle.priceCents,
        compareAtCents: bundle.compareAtCents,
        badge: bundle.badge || "",
        photoSlugs: bundle.photoSlugs,
        active: bundle.active !== false,
      }),
    });
    if (res.ok) {
      setStatus(`Saved package "${bundle.title}".`);
      await loadCatalog(passcode);
    } else {
      setStatus("Save failed.");
      setLoading(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Remove "${name}" from the live catalog?`)) return;
    setLoading(true);
    const res = await fetch(
      `/api/admin/catalog?id=${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        headers: { "x-admin-passcode": passcode },
      }
    );
    if (res.ok) {
      setStatus(`Deleted "${name}".`);
      await loadCatalog(passcode);
    } else {
      setStatus("Delete failed.");
      setLoading(false);
    }
  }

  function toggleSlug(slug: string) {
    setBSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  if (!authed) {
    return (
      <main className="min-h-screen bg-cream flex items-center justify-center p-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadCatalog(passcode);
          }}
          className="w-full max-w-sm rounded-3xl border border-sand-deep bg-white p-8 shadow-lg"
        >
          <div className="flex items-center gap-2 text-[#7B4B94]">
            <Lock className="h-5 w-5" />
            <span className="text-xs font-semibold uppercase tracking-widest">
              Private Studio Console
            </span>
          </div>
          <h1 className="mt-3 font-serif text-2xl font-semibold text-slate-horizon">
            Open Horizon Prints
          </h1>
          <p className="mt-1 text-xs text-slate-muted">
            Enter your admin passcode to manage skyline photos and packages.
          </p>
          <input
            type="password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="Admin passcode"
            className="mt-5 w-full rounded-xl border border-sand-deep px-4 py-2.5 text-sm focus:border-[#7B4B94] focus:outline-none"
          />
          {status && <p className="mt-2 text-xs text-red-600">{status}</p>}
          <button
            type="submit"
            disabled={loading}
            className="mt-4 w-full rounded-full bg-[#7B4B94] py-2.5 text-sm font-semibold text-white hover:opacity-95"
          >
            {loading ? "Checking..." : "Unlock Console"}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-cream p-6 md:p-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-slate-horizon">
              Open Horizon Studio Manager
            </h1>
            <p className="text-xs text-slate-muted">
              Changes sync straight to Sanity and go live on openhorizonprints.com.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTab("photos")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                tab === "photos"
                  ? "bg-[#7B4B94] text-white"
                  : "bg-white text-slate-horizon border border-sand-deep"
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Photos ({photos.length})
            </button>
            <button
              onClick={() => setTab("bundles")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                tab === "bundles"
                  ? "bg-[#7B4B94] text-white"
                  : "bg-white text-slate-horizon border border-sand-deep"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Packages ({bundles.length})
            </button>
          </div>
        </div>

        {status && (
          <div className="rounded-2xl bg-white px-4 py-2.5 text-xs font-medium text-[#7B4B94] border border-sand-deep">
            {status}
          </div>
        )}

        {tab === "photos" ? (
          <>
            <form
              onSubmit={handleAddPhoto}
              className="rounded-3xl border border-sand-deep bg-white p-6 shadow-sm"
            >
              <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-slate-horizon">
                <Plus className="h-5 w-5 text-[#7B4B94]" />
                Add New Horizon Photo
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  type="text"
                  placeholder="Title (e.g. Bridgetown Dusk)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="rounded-xl border border-sand-deep px-3.5 py-2 text-sm"
                  required
                />
                <input
                  type="text"
                  placeholder="Location (e.g. Bridgetown, Barbados)"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="rounded-xl border border-sand-deep px-3.5 py-2 text-sm"
                  required
                />
                <input
                  type="text"
                  placeholder="Short caption"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="rounded-xl border border-sand-deep px-3.5 py-2 text-sm"
                />
                <select
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                  className="rounded-xl border border-sand-deep px-3.5 py-2 text-sm"
                >
                  <option>Golden Hour</option>
                  <option>Coastal Palms</option>
                  <option>Cloudscape</option>
                  <option>City &amp; Coast</option>
                </select>
                <select
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value)}
                  className="rounded-xl border border-sand-deep px-3.5 py-2 text-sm"
                >
                  <option value="landscape">Landscape</option>
                  <option value="portrait">Portrait</option>
                  <option value="panoramic">Panoramic</option>
                </select>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#7B4B94]/40 bg-cream px-3.5 py-2 text-xs text-slate-horizon">
                  <Upload className="h-4 w-4 text-[#7B4B94]" />
                  <span className="truncate">
                    {file ? file.name : "Choose high-res JPG/PNG"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="mt-4 rounded-full bg-[#7B4B94] px-6 py-2.5 text-xs font-semibold text-white hover:opacity-95"
              >
                {loading ? "Saving..." : "Upload & Publish"}
              </button>
            </form>

            <div className="grid gap-4">
              {photos.map((photo, idx) => (
                <div
                  key={photo._id}
                  className="flex flex-col gap-4 rounded-2xl border border-sand-deep bg-white p-4 sm:flex-row sm:items-center"
                >
                  <img
                    src={photo.image}
                    alt={photo.title}
                    className="h-20 w-28 shrink-0 rounded-xl object-cover bg-sand"
                  />
                  <div className="grid flex-1 gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      value={photo.title}
                      onChange={(e) => {
                        const next = [...photos];
                        next[idx] = { ...photo, title: e.target.value };
                        setPhotos(next);
                      }}
                      className="rounded-lg border border-sand-deep px-2.5 py-1.5 text-xs font-semibold"
                    />
                    <input
                      type="text"
                      value={photo.location}
                      onChange={(e) => {
                        const next = [...photos];
                        next[idx] = { ...photo, location: e.target.value };
                        setPhotos(next);
                      }}
                      className="rounded-lg border border-sand-deep px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={photo.subtitle}
                      onChange={(e) => {
                        const next = [...photos];
                        next[idx] = { ...photo, subtitle: e.target.value };
                        setPhotos(next);
                      }}
                      className="rounded-lg border border-sand-deep px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        handleUpdatePhoto({
                          ...photo,
                          active: photo.active === false,
                        })
                      }
                      className="rounded-full border border-sand-deep p-2 text-slate-muted hover:text-[#7B4B94]"
                      title={
                        photo.active === false ? "Show on site" : "Hide from site"
                      }
                    >
                      {photo.active === false ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      onClick={() => handleUpdatePhoto(photo)}
                      className="inline-flex items-center gap-1 rounded-full bg-slate-horizon px-3.5 py-1.5 text-xs font-semibold text-cream hover:bg-[#7B4B94]"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Save
                    </button>
                    <button
                      onClick={() => handleDelete(photo._id, photo.title)}
                      className="rounded-full border border-sand-deep p-2 text-slate-muted hover:text-red-600"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <form
              onSubmit={handleAddBundle}
              className="rounded-3xl border border-sand-deep bg-white p-6 shadow-sm"
            >
              <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-slate-horizon">
                <Plus className="h-5 w-5 text-[#7B4B94]" />
                Create New Digital Package
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <input
                  type="text"
                  placeholder="Package Title (e.g. Barbados Sunsets)"
                  value={bTitle}
                  onChange={(e) => setBTitle(e.target.value)}
                  className="rounded-xl border border-sand-deep px-3.5 py-2 text-sm sm:col-span-2"
                  required
                />
                <input
                  type="text"
                  placeholder="Price ($)"
                  value={bPriceDollars}
                  onChange={(e) => setBPriceDollars(e.target.value)}
                  className="rounded-xl border border-sand-deep px-3.5 py-2 text-sm"
                  required
                />
                <input
                  type="text"
                  placeholder="Compare-at Price ($)"
                  value={bCompareDollars}
                  onChange={(e) => setBCompareDollars(e.target.value)}
                  className="rounded-xl border border-sand-deep px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Short description"
                  value={bDesc}
                  onChange={(e) => setBDesc(e.target.value)}
                  className="rounded-xl border border-sand-deep px-3.5 py-2 text-sm sm:col-span-3"
                />
                <input
                  type="text"
                  placeholder="Badge (e.g. Save 40%)"
                  value={bBadge}
                  onChange={(e) => setBBadge(e.target.value)}
                  className="rounded-xl border border-sand-deep px-3.5 py-2 text-sm"
                />
              </div>

              <p className="mt-4 text-xs font-semibold text-slate-horizon">
                Select photos included in this package ({bSelectedSlugs.length} selected):
              </p>
              <div className="mt-2 grid max-h-48 grid-cols-2 gap-2 overflow-y-auto rounded-2xl border border-sand-deep bg-cream p-3 sm:grid-cols-3 lg:grid-cols-4">
                {photos.map((p) => {
                  const checked = bSelectedSlugs.includes(p.slug);
                  return (
                    <label
                      key={p.slug}
                      className={`flex cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs ${
                        checked
                          ? "border-[#7B4B94] bg-white font-semibold"
                          : "border-transparent bg-white/60"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSlug(p.slug)}
                      />
                      <span className="truncate">{p.title}</span>
                    </label>
                  );
                })}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-4 rounded-full bg-[#7B4B94] px-6 py-2.5 text-xs font-semibold text-white hover:opacity-95"
              >
                {loading ? "Saving..." : "Create Package"}
              </button>
            </form>

            <div className="grid gap-4">
              {bundles.map((b, idx) => (
                <div
                  key={b._id}
                  className="rounded-2xl border border-sand-deep bg-white p-5 space-y-3"
                >
                  <div className="grid gap-3 sm:grid-cols-4">
                    <input
                      type="text"
                      value={b.title}
                      onChange={(e) => {
                        const next = [...bundles];
                        next[idx] = { ...b, title: e.target.value };
                        setBundles(next);
                      }}
                      className="rounded-lg border border-sand-deep px-3 py-1.5 text-xs font-semibold sm:col-span-2"
                    />
                    <input
                      type="number"
                      value={(b.priceCents / 100).toFixed(2)}
                      step="0.01"
                      onChange={(e) => {
                        const next = [...bundles];
                        next[idx] = {
                          ...b,
                          priceCents: Math.round(
                            parseFloat(e.target.value || "0") * 100
                          ),
                        };
                        setBundles(next);
                      }}
                      className="rounded-lg border border-sand-deep px-3 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={b.badge || ""}
                      placeholder="Badge"
                      onChange={(e) => {
                        const next = [...bundles];
                        next[idx] = { ...b, badge: e.target.value };
                        setBundles(next);
                      }}
                      className="rounded-lg border border-sand-deep px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-slate-muted">
                      {b.photoSlugs.length} photos included
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          handleUpdateBundle({
                            ...b,
                            active: b.active === false,
                          })
                        }
                        className="rounded-full border border-sand-deep p-2 text-slate-muted hover:text-[#7B4B94]"
                        title={b.active === false ? "Show" : "Hide"}
                      >
                        {b.active === false ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        onClick={() => handleUpdateBundle(b)}
                        className="inline-flex items-center gap-1 rounded-full bg-slate-horizon px-3.5 py-1.5 text-xs font-semibold text-cream hover:bg-[#7B4B94]"
                      >
                        <Save className="h-3.5 w-3.5" />
                        Save Package
                      </button>
                      <button
                        onClick={() => handleDelete(b._id, b.title)}
                        className="rounded-full border border-sand-deep p-2 text-slate-muted hover:text-red-600"
                        title="Delete Package"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
