import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { renderTemplate } from "@/lib/placeholders";

export async function GET() {
  const notices = await db.listNotices();
  return NextResponse.json(notices);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { templateId, data } = body as { templateId: string; data: Record<string, string> };
  if (!templateId || !data) {
    return NextResponse.json({ error: "templateId and data are required" }, { status: 400 });
  }
  const template = await db.getTemplate(templateId);
  if (!template) return NextResponse.json({ error: "Template not found" }, { status: 404 });

  const renderedBody = renderTemplate(template.body, data);
  const renderedSubject = template.subject ? renderTemplate(template.subject, data) : undefined;

  const notice = await db.createNotice({
    templateId,
    templateName: template.name,
    data,
    renderedSubject,
    renderedBody,
  });
  return NextResponse.json(notice, { status: 201 });
}
