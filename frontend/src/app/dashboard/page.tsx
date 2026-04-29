"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { api } from "@/lib/api";

type DashboardData = {
  totalUsers: number;
  activeUsers: number;
  totalIncome: number;
  routerStatus: { totalRouters: number };
  recentActivities: { id: string; action: string; createdAt: string }[];
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<DashboardData>("/dashboard").then(setData).catch((e) => setError(e.message));
  }, []);

  return (
    <AppShell title="Dashboard">
      {error && <p className="mb-4 text-red-400">{error}</p>}
      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded bg-zinc-800 p-4">Total Users: {data?.totalUsers ?? 0}</div>
        <div className="rounded bg-zinc-800 p-4">Active Users: {data?.activeUsers ?? 0}</div>
        <div className="rounded bg-zinc-800 p-4">Total Income: {data?.totalIncome ?? 0}</div>
        <div className="rounded bg-zinc-800 p-4">Routers: {data?.routerStatus.totalRouters ?? 0}</div>
      </div>
      <h2 className="mt-6 mb-3 text-lg">Recent Activities</h2>
      <div className="space-y-2">
        {data?.recentActivities?.map((a) => (
          <div key={a.id} className="rounded bg-zinc-800 p-3 text-sm">
            {a.action} - {new Date(a.createdAt).toLocaleString()}
          </div>
        ))}
      </div>
    </AppShell>
  );
}
