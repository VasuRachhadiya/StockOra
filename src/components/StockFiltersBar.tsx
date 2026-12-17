"use client";

import {
  Search,
  FilterX,
  FileSpreadsheet,
  Download,
  Printer,
} from "lucide-react";
import type { SortOption, StockFilters } from "@/types/stock";

interface StockFiltersBarProps {
  filters: StockFilters;
  onChange: (next: StockFilters) => void;
  companies: string[];
  products: string[];
  sizes: string[];
  filteredCount: number;
  totalCount: number;
  onExportExcel: () => void;
  onExportCsv: () => void;
  onPrint: () => void;
}

export function StockFiltersBar({
  filters,
  onChange,
  companies,
  products,
  sizes,
  filteredCount,
  totalCount,
  onExportExcel,
  onExportCsv,
  onPrint,
}: StockFiltersBarProps) {
  const hasActiveFilters =
    Boolean(filters.search) ||
    Boolean(filters.company) ||
    Boolean(filters.product) ||
    Boolean(filters.size) ||
    Boolean(filters.date) ||
    filters.sort !== "default";

  const handleClear = () => {
    onChange({
      search: "",
      company: "",
      product: "",
      size: "",
      date: "",
      sort: "default",
    });
  };

  return (
    <div className="no-print space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search by company, product, size, or person name..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportExcel}
            disabled={filteredCount === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Export Excel
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            disabled={filteredCount === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onPrint}
            disabled={filteredCount === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Printer className="h-4 w-4" />
            Print
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        <select
          value={filters.company}
          onChange={(e) => onChange({ ...filters, company: e.target.value })}
          aria-label="Filter by company"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        >
          <option value="">All Companies</option>
          {companies.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={filters.product}
          onChange={(e) => onChange({ ...filters, product: e.target.value })}
          aria-label="Filter by product"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        >
          <option value="">All Products</option>
          {products.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          value={filters.size}
          onChange={(e) => onChange({ ...filters, size: e.target.value })}
          aria-label="Filter by size"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        >
          <option value="">All Sizes</option>
          {sizes.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={filters.date}
          onChange={(e) => onChange({ ...filters, date: e.target.value })}
          aria-label="Filter by date"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        />

        <select
          value={filters.sort}
          onChange={(e) =>
            onChange({ ...filters, sort: e.target.value as SortOption })
          }
          aria-label="Sort records"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        >
          <option value="default">Sort: Entry Order (Default)</option>
          <option value="date-desc">Sort: Date (Newest First)</option>
          <option value="date-asc">Sort: Date (Oldest First)</option>
          <option value="company-asc">Sort: Company Name (A–Z)</option>
          <option value="company-desc">Sort: Company Name (Z–A)</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
        <span>
          Showing{" "}
          <strong className="font-semibold text-slate-800">
            {filteredCount}
          </strong>{" "}
          of{" "}
          <strong className="font-semibold text-slate-800">{totalCount}</strong>{" "}
          records
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium text-blue-600 transition-colors hover:bg-blue-50"
          >
            <FilterX className="h-3.5 w-3.5" />
            Clear All Filters
          </button>
        )}
      </div>
    </div>
  );
}
