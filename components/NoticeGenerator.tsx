"use client";

import { useMemo, useState } from "react";
import type { NoticeTemplate } from "@/lib/types";
import { extractPlaceholders, labelFromKey, renderTemplate } from "@/lib/placeholders";

export default function NoticeGenerator({ template }: { template: NoticeTemplate }) {
  const placeholders = useMemo(
    () => extractPlaceholders(`${template.subject ?? ""}\n${template.body}`),
    [template]
  );
  const [data, setData] = useState<Record<string, string>>(
    Object.fromEntries(placeholders.map((p) => [p, ""]))
  );
  const [generated, setGenerated] = useState<{ subject?: string; body: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const livePreviewBody = renderTemplate(template.body, data);
  const livePreviewSubject = template.subject ? renderTemplate(template.subject, data) : undefined;

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: template.id, data }),
      });
      if (!res.ok) throw new Error("Failed to generate notice");
      const notice = await res.json();
      setGenerated({ subject: notice.renderedSubject, body: notice.renderedBody });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  if (generated) {
    return (
      <div className="space-y-4">
        <div className="no-print flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Generated notice</h2>
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
            >
              Print / Save as PDF
            </button>
            <button
              onClick={() => setGenerated(null)}
              className="rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
            >
              Edit details
            </button>
          </div>
        </div>
        <div className="rounded-lg border bg-white p-8">
          {generated.subject && (
            <div className="mb-4 border-b pb-3 text-lg font-semibold text-slate-900">
              {generated.subject}
            </div>
          )}
          <pre className="whitespace-pre-wrap font-sans text-slate-800">{generated.body}</pre>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={handleGenerate} className="space-y-4">
        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <div className="rounded-lg border bg-white p-5 space-y-4">
          {placeholders.length === 0 && (
            <p className="text-sm text-slate-500">
              This template has no fill-in fields. Generate it as-is.
            </p>
          )}
          {placeholders.map((key) => (
            <div key={key}>
              <label className="block text-sm font-medium text-slate-700">
                {labelFromKey(key)}
              </label>
              <input
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                value={data[key] ?? ""}
                onChange={(e) => setData((prev) => ({ ...prev, [key]: e.target.value }))}
              />
            </div>
          ))}
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
        >
          {saving ? "Generating..." : "Generate notice"}
        </button>
      </form>

      <div>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Live preview
        </h2>
        <div className="rounded-lg border bg-white p-6">
          {livePreviewSubject && (
            <div className="mb-3 border-b pb-2 font-semibold text-slate-900">
              {livePreviewSubject}
            </div>
          )}
          <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700">
            {livePreviewBody}
          </pre>
        </div>
      </div>
    </div>
  );
}
