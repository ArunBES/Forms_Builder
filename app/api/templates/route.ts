import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const templates = await db.listTemplates();
  return NextResponse.json(templates);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.name || !body.body) {
    return NextResponse.json({ error: "name and body are required" }, { status: 400 });
  }
  const template = await db.saveTemplate({
    name: body.name,
    category: body.category || "General",
    subject: body.subject,
    body: body.body,
  });
  return NextResponse.json(template, { status: 201 });
}
