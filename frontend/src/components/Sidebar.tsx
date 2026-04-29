"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const items = [
  ["Dashboard", "/dashboard"],
  ["Routers", "/routers"],
  ["Hotspot Users", "/hotspot-users"],
  ["Active Sessions", "/active-sessions"],
  ["Packages", "/packages"],
  ["Payments", "/payments"],
  ["Reports", "/reports"],
  ["Audit Logs", "/audit-logs"],
  ["Settings", "/settings"]
];

export default function Sidebar() {
  const path = usePathname();
  const router = useRouter();
  return (
    <aside className="w-full max-w-64 border-r border-zinc-800 bg-zinc-950 p-4">
      <h2 className="mb-5 text-lg font-semibold">Uhakika Hotspot</h2>
      <nav className="space-y-1">
        {items.map(([label, href]) => (
          <Link
            key={href}
            href={href}
            className={`block rounded px-3 py-2 text-sm ${
              path === href ? "bg-emerald-600 text-white" : "text-zinc-300 hover:bg-zinc-800"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
      <button
        className="mt-6 w-full rounded bg-red-600 px-3 py-2 text-sm"
        onClick={() => {
          localStorage.removeItem("uhakika_token");
          router.push("/login");
        }}
      >
        Logout
      </button>
    </aside>
  );
}
