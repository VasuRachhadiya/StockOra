"use client";

import { useState, useMemo } from "react";
import {
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Inbox,
} from "lucide-react";
import type { StockRecordWithSerial } from "@/types/stock";
import {
  formatDateDisplay,
  formatKilograms,
  formatQuantity,
} from "@/lib/stock-utils";

interface StockTableProps {
  records: StockRecordWithSerial[];
  loading: boolean;
  hasActiveFilters: boolean;
  onView: (record: StockRecordWithSerial) => void;
  onEdit: (record: StockRecordWithSerial) => void;
  onDelete: (record: StockRecordWithSerial) => void;
  onAddNew?: () => void;
}

export function StockTable({
  records,
  loading,
  hasActiveFilters,
  onView,
  onEdit,
  onDelete,
  onAddNew,
}: StockTableProps) {
  const [pageSize, setPageSize] = useState<number>(10);
  const [page, setPage] = useState<number>(1);

  const totalPages = Math.max(1, Math.ceil(records.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedRecords = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return records.slice(start, start + pageSize);
  }, [records, safePage, pageSize]);

  const totals = useMemo(() => {
    let kg = 0;
    let qty = 0;
    for (const r of records) {
      kg += Number(r.kilograms) || 0;
      qty += Number(r.quantity) || 0;
    }
    return {
      kilograms: Math.round(kg * 1000) / 1000,
      quantity: qty,
    };
  }, [records]);

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="space-y-3">
          <div className="h-5 w-48 animate-pulse rounded bg-slate-200" />
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="h-11 w-full animate-pulse rounded-lg bg-slate-100"
            />
          ))}
        </div>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <Inbox className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-slate-900">
          {hasActiveFilters
            ? "No matching stock records found"
            : "No stock records yet"}
        </h3>
        <p className="mt-1 max-w-sm text-xs text-slate-500">
          {hasActiveFilters
            ? "Try adjusting your search query or clearing active filters."
            : "Add your first stock entry to begin tracking company inventory, weights, and quantities."}
        </p>
        {!hasActiveFilters && onAddNew && (
          <button
            type="button"
            onClick={onAddNew}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Add First Record
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="print-container overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <th className="w-20 px-4 py-3.5">Sr. No.</th>
              <th className="px-4 py-3.5">Company Name</th>
              <th className="px-4 py-3.5">Product Name</th>
              <th className="px-4 py-3.5">Size No. / Name</th>
              <th className="px-4 py-3.5 text-right">Kilograms</th>
              <th className="px-4 py-3.5 text-right">Quantity</th>
              <th className="px-4 py-3.5">Person Name</th>
              <th className="px-4 py-3.5">Date</th>
              <th className="no-print w-32 px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginatedRecords.map((rec) => (
              <tr
                key={rec.id}
                className="transition-colors hover:bg-slate-50/90"
              >
                <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                  <span className="inline-flex min-w-7 items-center justify-center rounded-md bg-slate-100 px-2 py-0.5 text-slate-800">
                    {rec.srNo}
                  </span>
                </td>
                <td className="px-4 py-3 font-medium text-slate-900">
                  {rec.companyName}
                </td>
                <td className="px-4 py-3 text-slate-700">{rec.productName}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700">
                    {rec.sizeName}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-mono text-xs font-medium text-slate-800">
                  {formatKilograms(rec.kilograms)} kg
                </td>
                <td className="px-4 py-3 text-right font-mono text-xs font-medium text-slate-800">
                  {formatQuantity(rec.quantity)}
                </td>
                <td className="px-4 py-3 text-slate-700">{rec.personName}</td>
                <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-600">
                  {formatDateDisplay(rec.recordDate)}
                </td>
                <td className="no-print px-4 py-3 text-right">
                  <div className="inline-flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onView(rec)}
                      title="View record"
                      aria-label={`View record ${rec.srNo}`}
                      className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(rec)}
                      title="Edit record"
                      aria-label={`Edit record ${rec.srNo}`}
                      className="rounded-md p-1.5 text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-700"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(rec)}
                      title="Delete record"
                      aria-label={`Delete record ${rec.srNo}`}
                      className="rounded-md p-1.5 text-red-600 transition-colors hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold text-slate-900">
              <td colSpan={4} className="px-4 py-3 text-xs uppercase">
                Totals ({records.length}{" "}
                {records.length === 1 ? "record" : "records"})
              </td>
              <td className="px-4 py-3 text-right font-mono text-xs text-blue-700">
                {formatKilograms(totals.kilograms)} kg
              </td>
              <td className="px-4 py-3 text-right font-mono text-xs text-blue-700">
                {formatQuantity(totals.quantity)}
              </td>
              <td colSpan={3} className="px-4 py-3" />
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <span>Rows per page:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>

        <div className="flex items-center gap-3">
          <span>
            Page <strong>{safePage}</strong> of <strong>{totalPages}</strong>
          </span>
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="rounded border border-slate-300 p-1 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              className="rounded border border-slate-300 p-1 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
