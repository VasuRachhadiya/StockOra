import { NextResponse } from "next/server";
import {
  deleteStockRecord,
  getStockRecordById,
  updateStockRecord,
} from "@/lib/db";
import { validateStockInput } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const record = await getStockRecordById(id);

    if (!record) {
      return NextResponse.json(
        { error: "Stock record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ record }, { status: 200 });
  } catch (error) {
    console.error("GET /api/records/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch stock record." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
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

    const updated = await updateStockRecord(id, validation.data);
    if (!updated) {
      return NextResponse.json(
        { error: "Stock record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ record: updated }, { status: 200 });
  } catch (error) {
    console.error("PUT /api/records/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to update stock record." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const deleted = await deleteStockRecord(id);

    if (!deleted) {
      return NextResponse.json(
        { error: "Stock record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deleted: true, id }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/records/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to delete stock record." },
      { status: 500 }
    );
  }
}
