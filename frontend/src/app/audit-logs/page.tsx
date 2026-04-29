"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { api } from "@/lib/api";

type AuditLog = { id: string; action: string; entity: string; success: boolean; createdAt: string };

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  useEffect(() => {
    api<AuditLog[]>("/audit-logs").then(setLogs);
  }, []);
  return (
    <AppShell title="Audit Logs">
      <div className="space-y-2">
        {logs.map((log) => (
          <div key={log.id} className="rounded bg-zinc-800 p-3 text-sm">
            [{new Date(log.createdAt).toLocaleString()}] {log.action} {log.entity} - {log.success ? "SUCCESS" : "FAILED"}
          </div>
        ))}
      </div>
    </AppShell>
  );
}
