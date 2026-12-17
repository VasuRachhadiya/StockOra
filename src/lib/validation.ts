import type { StockRecordInput } from "@/types/stock";

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof StockRecordInput, string>>;
  data?: StockRecordInput;
}

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(value: string): boolean {
  if (!DATE_REGEX.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function validateStockInput(raw: unknown): ValidationResult {
  const errors: Partial<Record<keyof StockRecordInput, string>> = {};

  if (!raw || typeof raw !== "object") {
    return {
      valid: false,
      errors: { companyName: "Invalid request payload." },
    };
  }

  const body = raw as Record<string, unknown>;

  const companyName =
    typeof body.companyName === "string" ? body.companyName.trim() : "";
  const productName =
    typeof body.productName === "string" ? body.productName.trim() : "";
  const sizeName =
    typeof body.sizeName === "string" ? body.sizeName.trim() : "";
  const personName =
    typeof body.personName === "string" ? body.personName.trim() : "";
  const recordDate =
    typeof body.recordDate === "string" ? body.recordDate.trim() : "";

  const kilogramsNum =
    typeof body.kilograms === "number"
      ? body.kilograms
      : Number(String(body.kilograms ?? "").trim());

  const quantityNum =
    typeof body.quantity === "number"
      ? body.quantity
      : Number(String(body.quantity ?? "").trim());

  if (!companyName) {
    errors.companyName = "Company Name is required.";
  } else if (companyName.length > 120) {
    errors.companyName = "Company Name must be 120 characters or fewer.";
  }

  if (!productName) {
    errors.productName = "Product Name is required.";
  } else if (productName.length > 120) {
    errors.productName = "Product Name must be 120 characters or fewer.";
  }

  if (!sizeName) {
    errors.sizeName = "Size No. / Size Name is required.";
  } else if (sizeName.length > 60) {
    errors.sizeName = "Size No. / Size Name must be 60 characters or fewer.";
  }

  if (!Number.isFinite(kilogramsNum) || kilogramsNum <= 0) {
    errors.kilograms = "Kilograms must be a positive number.";
  }

  if (
    !Number.isFinite(quantityNum) ||
    quantityNum <= 0 ||
    !Number.isInteger(quantityNum)
  ) {
    errors.quantity = "Quantity must be a positive whole number.";
  }

  if (!personName) {
    errors.personName = "Person Name is required.";
  } else if (personName.length > 120) {
    errors.personName = "Person Name must be 120 characters or fewer.";
  }

  if (!recordDate) {
    errors.recordDate = "Date is required.";
  } else if (!isValidIsoDate(recordDate)) {
    errors.recordDate = "Date must be a valid YYYY-MM-DD date.";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    data: {
      companyName,
      productName,
      sizeName,
      kilograms: Math.round(kilogramsNum * 1000) / 1000,
      quantity: quantityNum,
      personName,
      recordDate,
    },
  };
}
