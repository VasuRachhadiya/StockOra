import * as XLSX from "xlsx";
import type { StockRecordWithSerial } from "@/types/stock";
import { getTodayIsoDate } from "@/lib/stock-utils";

function toExportRows(records: StockRecordWithSerial[]) {
  return records.map((r) => ({
    "Sr. No.": r.srNo,
    "Company Name": r.companyName,
    "Product Name": r.productName,
    "Size No. / Size Name": r.sizeName,
    Kilograms: r.kilograms,
    Quantity: r.quantity,
    "Person Name": r.personName,
    Date: r.recordDate,
  }));
}

function escapeCsvCell(value: string | number): string {
  let str = String(value ?? "");
  // Prevent OWASP CSV/Formula Injection when opened in Excel or Google Sheets
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportToCsv(records: StockRecordWithSerial[]) {
  const rows = toExportRows(records);
  const headers = [
    "Sr. No.",
    "Company Name",
    "Product Name",
    "Size No. / Size Name",
    "Kilograms",
    "Quantity",
    "Person Name",
    "Date",
  ] as const;

  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) =>
      headers.map((header) => escapeCsvCell(row[header])).join(",")
    ),
  ];

  const csvContent = "\uFEFF" + lines.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `stockora-records-${getTodayIsoDate()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportToExcel(records: StockRecordWithSerial[]) {
  const rows = toExportRows(records);
  const worksheet = XLSX.utils.json_to_sheet(rows);

  worksheet["!cols"] = [
    { wch: 8 },
    { wch: 24 },
    { wch: 24 },
    { wch: 20 },
    { wch: 14 },
    { wch: 12 },
    { wch: 22 },
    { wch: 14 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Stock Records");
  XLSX.writeFile(workbook, `stockora-records-${getTodayIsoDate()}.xlsx`);
}
