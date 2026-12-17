"use client";

import {
  LayoutDashboard,
  TableProperties,
  PlusCircle,
  Boxes,
  X,
  ShieldCheck,
} from "lucide-react";

export type NavTab = "dashboard" | "records" | "add";

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  totalRecords: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenLegal: () => void;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  totalRecords,
  mobileOpen,
  onCloseMobile,
  onOpenLegal,
}: SidebarProps) {
  const navItems: Array<{
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    {
      id: "records",
      label: "Stock Records",
      icon: TableProperties,
      badge: totalRecords,
    },
    { id: "add", label: "Add New Record", icon: PlusCircle },
  ];

  const handleNav = (id: NavTab) => {
    onSelectTab(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="no-print fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Boxes className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight text-slate-900">
                STOCKORA
              </span>
              <span className="block text-[11px] font-medium text-slate-500">
                Stock Management
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          <p className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Navigation
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? "text-blue-600" : "text-slate-400"
                    }`}
                  />
                  {item.label}
                </span>
                {typeof item.badge === "number" && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      isActive
                        ? "bg-blue-100 text-blue-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-2.5 border-t border-slate-200 p-4">
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-700">
              Auto-Sequential Sr. No.
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              Serial numbers recalculate automatically on every add, filter, or
              delete with zero gaps.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onOpenLegal();
              onCloseMobile();
            }}
            className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <ShieldCheck className="h-4 w-4 text-blue-600" />
            <span>Legal, Privacy &amp; License</span>
          </button>
        </div>
      </aside>
    </>
  );
}
