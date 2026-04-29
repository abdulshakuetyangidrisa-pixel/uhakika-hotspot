"use client";

import { FormEvent, useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { api } from "@/lib/api";

type PackageModel = { id: string; name: string; price: string; durationHours: number; bandwidthLimit: string };

export default function PackagesPage() {
  const [packages, setPackages] = useState<PackageModel[]>([]);
  const [form, setForm] = useState({ name: "", price: "", durationHours: "", bandwidthLimit: "", mikroTikProfile: "" });
  const load = () => api<PackageModel[]>("/packages").then(setPackages);
  useEffect(() => {
    void load();
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await api("/packages", {
      method: "POST",
      body: JSON.stringify({
        ...form,
        price: Number(form.price),
        durationHours: Number(form.durationHours)
      })
    });
    setForm({ name: "", price: "", durationHours: "", bandwidthLimit: "", mikroTikProfile: "" });
    load();
  };

  return (
    <AppShell title="Packages">
      <form className="grid gap-3 rounded bg-zinc-800 p-4 md:grid-cols-2" onSubmit={submit}>
        <input className="rounded bg-zinc-700 p-2" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="rounded bg-zinc-700 p-2" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
        <input className="rounded bg-zinc-700 p-2" placeholder="Duration (hours)" value={form.durationHours} onChange={(e) => setForm({ ...form, durationHours: e.target.value })} />
        <input className="rounded bg-zinc-700 p-2" placeholder="Bandwidth limit" value={form.bandwidthLimit} onChange={(e) => setForm({ ...form, bandwidthLimit: e.target.value })} />
        <input className="rounded bg-zinc-700 p-2 md:col-span-2" placeholder="MikroTik Profile (optional)" value={form.mikroTikProfile} onChange={(e) => setForm({ ...form, mikroTikProfile: e.target.value })} />
        <button className="rounded bg-emerald-600 px-3 py-2 md:col-span-2">Create Package</button>
      </form>
      <div className="mt-4 space-y-2">
        {packages.map((p) => <div key={p.id} className="rounded bg-zinc-800 p-3">{p.name} - {p.price} / {p.durationHours}h / {p.bandwidthLimit}</div>)}
      </div>
    </AppShell>
  );
}
