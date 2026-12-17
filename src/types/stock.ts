export interface StockRecord {
  id: string;
  companyName: string;
  productName: string;
  sizeName: string;
  kilograms: number;
  quantity: number;
  personName: string;
  recordDate: string; // YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
}

export interface StockRecordWithSerial extends StockRecord {
  srNo: number;
}

export interface StockRecordInput {
  companyName: string;
  productName: string;
  sizeName: string;
  kilograms: number;
  quantity: number;
  personName: string;
  recordDate: string;
}

export type SortOption =
  | "default"
  | "date-desc"
  | "date-asc"
  | "company-asc"
  | "company-desc";

export interface StockFilters {
  search: string;
  company: string;
  product: string;
  size: string;
  date: string;
  sort: SortOption;
}
