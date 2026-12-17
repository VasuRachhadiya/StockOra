import { NextResponse } from "next/server";
import { createStockRecord, listStockRecords } from "@/lib/db";
import { validateStockInput } from "@/lib/validation";

export async function GET() {
  try {
    const records = await listStockRecords();
    return NextResponse.json({ records }, { status: 200 });
  } catch (error) {
    console.error("GET /api/records failed:", error);
    return NextResponse.json(
      { error: "Failed to load stock records." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const validation = validateStockInput(body);

    if (!validation.valid || !validation.data) {
      return NextResponse.json(
        {
          error: "Validation failed. Please check your input fields.",
          errors: validation.errors,
        },
        { status: 400 }
      );
    }

    const record = await createStockRecord(validation.data);
    return NextResponse.json({ record }, { status: 201 });
  } catch (error) {
    console.error("POST /api/records failed:", error);
    return NextResponse.json(
      { error: "Failed to create stock record." },
      { status: 500 }
    );
  }
}
