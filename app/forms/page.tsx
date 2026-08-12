import Link from "next/link";
import { db } from "@/lib/db";

export default async function FormsListPage() {
  const forms = await db.listForms();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Forms</h1>
        <Link
          href="/forms/new"
          className="rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
        >
          + New form
        </Link>
      </div>

      {forms.length === 0 ? (
        <p className="rounded-lg border bg-white p-6 text-center text-slate-500">
          No forms yet. Create your first form to get started.
        </p>
      ) : (
        <ul className="divide-y rounded-lg border bg-white">
          {forms.map((form) => (
            <li key={form.id} className="flex items-center justify-between p-4">
              <div>
                <Link href={`/forms/${form.id}`} className="font-medium text-brand-700 hover:underline">
                  {form.name}
                </Link>
                <p className="text-sm text-slate-500">
                  {form.fields.length} field{form.fields.length === 1 ? "" : "s"}
                  {form.description ? ` · ${form.description}` : ""}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
