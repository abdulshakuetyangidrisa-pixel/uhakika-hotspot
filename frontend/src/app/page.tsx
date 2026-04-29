import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <main className="rounded-xl border border-zinc-800 bg-zinc-900 p-8 text-center">
        <h1 className="text-3xl font-bold">Uhakika Hotspot Management</h1>
        <p className="mt-2 text-zinc-400">Professional online ISP hotspot operations dashboard.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link className="rounded bg-emerald-600 px-4 py-2" href="/login">
            Admin Login
          </Link>
          <Link className="rounded bg-zinc-700 px-4 py-2" href="/dashboard">
            Open Dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}
