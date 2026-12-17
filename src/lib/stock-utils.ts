import type {
  StockFilters,
  StockRecord,
  StockRecordWithSerial,
} from "@/types/stock";

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatKilograms(value: number): string {
  return Number(value).toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  });
}

export function formatQuantity(value: number): string {
  return Number(value).toLocaleString();
}

export function formatDateDisplay(isoDate: string): string {
  if (!isoDate) return "";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  return `${d}/${m}/${y}`;
}

export function filterAndSortRecords(
  records: StockRecord[],
  filters: StockFilters
): StockRecordWithSerial[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = records.filter((rec) => {
    if (query) {
      const matchesSearch =
        rec.companyName.toLowerCase().includes(query) ||
        rec.personName.toLowerCase().includes(query) ||
        rec.productName.toLowerCase().includes(query) ||
        rec.sizeName.toLowerCase().includes(query);
      if (!matchesSearch) return false;
    }

    if (filters.company && rec.companyName !== filters.company) {
      return false;
    }

    if (filters.product && rec.productName !== filters.product) {
      return false;
    }

    if (filters.size && rec.sizeName !== filters.size) {
      return false;
    }

    if (filters.date && rec.recordDate !== filters.date) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sort) {
    case "date-desc":
      sorted.sort((a, b) => b.recordDate.localeCompare(a.recordDate));
      break;
    case "date-asc":
      sorted.sort((a, b) => a.recordDate.localeCompare(b.recordDate));
      break;
    case "company-asc":
      sorted.sort((a, b) => a.companyName.localeCompare(b.companyName));
      break;
    case "company-desc":
      sorted.sort((a, b) => b.companyName.localeCompare(a.companyName));
      break;
    case "default":
    default:
      // Preserve database insertion order (createdAt ASC, id ASC)
      break;
  }

  return sorted.map((record, index) => ({
    ...record,
    srNo: index + 1,
  }));
}

export interface DashboardStats {
  totalRecords: number;
  totalKilograms: number;
  totalQuantity: number;
  totalCompanies: number;
}

export function computeDashboardStats(records: StockRecord[]): DashboardStats {
  const companies = new Set<string>();
  let totalKilograms = 0;
  let totalQuantity = 0;

  for (const r of records) {
    companies.add(r.companyName.trim().toLowerCase());
    totalKilograms += Number(r.kilograms) || 0;
    totalQuantity += Number(r.quantity) || 0;
  }

  return {
    totalRecords: records.length,
    totalKilograms: Math.round(totalKilograms * 1000) / 1000,
    totalQuantity,
    totalCompanies: companies.size,
  };
}
