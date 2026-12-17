"use client";

import { useState, type FormEvent } from "react";
import { X, Pencil, AlertTriangle, Loader2, Save } from "lucide-react";
import type { StockRecordInput, StockRecordWithSerial } from "@/types/stock";
import { validateStockInput } from "@/lib/validation";
import {
  formatDateDisplay,
  formatKilograms,
  formatQuantity,
} from "@/lib/stock-utils";

interface ViewRecordModalProps {
  record: StockRecordWithSerial | null;
  onClose: () => void;
  onEdit: (record: StockRecordWithSerial) => void;
}

export function ViewRecordModal({
  record,
  onClose,
  onEdit,
}: ViewRecordModalProps) {
  if (!record) return null;

  const details = [
    { label: "Sr. No. (Auto)", value: `#${record.srNo}` },
    { label: "Company Name", value: record.companyName },
    { label: "Product Name", value: record.productName },
    { label: "Size No. / Size Name", value: record.sizeName },
    { label: "Kilograms", value: `${formatKilograms(record.kilograms)} kg` },
    { label: "Quantity", value: `${formatQuantity(record.quantity)} units` },
    { label: "Person Name", value: record.personName },
    { label: "Record Date", value: formatDateDisplay(record.recordDate) },
  ];

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="view-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h3
              id="view-modal-title"
              className="text-base font-semibold text-slate-900"
            >
              Stock Record Details
            </h3>
            <p className="text-xs text-slate-500">
              Record ID: <span className="font-mono">{record.id}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2">
          {details.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-slate-100 bg-slate-50/70 p-3"
            >
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                {item.label}
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-100 px-5 py-2.5 text-[11px] text-slate-500">
          Created: {new Date(record.createdAt).toLocaleString()} • Updated:{" "}
          {new Date(record.updatedAt).toLocaleString()}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(record);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Record
          </button>
        </div>
      </div>
    </div>
  );
}

interface EditRecordModalProps {
  record: StockRecordWithSerial | null;
  onClose: () => void;
  onSave: (id: string, input: StockRecordInput) => Promise<boolean>;
}

export function EditRecordModal({
  record,
  onClose,
  onSave,
}: EditRecordModalProps) {
  if (!record) return null;
  return (
    <EditRecordModalInner
      key={record.id}
      record={record}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

function EditRecordModalInner({
  record,
  onClose,
  onSave,
}: {
  record: StockRecordWithSerial;
  onClose: () => void;
  onSave: (id: string, input: StockRecordInput) => Promise<boolean>;
}) {
  const [companyName, setCompanyName] = useState(record.companyName);
  const [productName, setProductName] = useState(record.productName);
  const [sizeName, setSizeName] = useState(record.sizeName);
  const [kilograms, setKilograms] = useState(String(record.kilograms));
  const [quantity, setQuantity] = useState(String(record.quantity));
  const [personName, setPersonName] = useState(record.personName);
  const [recordDate, setRecordDate] = useState(record.recordDate);
  const [errors, setErrors] = useState<
    Partial<Record<keyof StockRecordInput, string>>
  >({});
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const validation = validateStockInput({
      companyName,
      productName,
      sizeName,
      kilograms,
      quantity,
      personName,
      recordDate,
    });

    if (!validation.valid || !validation.data) {
      setErrors(validation.errors);
      return;
    }

    setSaving(true);
    try {
      const ok = await onSave(record.id, validation.data);
      if (ok) {
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-modal-title"
    >
      <div className="w-full max-w-xl rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <h3
              id="edit-modal-title"
              className="text-base font-semibold text-slate-900"
            >
              Edit Stock Record
            </h3>
            <span className="rounded-md bg-blue-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-blue-700">
              Sr. No. #{record.srNo} (Read-only)
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Company Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => {
                  setCompanyName(e.target.value);
                  setErrors((p) => ({ ...p, companyName: undefined }));
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              {errors.companyName && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.companyName}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={productName}
                onChange={(e) => {
                  setProductName(e.target.value);
                  setErrors((p) => ({ ...p, productName: undefined }));
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              {errors.productName && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.productName}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Size No. / Size Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={sizeName}
                onChange={(e) => {
                  setSizeName(e.target.value);
                  setErrors((p) => ({ ...p, sizeName: undefined }));
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              {errors.sizeName && (
                <p className="mt-1 text-xs text-red-600">{errors.sizeName}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Kilograms (kg) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="any"
                min="0.001"
                value={kilograms}
                onChange={(e) => {
                  setKilograms(e.target.value);
                  setErrors((p) => ({ ...p, kilograms: undefined }));
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              {errors.kilograms && (
                <p className="mt-1 text-xs text-red-600">{errors.kilograms}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Quantity (Units) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="1"
                min="1"
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  setErrors((p) => ({ ...p, quantity: undefined }));
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              {errors.quantity && (
                <p className="mt-1 text-xs text-red-600">{errors.quantity}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Person Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={personName}
                onChange={(e) => {
                  setPersonName(e.target.value);
                  setErrors((p) => ({ ...p, personName: undefined }));
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              {errors.personName && (
                <p className="mt-1 text-xs text-red-600">{errors.personName}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={recordDate}
                onChange={(e) => {
                  setRecordDate(e.target.value);
                  setErrors((p) => ({ ...p, recordDate: undefined }));
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              {errors.recordDate && (
                <p className="mt-1 text-xs text-red-600">{errors.recordDate}</p>
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface DeleteConfirmModalProps {
  record: StockRecordWithSerial | null;
  onClose: () => void;
  onConfirm: (id: string) => Promise<boolean>;
}

export function DeleteConfirmModal({
  record,
  onClose,
  onConfirm,
}: DeleteConfirmModalProps) {
  const [deleting, setDeleting] = useState(false);

  if (!record) return null;

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      const ok = await onConfirm(record.id);
      if (ok) onClose();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3
              id="delete-modal-title"
              className="text-base font-semibold text-slate-900"
            >
              Delete Stock Record #{record.srNo}?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              You are about to permanently delete{" "}
              <strong className="text-slate-900">{record.companyName}</strong> —{" "}
              {record.productName} ({record.sizeName}). Remaining serial numbers
              will automatically recalculate.
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {deleting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete Record"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
