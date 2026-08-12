import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import TemplateEditor from "@/components/TemplateEditor";

export default async function EditTemplatePage({ params }: { params: { id: string } }) {
  const template = await db.getTemplate(params.id);
  if (!template) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Edit template</h1>
      <TemplateEditor initial={template} />
    </div>
  );
}
