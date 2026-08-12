"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { NoticeTemplate } from "@/lib/types";
import { extractPlaceholders } from "@/lib/placeholders";

export default function TemplateEditor({ initial }: { initial?: NoticeTemplate }) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState(initial?.category ?? "General");
  const [subject, setSubject] = useState(initial?.subject ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const placeholders = extractPlaceholders(`${subject}\n${body}`);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !body.trim()) {
      setError("Name and body are required.");
      return;
    }
    setSaving(true);
    try {
      const payload = { name, category, subject, body };
      const res = await fetch(initial ? `/api/templates/${initial.id}` : "/api/templates", {
        method: initial ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to save template");
      router.push("/notices");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-lg border bg-white p-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Template name</label>
            <input
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Welcome Letter"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Category</label>
            <input
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. HR, Legal, General"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Subject line (optional)</label>
          <input
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Welcome to {{company_name}}, {{employee_name}}!"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">
            Body — use <code className="rounded bg-slate-100 px-1">{"{{placeholder}}"}</code> for
            fill-in fields
          </label>
          <textarea
            className="mt-1 h-64 w-full rounded-md border px-3 py-2 font-mono text-sm"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={"Dear {{employee_name}},\n\nWelcome to {{company_name}}..."}
          />
        </div>
        {placeholders.length > 0 && (
          <div className="text-sm text-slate-600">
            <span className="font-medium">Detected placeholders: </span>
            {placeholders.map((p) => (
              <code key={p} className="mr-1 rounded bg-slate-100 px-1.5 py-0.5">
                {p}
              </code>
            ))}
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save template"}
      </button>
    </form>
  );
}
