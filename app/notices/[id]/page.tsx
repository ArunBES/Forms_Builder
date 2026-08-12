import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import NoticeGenerator from "@/components/NoticeGenerator";

export default async function NoticeFillPage({ params }: { params: { id: string } }) {
  const template = await db.getTemplate(params.id);
  if (!template) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{template.name}</h1>
        <p className="mt-1 text-sm text-slate-500">{template.category}</p>
      </div>
      <NoticeGenerator template={template} />
    </div>
  );
}
