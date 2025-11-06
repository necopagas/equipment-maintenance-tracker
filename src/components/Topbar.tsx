"use client";

import { usePathname } from "next/navigation";
import { MenuIcon } from "@/components/ui/Icons";

function titleFromPath(path: string) {
  if (path === "/") return "Dashboard";
  if (path.startsWith("/equipment/new")) return "New Equipment";
  if (path.startsWith("/equipment")) return "Equipment";
  if (path.startsWith("/locations/new")) return "New Location";
  if (path.startsWith("/locations/")) return "Location";
  if (path.startsWith("/locations")) return "Locations";
  if (path.startsWith("/logs/new")) return "New Log";
  if (path.startsWith("/logs")) return "Maintenance Logs";
  if (path.startsWith("/holidays")) return "Holidays";
  if (path.startsWith("/requests/new")) return "New Request";
  if (path.startsWith("/requests")) return "Requests";
  if (path.startsWith("/reports/equipment")) return "Equipment Report";
  return "";
}

export default function Topbar({ onMenu }: { onMenu: () => void }) {
  const pathname = usePathname() || "/";
  const title = titleFromPath(pathname);
  return (
    <div className="sticky top-0 z-30 mb-4 flex items-center gap-3 bg-gray-50/80 py-2 backdrop-blur md:mb-6">
      <button className="inline-flex h-9 w-9 items-center justify-center rounded-md border md:hidden" onClick={onMenu} aria-label="Open menu">
        <MenuIcon className="h-5 w-5" />
      </button>
      <div className="text-lg font-semibold">{title}</div>
    </div>
  );
}
