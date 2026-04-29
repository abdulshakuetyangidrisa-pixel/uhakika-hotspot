"use client";

import { FormEvent, useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { api } from "@/lib/api";

type User = { id: string; username: string; enabled: boolean; routerId: string };
type RouterModel = { id: string; name: string };

export default function HotspotUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [routers, setRouters] = useState<RouterModel[]>([]);
  const [form, setForm] = useState({ routerId: "", username: "", password: "", profile: "" });
  const [error, setError] = useState("");

  const load = async () => {
    const [u, r] = await Promise.all([api<User[]>("/hotspot-users"), api<RouterModel[]>("/routers")]);
    setUsers(u);
    setRouters(r);
  };
  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await api("/hotspot-users", { method: "POST", body: JSON.stringify(form) });
    setForm({ routerId: "", username: "", password: "", profile: "" });
    load();
  };

  return (
    <AppShell title="Hotspot Users">
      <form className="grid gap-3 rounded bg-zinc-800 p-4 md:grid-cols-2" onSubmit={submit}>
        <select className="rounded bg-zinc-700 p-2" value={form.routerId} onChange={(e) => setForm({ ...form, routerId: e.target.value })}>
          <option value="">Select Router</option>
          {routers.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
        <input className="rounded bg-zinc-700 p-2" placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
        <input className="rounded bg-zinc-700 p-2" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <input className="rounded bg-zinc-700 p-2" placeholder="Profile/Package" value={form.profile} onChange={(e) => setForm({ ...form, profile: e.target.value })} />
        <button className="rounded bg-emerald-600 px-3 py-2 md:col-span-2">Create Hotspot User</button>
      </form>
      {error && <p className="mt-2 text-red-400">{error}</p>}
      <div className="mt-4 space-y-2">
        {users.map((u) => <div key={u.id} className="rounded bg-zinc-800 p-3">{u.username} - {u.enabled ? "Enabled" : "Disabled"}</div>)}
      </div>
    </AppShell>
  );
}
