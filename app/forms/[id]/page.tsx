import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import FormEditor from "@/components/FormEditor";

export default async function EditFormPage({ params }: { params: { id: string } }) {
  const form = await db.getForm(params.id);
  if (!form) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Edit form</h1>
      <FormEditor initial={form} />
    </div>
  );
}
