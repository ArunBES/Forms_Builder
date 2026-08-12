import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const forms = await db.listForms();
  return NextResponse.json(forms);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.name || !Array.isArray(body.fields)) {
    return NextResponse.json({ error: "name and fields are required" }, { status: 400 });
  }
  const form = await db.saveForm({
    name: body.name,
    description: body.description,
    fields: body.fields,
  });
  return NextResponse.json(form, { status: 201 });
}
