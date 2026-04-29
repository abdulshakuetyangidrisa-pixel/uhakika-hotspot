"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { api } from "@/lib/api";

type Reports = { dailyIncome: number; monthlyIncome: number; activeUsers: number; packageSales: unknown[] };

export default function ReportsPage() {
  const [data, setData] = useState<Reports | null>(null);
  useEffect(() => {
    api<Reports>("/reports").then(setData);
  }, []);
  return (
    <AppShell title="Reports">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded bg-zinc-800 p-4">Daily Income: {data?.dailyIncome ?? 0}</div>
        <div className="rounded bg-zinc-800 p-4">Monthly Income: {data?.monthlyIncome ?? 0}</div>
        <div className="rounded bg-zinc-800 p-4">Active Users: {data?.activeUsers ?? 0}</div>
      </div>
      <h2 className="mt-4 mb-2">Package Sales</h2>
      <pre className="rounded bg-zinc-800 p-3 text-xs">{JSON.stringify(data?.packageSales ?? [], null, 2)}</pre>
    </AppShell>
  );
}
