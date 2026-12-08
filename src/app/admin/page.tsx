"use client";

import React, { useState } from "react";
import { Lock, Plus, Trash2, Eye, EyeOff, Save, Upload } from "lucide-react";
import type { SanitySkylineDoc } from "@/lib/sanityCatalog";

export default function AdminDashboardPage() {
  const [passcode, setPasscode] = useState("");
  const [authed, setAuthed] = useState(false);
  const [photos, setPhotos] = useState<SanitySkylineDoc[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // New photo form
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [location, setLocation] = useState("");
  const [mood, setMood] = useState("Golden Hour");
  const [orientation, setOrientation] = useState("landscape");
  const [file, setFile] = useState<File | null>(null);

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
      const data = (await res.json()) as { photos: SanitySkylineDoc[] };
      setPhotos(data.photos || []);
      setAuthed(true);
    } catch {
      setStatus("Could not reach catalog API.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd(e: React.FormEvent) {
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

  async function handleUpdate(photo: SanitySkylineDoc) {
    setLoading(true);
    const res = await fetch("/api/admin/catalog", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-passcode": passcode,
      },
      body: JSON.stringify({
        _id: photo._id,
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

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Remove "${name}" from the catalog?`)) return;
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
            Enter your admin passcode to manage skyline photos.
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
          {status && (
            <span className="rounded-full bg-white px-4 py-1.5 text-xs font-medium text-[#7B4B94] border border-sand-deep">
              {status}
            </span>
          )}
        </div>

        {/* Add New Skyline Form */}
        <form
          onSubmit={handleAdd}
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

        {/* Existing Photos */}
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
                    handleUpdate({
                      ...photo,
                      active: photo.active === false,
                    })
                  }
                  className="rounded-full border border-sand-deep p-2 text-slate-muted hover:text-[#7B4B94]"
                  title={photo.active === false ? "Show on site" : "Hide from site"}
                >
                  {photo.active === false ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
                <button
                  onClick={() => handleUpdate(photo)}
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
      </div>
    </main>
  );
}
