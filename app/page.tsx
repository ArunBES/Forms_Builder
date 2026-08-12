import Link from "next/link";
import { db } from "@/lib/db";

export default async function DashboardPage() {
  const [forms, templates, notices] = await Promise.all([
    db.listForms(),
    db.listTemplates(),
    db.listNotices(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Forms Builder</h1>
        <p className="mt-1 text-slate-600">
          Build custom forms and generate notices &amp; letters — like a Welcome Letter or a
          Panchnama — from reusable templates.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Forms" value={forms.length} href="/forms" />
        <StatCard label="Notice templates" value={templates.length} href="/notices" />
        <StatCard label="Generated notices" value={notices.length} href="/notices" />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <section className="rounded-lg border bg-white p-5">
          <h2 className="font-semibold text-slate-900">Form Builder</h2>
          <p className="mt-1 text-sm text-slate-600">
            Create custom forms with text, date, select and other fields.
          </p>
          <Link
            href="/forms/new"
            className="mt-4 inline-block rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
          >
            + New form
          </Link>
        </section>

        <section className="rounded-lg border bg-white p-5">
          <h2 className="font-semibold text-slate-900">Notices &amp; Letters</h2>
          <p className="mt-1 text-sm text-slate-600">
            Fill in a template like Welcome Letter or Panchnama and generate a document.
          </p>
          <Link
            href="/notices"
            className="mt-4 inline-block rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
          >
            View notice templates
          </Link>
        </section>
      </div>
    </div>
  );
}

function StatCard({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link href={href} className="rounded-lg border bg-white p-5 hover:border-brand-500">
      <div className="text-3xl font-bold text-brand-700">{value}</div>
      <div className="text-sm text-slate-600">{label}</div>
    </Link>
  );
}
