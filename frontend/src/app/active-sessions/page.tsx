"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { api } from "@/lib/api";

type RouterModel = { id: string; name: string };

export default function ActiveSessionsPage() {
  const [routers, setRouters] = useState<RouterModel[]>([]);
  const [routerId, setRouterId] = useState("");
  const [sessions, setSessions] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    api<RouterModel[]>("/routers").then(setRouters);
  }, []);

  const loadSessions = async (id: string) => {
    setRouterId(id);
    if (!id) return;
    const data = await api<Record<string, unknown>[]>(`/active-sessions?routerId=${id}`);
    setSessions(data);
  };

  return (
    <AppShell title="Active Sessions">
      <select className="rounded bg-zinc-800 p-2" value={routerId} onChange={(e) => loadSessions(e.target.value)}>
        <option value="">Select Router</option>
        {routers.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
      </select>
      <div className="mt-4 space-y-2">
        {sessions.map((s, idx) => <pre key={idx} className="overflow-auto rounded bg-zinc-800 p-3 text-xs">{JSON.stringify(s, null, 2)}</pre>)}
      </div>
    </AppShell>
  );
}
