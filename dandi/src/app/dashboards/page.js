"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export default function DashboardsPage() {
  const [keys, setKeys] = useState([]);
  const [name, setName] = useState("");
  const [value, setValue] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [visibleKeys, setVisibleKeys] = useState({});
  const nameInputRef = useRef(null);

  const loadKeys = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/keys");
      if (!res.ok) {
        throw new Error("Failed to load keys");
      }
      const data = await res.json();
      setKeys(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Something went wrong while loading keys.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadKeys();
  }, []);

  const resetForm = () => {
    setName("");
    setValue("");
    setEditingId(null);
  };

  const handleNewClick = () => {
    resetForm();
    if (nameInputRef.current) {
      nameInputRef.current.focus();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedValue = value.trim();
    if (!trimmedName || !trimmedValue || submitting) return;

    setSubmitting(true);
    setError("");

    try {
      if (editingId !== null) {
        const res = await fetch(`/api/keys/${editingId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name: trimmedName, value: trimmedValue }),
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || "Failed to update key");
        }
      } else {
        const res = await fetch("/api/keys", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name: trimmedName, value: trimmedValue }),
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || "Failed to create key");
        }
      }

      await loadKeys();
      resetForm();
    } catch (err) {
      setError(err.message || "Something went wrong while saving the key.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (key) => {
    setEditingId(key.id);
    setName(key.name);
    setValue(key.value);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this API key?")) {
      return;
    }

    setError("");

    // Optimistically remove the key from local state for instant feedback.
    setKeys((prev) => prev.filter((key) => key.id !== id));
    setVisibleKeys((prev) => {
      const next = { ...prev };
      // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
      delete next[id];
      return next;
    });

    try {
      const res = await fetch(`/api/keys/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to delete key");
      }

      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setError(err.message || "Something went wrong while deleting the key.");
    }
  };

  const maskValue = (v) => {
    if (!v) return "";
    if (v.length <= 4) return v;
    return `${"*".repeat(Math.max(0, v.length - 4))}${v.slice(-4)}`;
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900 dark:bg-slate-950 dark:text-slate-50">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white/80 px-4 py-6 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/80 md:flex md:flex-col">
        <div className="mb-8 flex items-center gap-2 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-xs font-semibold text-slate-50 dark:bg-slate-100 dark:text-slate-900">
            AK
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight">ApiKeeper</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">API key management</p>
          </div>
        </div>

        <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="font-medium text-slate-800 dark:text-slate-100">Personal workspace</p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Manage keys for your own projects.
          </p>
        </div>

        <nav className="flex-1 space-y-1 text-sm">
          <p className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Pages
          </p>
          <Link
            href="/dashboards"
            className="flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-slate-50 shadow-sm dark:bg-slate-100 dark:text-slate-900"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Overview
          </Link>
          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <span className="h-1.5 w-1.5 rounded-full border border-slate-400" />
            API Playground
          </button>
          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Use Cases
          </button>
          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Billing
          </button>
          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Settings
          </button>
          <div className="mt-4 border-t border-dashed border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <p>Documentation</p>
            <p className="mt-1">Remote MCP</p>
          </div>
        </nav>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <p className="font-medium text-slate-800 dark:text-slate-100">Usage</p>
          <p className="mt-1 text-[11px]">
            0 / 10,000 credits this month. Upgrade your plan when you start hitting limits.
          </p>
        </div>
      </aside>

      {/* Main area */}
      <main className="flex min-h-screen flex-1 flex-col">
        {/* Top bar */}
        <header className="border-b border-slate-200 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 px-4 py-4 text-slate-50 shadow-sm sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Pages / Overview
              </p>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Overview</h1>
              <p className="mt-1 text-xs text-slate-300">
                Manage your API keys and keep an eye on usage.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-full bg-slate-900/60 px-3 py-1 text-xs shadow-sm ring-1 ring-slate-700/80">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="font-medium">Operational</span>
              </div>
              <Link
                href="/"
                className="rounded-full border border-slate-500/70 bg-slate-900/40 px-4 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:bg-slate-50 hover:text-slate-900"
              >
                Back to home
              </Link>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-10">
          {/* Plan + summary card */}
          <section className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Plan
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-50">
                    Monthly · Developer
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1 text-xs text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700">
                  <span className="font-medium">Pay as you go</span>
                  <span className="relative inline-flex h-4 w-7 items-center rounded-full bg-slate-300">
                    <span className="inline-block h-3 w-3 translate-x-1 rounded-full bg-white shadow-sm" />
                  </span>
                </div>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div className="h-full w-1/6 bg-emerald-400" />
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                You are using 0 of 10,000 monthly credits. You will be billed only for what you use.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <p className="font-medium text-slate-700 dark:text-slate-100">Total API keys</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-50">
                  {keys.length}
                </p>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Create separate keys for different environments and projects.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <p className="font-medium text-slate-700 dark:text-slate-100">
                  This month&apos;s usage
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-50">
                  0
                </p>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Once your applications go live, you&apos;ll see aggregate call counts here.
                </p>
              </div>
            </div>
          </section>

          {/* API Keys table */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                  API Keys
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Create keys for each environment and rotate them regularly.
                </p>
              </div>
              <button
                type="button"
                onClick={handleNewClick}
                className="inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-1.5 text-xs font-medium text-slate-50 shadow-sm transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
              >
                <span className="mr-2 flex h-4 w-4 items-center justify-center rounded-full bg-slate-800 text-[10px] text-slate-50 dark:bg-slate-900">
                  +
                </span>
                New key
              </button>
            </div>

            {loading ? (
              <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
                Loading API keys...
              </p>
            ) : keys.length === 0 ? (
              <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
                No API keys yet. Use the form below to create your first key.
              </p>
            ) : (
              <div className="-mx-2 mt-4 overflow-x-auto">
                <table className="min-w-full border-separate border-spacing-y-2">
                  <thead>
                    <tr className="text-left text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      <th className="px-2 py-1">Name</th>
                      <th className="px-2 py-1">Type</th>
                      <th className="px-2 py-1">Usage</th>
                      <th className="px-2 py-1">Key</th>
                      <th className="px-2 py-1 text-right">Options</th>
                    </tr>
                  </thead>
                  <tbody>
                    {keys.map((key) => (
                      <tr
                        key={key.id}
                        className="rounded-xl bg-slate-50 text-sm text-slate-800 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-100 dark:ring-slate-700"
                      >
                        <td className="max-w-[160px] truncate px-2 py-3 align-middle text-sm font-medium">
                          {key.name}
                        </td>
                        <td className="px-2 py-3 align-middle text-xs text-slate-500 dark:text-slate-400">
                          dev
                        </td>
                        <td className="px-2 py-3 align-middle text-xs text-slate-500 dark:text-slate-400">
                          0
                        </td>
                        <td className="max-w-[260px] px-2 py-3 align-middle">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-mono text-xs text-slate-600 dark:text-slate-300">
                              {visibleKeys[key.id] ? key.value : maskValue(key.value)}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setVisibleKeys((prev) => ({
                                  ...prev,
                                  [key.id]: !prev[key.id],
                                }))
                              }
                              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-[11px] text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                              aria-label={visibleKeys[key.id] ? "Hide key value" : "Show key value"}
                            >
                              {visibleKeys[key.id] ? "🙈" : "👁"}
                            </button>
                          </div>
                        </td>
                        <td className="px-2 py-3 align-middle">
                          <div className="flex justify-end gap-1.5 text-xs">
                            <button
                              type="button"
                              onClick={() => handleEdit(key)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                              aria-label="Edit key"
                            >
                              ✎
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(key.id)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-red-200 bg-white text-red-600 transition-colors hover:bg-red-50 dark:border-red-700/70 dark:bg-slate-900 dark:text-red-300 dark:hover:bg-red-950/40"
                              aria-label="Delete key"
                            >
                              ×
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Lower grid: Remote MCP-style info + form */}
          <section className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                Remote MCP
              </h3>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Connect your applications directly to this dashboard&apos;s API for a seamless
                experience without managing keys manually.
              </p>
              <ul className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                <li>• Use separate keys for production, staging, and local development.</li>
                <li>• Rotate keys regularly and delete those that are no longer in use.</li>
                <li>• Keep keys secret: never commit them to source control.</li>
              </ul>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Start by creating a key with the form on the right, then plug it into your
                configuration or environment variables.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                {editingId ? "Edit API key" : "Create a new API key"}
              </h3>

              <label className="text-xs font-medium text-slate-700 dark:text-slate-200">
                Name
                <input
                  ref={nameInputRef}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. default, production, staging"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none ring-0 transition-colors focus:border-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
                />
              </label>

              <label className="text-xs font-medium text-slate-700 dark:text-slate-200">
                API key
                <input
                  type="text"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="e.g. sk_live_..."
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none ring-0 transition-colors focus:border-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
                />
              </label>

              <div className="mt-1 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-xs font-medium text-slate-50 transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
                >
                  {submitting
                    ? editingId
                      ? "Saving..."
                      : "Creating..."
                    : editingId
                    ? "Save changes"
                    : "Create key"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="inline-flex items-center justify-center rounded-full border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                These keys are managed via the <code className="font-mono">/api/keys</code> CRUD
                API. Replace the in-memory store with your database when you are ready.
              </p>

              {error && (
                <p className="mt-2 text-[11px] font-medium text-red-600 dark:text-red-400">
                  {error}
                </p>
              )}
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
