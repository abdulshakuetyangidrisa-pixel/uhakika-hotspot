"use client";

import { FormEvent, useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { api } from "@/lib/api";

type Payment = { id: string; customerName: string; phone: string; amount: string; status: string };

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [form, setForm] = useState({ customerName: "", phone: "", amount: "", status: "PENDING" });
  const load = () => api<Payment[]>("/payments").then(setPayments);
  useEffect(() => {
    void load();
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await api("/payments", { method: "POST", body: JSON.stringify({ ...form, amount: Number(form.amount) }) });
    setForm({ customerName: "", phone: "", amount: "", status: "PENDING" });
    load();
  };

  return (
    <AppShell title="Payments">
      <form className="grid gap-3 rounded bg-zinc-800 p-4 md:grid-cols-2" onSubmit={submit}>
        <input className="rounded bg-zinc-700 p-2" placeholder="Customer Name" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
        <input className="rounded bg-zinc-700 p-2" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <input className="rounded bg-zinc-700 p-2" placeholder="Amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
        <select className="rounded bg-zinc-700 p-2" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
          <option value="PENDING">PENDING</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="FAILED">FAILED</option>
        </select>
        <button className="rounded bg-emerald-600 px-3 py-2 md:col-span-2">Record Payment</button>
      </form>
      <div className="mt-4 space-y-2">
        {payments.map((p) => <div key={p.id} className="rounded bg-zinc-800 p-3">{p.customerName} - {p.phone} - {p.amount} ({p.status})</div>)}
      </div>
    </AppShell>
  );
}
