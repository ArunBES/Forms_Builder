import Link from "next/link";
import { db } from "@/lib/db";

export default async function NoticesListPage() {
  const [templates, notices] = await Promise.all([db.listTemplates(), db.listNotices()]);

  const byCategory = templates.reduce<Record<string, typeof templates>>((acc, t) => {
    (acc[t.category] ??= []).push(t);
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notices &amp; Letters</h1>
          <p className="mt-1 text-slate-600">
            Pick a template — like Welcome Letter or Panchnama — fill in the details, and generate the document.
          </p>
        </div>
        <Link
          href="/notices/templates/new"
          className="rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
        >
          + New template
        </Link>
      </div>

      {Object.entries(byCategory).map(([category, list]) => (
        <section key={category}>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            {category}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {list.map((t) => (
              <div key={t.id} className="rounded-lg border bg-white p-5">
                <h3 className="font-semibold text-slate-900">{t.name}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-slate-500 whitespace-pre-line">
                  {t.body}
                </p>
                <div className="mt-4 flex gap-3">
                  <Link
                    href={`/notices/${t.id}`}
                    className="rounded-md bg-brand-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-600"
                  >
                    Fill &amp; generate
                  </Link>
                  <Link
                    href={`/notices/templates/${t.id}`}
                    className="rounded-md border px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Edit template
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      {notices.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Recently generated
          </h2>
          <ul className="divide-y rounded-lg border bg-white">
            {notices.slice(0, 10).map((n) => (
              <li key={n.id} className="p-4">
                <div className="font-medium text-slate-900">
                  {n.renderedSubject || n.templateName}
                </div>
                <div className="text-xs text-slate-500">
                  {n.templateName} · {new Date(n.createdAt).toLocaleString()}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
