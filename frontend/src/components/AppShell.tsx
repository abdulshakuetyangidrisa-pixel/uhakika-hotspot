"use client";

import { ReactNode } from "react";
import AuthGuard from "./AuthGuard";
import Sidebar from "./Sidebar";

export default function AppShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-zinc-900 text-zinc-100 md:flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <h1 className="mb-4 text-2xl font-semibold">{title}</h1>
          {children}
        </main>
      </div>
    </AuthGuard>
  );
}
