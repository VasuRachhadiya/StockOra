import { Suspense } from "react";
import { StockOraApp } from "@/components/StockOraApp";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
          Loading STOCKORA...
        </div>
      }
    >
      <StockOraApp />
    </Suspense>
  );
}
