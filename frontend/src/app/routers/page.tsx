"use client";

import { FormEvent, useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { api } from "@/lib/api";

type RouterModel = { id: string; name: string; host: string; port: number; useTLS: boolean };

export default function RoutersPage() {
  const [routers, setRouters] = useState<RouterModel[]>([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", host: "", port: "443", username: "", password: "", useTLS: true });

  const load = () => api<RouterModel[]>("/routers").then(setRouters).catch((e) => setError(e.message));
  useEffect(() => {
    void load();
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    await api("/routers", { method: "POST", body: JSON.stringify({ ...form, port: Number(form.port) }) });
    setForm({ name: "", host: "", port: "443", username: "", password: "", useTLS: true });
    load();
  };

  return (
    <AppShell title="Routers">
      <form className="grid gap-3 rounded bg-zinc-800 p-4 md:grid-cols-3" onSubmit={submit}>
        <input className="rounded bg-zinc-700 p-2" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="rounded bg-zinc-700 p-2" placeholder="Public host/DDNS/VPN hostname" value={form.host} onChange={(e) => setForm({ ...form, host: e.target.value })} />
        <input className="rounded bg-zinc-700 p-2" placeholder="Port" value={form.port} onChange={(e) => setForm({ ...form, port: e.target.value })} />
        <input className="rounded bg-zinc-700 p-2" placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
        <input className="rounded bg-zinc-700 p-2" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.useTLS} onChange={(e) => setForm({ ...form, useTLS: e.target.checked })} />Use TLS (HTTPS)</label>
        <button className="rounded bg-emerald-600 px-3 py-2 md:col-span-3">Add Router</button>
      </form>
      {error && <p className="mt-2 text-red-400">{error}</p>}
      <div className="mt-4 space-y-2">
        {routers.map((router) => (
          <div key={router.id} className="rounded bg-zinc-800 p-3 text-sm">
            {router.name} - {router.host}:{router.port} ({router.useTLS ? "HTTPS" : "HTTP"})
          </div>
        ))}
      </div>
    </AppShell>
  );
}
