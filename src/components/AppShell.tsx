"use client";

import { useState } from "react";
import SidebarNav from "@/components/SidebarNav";
import Topbar from "@/components/Topbar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      <SidebarNav />
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 z-50 w-64 bg-white shadow-xl">
            <SidebarNav mobile />
          </div>
        </div>
      )}
      <main className="flex-1 md:pl-64">
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
          <Topbar onMenu={() => setMobileOpen(true)} />
          {children}
        </div>
      </main>
    </div>
  );
}
