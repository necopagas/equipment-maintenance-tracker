"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = { href: string; label: string };

const sections: Array<{ title?: string; items: NavItem[] }> = [
  { items: [{ href: "/", label: "Dashboard" }] },
  { title: "Assets", items: [
    { href: "/equipment", label: "Equipment" },
    { href: "/equipment/new", label: "Add Equipment" },
    { href: "/locations", label: "Locations" },
    { href: "/locations/new", label: "Add Location" },
  ]},
  { title: "Operations", items: [
    { href: "/logs", label: "Maintenance Logs" },
    { href: "/logs/new", label: "Add Log" },
    { href: "/holidays", label: "Holidays" },
  ]},
  { title: "Requests", items: [
    { href: "/requests", label: "All Requests" },
  ]},
];

export default function SidebarNav({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname() || "/";

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <aside className={`${mobile ? "flex" : "hidden md:flex"} fixed inset-y-0 left-0 w-64 shrink-0 border-r bg-white px-4 py-6 flex-col`}>
      <div className="mb-6 text-lg font-semibold">Maint Tracker</div>
      <nav className="flex-1 space-y-3 text-sm">
        {sections.map((sec, i) => (
          <div key={i}>
            {sec.title && <div className="mb-1 text-xs uppercase text-gray-500">{sec.title}</div>}
            <div className="space-y-1">
              {sec.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block rounded px-3 py-2 transition-colors ${
                    isActive(item.href)
                      ? "bg-blue-50 text-blue-700"
                      : "hover:bg-gray-100"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="mt-auto text-xs text-gray-500">v0.1</div>
    </aside>
  );
}
