"use client";

import { useState, type FormEvent } from "react";
import { PlusCircle, RotateCcw, Loader2 } from "lucide-react";
import type { StockRecordInput } from "@/types/stock";
import { validateStockInput } from "@/lib/validation";
import { getTodayIsoDate } from "@/lib/stock-utils";

interface StockRecordFormProps {
  nextSrNo: number;
  onSubmit: (data: StockRecordInput) => Promise<boolean>;
  submitLabel?: string;
  compact?: boolean;
}

interface FormFields {
  companyName: string;
  productName: string;
  sizeName: string;
  kilograms: string;
  quantity: string;
  personName: string;
  recordDate: string;
}

function getInitialFields(): FormFields {
  return {
    companyName: "",
    productName: "",
    sizeName: "",
    kilograms: "",
    quantity: "",
    personName: "",
    recordDate: getTodayIsoDate(),
  };
}

export function StockRecordForm({
  nextSrNo,
  onSubmit,
  submitLabel = "Add Record",
  compact = false,
}: StockRecordFormProps) {
  const [fields, setFields] = useState<FormFields>(getInitialFields);
  const [errors, setErrors] = useState<
    Partial<Record<keyof StockRecordInput, string>>
  >({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (key: keyof FormFields, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    if (errors[key as keyof StockRecordInput]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleClear = () => {
    setFields(getInitialFields());
    setErrors({});
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const validation = validateStockInput(fields);
    if (!validation.valid || !validation.data) {
      setErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    try {
      const ok = await onSubmit(validation.data);
      if (ok) {
        setFields(getInitialFields());
        setErrors({});
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Add New Stock Record
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            All fields are required. Serial number is assigned automatically.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
          <span>Auto Sr. No.:</span>
          <span className="rounded bg-white px-2 py-0.5 font-mono text-blue-800 shadow-2xs">
            #{nextSrNo}
          </span>
        </div>
      </div>

      <div
        className={`grid grid-cols-1 gap-4 ${
          compact ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2"
        }`}
      >
        <div>
          <label
            htmlFor="add-companyName"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            Company Name <span className="text-red-500">*</span>
          </label>
          <input
            id="add-companyName"
            type="text"
            value={fields.companyName}
            onChange={(e) => handleChange("companyName", e.target.value)}
            placeholder="e.g. ABC Industries"
            className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              errors.companyName
                ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                : "border-slate-300 focus:border-blue-500 focus:ring-blue-100"
            }`}
          />
          {errors.companyName && (
            <p className="mt-1 text-xs text-red-600">{errors.companyName}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="add-productName"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            Product Name <span className="text-red-500">*</span>
          </label>
          <input
            id="add-productName"
            type="text"
            value={fields.productName}
            onChange={(e) => handleChange("productName", e.target.value)}
            placeholder="e.g. Steel Rod, Cotton Yarn"
            className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              errors.productName
                ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                : "border-slate-300 focus:border-blue-500 focus:ring-blue-100"
            }`}
          />
          {errors.productName && (
            <p className="mt-1 text-xs text-red-600">{errors.productName}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="add-sizeName"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            Size No. / Size Name <span className="text-red-500">*</span>
          </label>
          <input
            id="add-sizeName"
            type="text"
            value={fields.sizeName}
            onChange={(e) => handleChange("sizeName", e.target.value)}
            placeholder="e.g. 10, 12, 15, Small, Medium, Large"
            className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              errors.sizeName
                ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                : "border-slate-300 focus:border-blue-500 focus:ring-blue-100"
            }`}
          />
          {errors.sizeName && (
            <p className="mt-1 text-xs text-red-600">{errors.sizeName}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="add-kilograms"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            Kilograms (kg) <span className="text-red-500">*</span>
          </label>
          <input
            id="add-kilograms"
            type="number"
            step="any"
            min="0.001"
            value={fields.kilograms}
            onChange={(e) => handleChange("kilograms", e.target.value)}
            placeholder="e.g. 125.5"
            className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              errors.kilograms
                ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                : "border-slate-300 focus:border-blue-500 focus:ring-blue-100"
            }`}
          />
          {errors.kilograms && (
            <p className="mt-1 text-xs text-red-600">{errors.kilograms}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="add-quantity"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            Quantity (Units) <span className="text-red-500">*</span>
          </label>
          <input
            id="add-quantity"
            type="number"
            step="1"
            min="1"
            value={fields.quantity}
            onChange={(e) => handleChange("quantity", e.target.value)}
            placeholder="e.g. 50"
            className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              errors.quantity
                ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                : "border-slate-300 focus:border-blue-500 focus:ring-blue-100"
            }`}
          />
          {errors.quantity && (
            <p className="mt-1 text-xs text-red-600">{errors.quantity}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="add-personName"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            Person Name <span className="text-red-500">*</span>
          </label>
          <input
            id="add-personName"
            type="text"
            value={fields.personName}
            onChange={(e) => handleChange("personName", e.target.value)}
            placeholder="e.g. Rahul Sharma"
            className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              errors.personName
                ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                : "border-slate-300 focus:border-blue-500 focus:ring-blue-100"
            }`}
          />
          {errors.personName && (
            <p className="mt-1 text-xs text-red-600">{errors.personName}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="add-recordDate"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            Date <span className="text-red-500">*</span>
          </label>
          <input
            id="add-recordDate"
            type="date"
            value={fields.recordDate}
            onChange={(e) => handleChange("recordDate", e.target.value)}
            className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
              errors.recordDate
                ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                : "border-slate-300 focus:border-blue-500 focus:ring-blue-100"
            }`}
          />
          {errors.recordDate && (
            <p className="mt-1 text-xs text-red-600">{errors.recordDate}</p>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={handleClear}
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
        >
          <RotateCcw className="h-4 w-4" />
          Clear Form
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <PlusCircle className="h-4 w-4" />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
