"use client";

import { FileSpreadsheet, Scale, Package, Building2 } from "lucide-react";
import type { DashboardStats } from "@/lib/stock-utils";
import { formatKilograms, formatQuantity } from "@/lib/stock-utils";

interface DashboardStatsCardsProps {
  stats: DashboardStats;
  loading?: boolean;
}

export function DashboardStatsCards({
  stats,
  loading = false,
}: DashboardStatsCardsProps) {
  const cards = [
    {
      label: "Total Records",
      value: formatQuantity(stats.totalRecords),
      subtext: "Saved stock entries",
      icon: FileSpreadsheet,
      iconBg: "bg-blue-50 text-blue-600",
    },
    {
      label: "Total Kilograms",
      value: `${formatKilograms(stats.totalKilograms)} kg`,
      subtext: "Cumulative stock weight",
      icon: Scale,
      iconBg: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Total Quantity",
      value: formatQuantity(stats.totalQuantity),
      subtext: "Total units / items",
      icon: Package,
      iconBg: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Total Companies",
      value: formatQuantity(stats.totalCompanies),
      subtext: "Distinct suppliers",
      icon: Building2,
      iconBg: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                {loading ? (
                  <div className="mt-2 h-7 w-24 animate-pulse rounded bg-slate-200" />
                ) : (
                  <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
                    {card.value}
                  </p>
                )}
                <p className="mt-1 text-xs text-slate-500">{card.subtext}</p>
              </div>
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${card.iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
