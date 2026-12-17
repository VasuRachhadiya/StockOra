"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { Menu, PlusCircle, RefreshCw, X } from "lucide-react";
import type {
  StockFilters,
  StockRecord,
  StockRecordInput,
  StockRecordWithSerial,
} from "@/types/stock";
import {
  computeDashboardStats,
  filterAndSortRecords,
  getTodayIsoDate,
} from "@/lib/stock-utils";
import { exportToCsv, exportToExcel } from "@/lib/export-utils";
import {
  clientCreateRecord,
  clientDeleteRecord,
  clientListRecords,
  clientUpdateRecord,
} from "@/lib/client-storage";
import { Sidebar, type NavTab } from "@/components/Sidebar";
import { DashboardStatsCards } from "@/components/DashboardStatsCards";
import { StockRecordForm } from "@/components/StockRecordForm";
import { StockFiltersBar } from "@/components/StockFiltersBar";
import { StockTable } from "@/components/StockTable";
import {
  DeleteConfirmModal,
  EditRecordModal,
  ViewRecordModal,
} from "@/components/RecordModals";
import { LegalModal } from "@/components/LegalModal";
import {
  ToastContainer,
  type ToastMessage,
} from "@/components/ToastContainer";

const IS_STATIC_MODE = process.env.NEXT_PUBLIC_STATIC_MODE === "true";

const INITIAL_FILTERS: StockFilters = {
  search: "",
  company: "",
  product: "",
  size: "",
  date: "",
  sort: "default",
};

export function StockOraApp() {
  const [records, setRecords] = useState<StockRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [filters, setFilters] = useState<StockFilters>(INITIAL_FILTERS);

  const [viewRecord, setViewRecord] = useState<StockRecordWithSerial | null>(
    null
  );
  const [editRecord, setEditRecord] = useState<StockRecordWithSerial | null>(
    null
  );
  const [deleteRecord, setDeleteRecord] =
    useState<StockRecordWithSerial | null>(null);
  const [addModalOpen, setAddModalOpen] = useState<boolean>(false);
  const [legalOpen, setLegalOpen] = useState<boolean>(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (type: "success" | "error", title: string, description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, title, description }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      if (IS_STATIC_MODE) {
        const localRecords = await clientListRecords();
        setRecords(localRecords);
      } else {
        const res = await fetch("/api/records", { cache: "no-store" });
        if (!res.ok) {
          throw new Error("Failed to load stock records.");
        }
        const data = (await res.json()) as { records: StockRecord[] };
        setRecords(data.records ?? []);
      }
    } catch (err) {
      pushToast(
        "error",
        "Could not load records",
        err instanceof Error ? err.message : "Database request failed."
      );
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (IS_STATIC_MODE) {
          const localRecords = await clientListRecords();
          if (!cancelled) {
            setRecords(localRecords);
          }
        } else {
          const res = await fetch("/api/records", { cache: "no-store" });
          if (!res.ok) {
            throw new Error("Failed to load stock records.");
          }
          const data = (await res.json()) as { records: StockRecord[] };
          if (!cancelled) {
            setRecords(data.records ?? []);
          }
        }
      } catch (err) {
        if (!cancelled) {
          pushToast(
            "error",
            "Could not load records",
            err instanceof Error ? err.message : "Database request failed."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pushToast]);

  const handleCreateRecord = async (
    input: StockRecordInput
  ): Promise<boolean> => {
    try {
      let created: StockRecord | undefined;
      if (IS_STATIC_MODE) {
        created = await clientCreateRecord(input);
      } else {
        const res = await fetch("/api/records", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        const data = (await res.json()) as {
          record?: StockRecord;
          error?: string;
        };
        if (!res.ok || !data.record) {
          pushToast(
            "error",
            "Failed to add record",
            data.error ?? "Please check your inputs."
          );
          return false;
        }
        created = data.record;
      }

      setRecords((prev) => [...prev, created!]);
      pushToast(
        "success",
        "Stock record added",
        `${created.companyName} — ${created.productName} (${created.sizeName})`
      );
      return true;
    } catch {
      pushToast("error", "Storage error", "Could not save stock record.");
      return false;
    }
  };

  const handleUpdateRecord = async (
    id: string,
    input: StockRecordInput
  ): Promise<boolean> => {
    try {
      let updated: StockRecord | null | undefined;
      if (IS_STATIC_MODE) {
        updated = await clientUpdateRecord(id, input);
        if (!updated) {
          pushToast("error", "Failed to update record", "Record not found.");
          return false;
        }
      } else {
        const res = await fetch(`/api/records/${encodeURIComponent(id)}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        const data = (await res.json()) as {
          record?: StockRecord;
          error?: string;
        };
        if (!res.ok || !data.record) {
          pushToast(
            "error",
            "Failed to update record",
            data.error ?? "Please check your inputs."
          );
          return false;
        }
        updated = data.record;
      }

      setRecords((prev) =>
        prev.map((r) => (r.id === id ? updated! : r))
      );
      pushToast(
        "success",
        "Stock record updated",
        `${updated.companyName} — ${updated.productName} (${updated.sizeName})`
      );
      return true;
    } catch {
      pushToast("error", "Storage error", "Could not update stock record.");
      return false;
    }
  };

  const handleDeleteRecord = async (id: string): Promise<boolean> => {
    try {
      if (IS_STATIC_MODE) {
        const deleted = await clientDeleteRecord(id);
        if (!deleted) {
          pushToast("error", "Failed to delete record", "Record not found.");
          return false;
        }
      } else {
        const res = await fetch(`/api/records/${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        const data = (await res.json()) as { deleted?: boolean; error?: string };
        if (!res.ok || !data.deleted) {
          pushToast(
            "error",
            "Failed to delete record",
            data.error ?? "Record could not be deleted."
          );
          return false;
        }
      }

      setRecords((prev) => prev.filter((r) => r.id !== id));
      pushToast(
        "success",
        "Record deleted",
        "Serial numbers have been recalculated automatically."
      );
      return true;
    } catch {
      pushToast("error", "Storage error", "Could not delete stock record.");
      return false;
    }
  };

  const stats = useMemo(() => computeDashboardStats(records), [records]);

  const companies = useMemo(
    () =>
      Array.from(new Set(records.map((r) => r.companyName))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [records]
  );

  const products = useMemo(
    () =>
      Array.from(
        new Set(records.map((r) => r.productName).filter(Boolean))
      ).sort((a, b) => a.localeCompare(b)),
    [records]
  );

  const sizes = useMemo(
    () =>
      Array.from(
        new Set(records.map((r) => r.sizeName).filter(Boolean))
      ).sort((a, b) => a.localeCompare(b)),
    [records]
  );

  const displayedRecords = useMemo(
    () => filterAndSortRecords(records, filters),
    [records, filters]
  );

  const hasActiveFilters =
    Boolean(filters.search) ||
    Boolean(filters.company) ||
    Boolean(filters.product) ||
    Boolean(filters.size) ||
    Boolean(filters.date) ||
    filters.sort !== "default";

  const pageTitle =
    activeTab === "dashboard" ? "Dashboard Overview" : "Stock Records";

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        totalRecords={records.length}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onOpenLegal={() => setLegalOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                {pageTitle}
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                STOCKORA • Stock Records Management System
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchRecords}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
              title="Refresh records"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Add New Record</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <div className="print-only mb-4 hidden border-b border-slate-300 pb-3">
            <h1 className="text-xl font-bold text-slate-900">
              STOCKORA — Stock Records Report
            </h1>
            <p className="text-xs text-slate-600">
              Generated on {getTodayIsoDate()} • Total Displayed Records:{" "}
              {displayedRecords.length}
            </p>
          </div>

          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <DashboardStatsCards stats={stats} loading={loading} />

              <div className="space-y-4">
                <StockFiltersBar
                  filters={filters}
                  onChange={setFilters}
                  companies={companies}
                  products={products}
                  sizes={sizes}
                  filteredCount={displayedRecords.length}
                  totalCount={records.length}
                  onExportExcel={() => exportToExcel(displayedRecords)}
                  onExportCsv={() => exportToCsv(displayedRecords)}
                  onPrint={() => window.print()}
                />
                <StockTable
                  records={displayedRecords}
                  loading={loading}
                  hasActiveFilters={hasActiveFilters}
                  onView={setViewRecord}
                  onEdit={setEditRecord}
                  onDelete={setDeleteRecord}
                />
              </div>
            </div>
          )}

          {activeTab === "records" && (
            <div className="space-y-4">
              <StockFiltersBar
                filters={filters}
                onChange={setFilters}
                companies={companies}
                products={products}
                sizes={sizes}
                filteredCount={displayedRecords.length}
                totalCount={records.length}
                onExportExcel={() => exportToExcel(displayedRecords)}
                onExportCsv={() => exportToCsv(displayedRecords)}
                onPrint={() => window.print()}
              />
              <StockTable
                records={displayedRecords}
                loading={loading}
                hasActiveFilters={hasActiveFilters}
                onView={setViewRecord}
                onEdit={setEditRecord}
                onDelete={setDeleteRecord}
              />
            </div>
          )}
        </main>
      </div>

      {addModalOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add New Stock Record"
        >
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="absolute right-4 top-4 z-10 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Close add record modal"
            >
              <X className="h-5 w-5" />
            </button>
            <StockRecordForm
              nextSrNo={records.length + 1}
              submitLabel="Save Record"
              onSubmit={async (data) => {
                const ok = await handleCreateRecord(data);
                if (ok) setAddModalOpen(false);
                return ok;
              }}
            />
          </div>
        </div>
      )}
      <ViewRecordModal
        record={viewRecord}
        onClose={() => setViewRecord(null)}
        onEdit={(rec) => setEditRecord(rec)}
      />
      <EditRecordModal
        record={editRecord}
        onClose={() => setEditRecord(null)}
        onSave={handleUpdateRecord}
      />
      <DeleteConfirmModal
        record={deleteRecord}
        onClose={() => setDeleteRecord(null)}
        onConfirm={handleDeleteRecord}
      />
      <LegalModal open={legalOpen} onClose={() => setLegalOpen(false)} />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
