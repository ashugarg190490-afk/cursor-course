"use client";

import Link from "next/link";

export default function AboutUsPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-3xl flex-col gap-10 py-16 px-6 sm:px-10 lg:px-16 bg-white dark:bg-black">
        <header className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
              About This Application
            </h1>
            <p className="mt-2 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
              This app is a simple API key management dashboard built with Next.js. It lets you
              create, view, update, and delete API keys through a clean, modern interface.
            </p>
          </div>
          <Link
            href="/"
            className="rounded-full border border-black/[.08] px-4 py-2 text-sm text-zinc-700 transition-colors hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-200 dark:hover:bg-[#1a1a1a]"
          >
            ← Back to home
          </Link>
        </header>

        <section className="space-y-4 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
          <p>
            The main dashboard at <code>/dashboards</code> gives you a focused view of all the API
            keys your applications use. You can quickly create new keys, rename existing ones, and
            remove keys that are no longer needed.
          </p>
          <p>
            Under the hood, the dashboard talks to a simple CRUD API exposed under{" "}
            <code>/api/keys</code>. In this starter project, keys are stored in memory for
            demonstration purposes, but you can easily swap the in-memory store for a real
            database, add authentication, and enforce per-user access control.
          </p>
          <p>
            Use this project as a foundation for building secure, auditable key management into
            your own systems.
          </p>
        </section>
      </main>
    </div>
  );
}

