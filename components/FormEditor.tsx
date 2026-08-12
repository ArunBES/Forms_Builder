"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { FieldType, FormDefinition, FormField } from "@/lib/types";

const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "textarea", label: "Paragraph" },
  { value: "number", label: "Number" },
  { value: "date", label: "Date" },
  { value: "email", label: "Email" },
  { value: "select", label: "Dropdown" },
  { value: "checkbox", label: "Checkbox" },
];

function newField(): FormField {
  return {
    id: crypto.randomUUID(),
    label: "",
    type: "text",
    required: false,
  };
}

export default function FormEditor({ initial }: { initial?: FormDefinition }) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [fields, setFields] = useState<FormField[]>(initial?.fields ?? [newField()]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateField(id: string, patch: Partial<FormField>) {
    setFields((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  }

  function removeField(id: string) {
    setFields((prev) => prev.filter((f) => f.id !== id));
  }

  function moveField(id: string, dir: -1 | 1) {
    setFields((prev) => {
      const idx = prev.findIndex((f) => f.id === id);
      const swapWith = idx + dir;
      if (idx === -1 || swapWith < 0 || swapWith >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[swapWith]] = [copy[swapWith], copy[idx]];
      return copy;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError("Form name is required.");
      return;
    }
    if (fields.some((f) => !f.label.trim())) {
      setError("Every field needs a label.");
      return;
    }
    setSaving(true);
    try {
      const payload = { name, description, fields };
      const res = await fetch(initial ? `/api/forms/${initial.id}` : "/api/forms", {
        method: initial ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to save form");
      router.push("/forms");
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
        <div>
          <label className="block text-sm font-medium text-slate-700">Form name</label>
          <input
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. New Employee Onboarding"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Description (optional)</label>
          <input
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this form for?"
          />
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="font-semibold text-slate-900">Fields</h2>
        {fields.map((field, idx) => (
          <div key={field.id} className="rounded-lg border bg-white p-4">
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex-1 min-w-[160px]">
                <label className="block text-xs font-medium text-slate-500">Label</label>
                <input
                  className="mt-1 w-full rounded-md border px-3 py-1.5 text-sm"
                  value={field.label}
                  onChange={(e) => updateField(field.id, { label: e.target.value })}
                  placeholder="Field label"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500">Type</label>
                <select
                  className="mt-1 rounded-md border px-3 py-1.5 text-sm"
                  value={field.type}
                  onChange={(e) => updateField(field.id, { type: e.target.value as FieldType })}
                >
                  {FIELD_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-1 text-xs font-medium text-slate-500">
                <input
                  type="checkbox"
                  checked={field.required}
                  onChange={(e) => updateField(field.id, { required: e.target.checked })}
                />
                Required
              </label>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => moveField(field.id, -1)}
                  disabled={idx === 0}
                  className="rounded-md border px-2 py-1 text-xs disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => moveField(field.id, 1)}
                  disabled={idx === fields.length - 1}
                  className="rounded-md border px-2 py-1 text-xs disabled:opacity-30"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => removeField(field.id)}
                  className="rounded-md border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            </div>
            {field.type === "select" && (
              <div className="mt-3">
                <label className="block text-xs font-medium text-slate-500">
                  Options (comma-separated)
                </label>
                <input
                  className="mt-1 w-full rounded-md border px-3 py-1.5 text-sm"
                  value={(field.options ?? []).join(", ")}
                  onChange={(e) =>
                    updateField(field.id, {
                      options: e.target.value
                        .split(",")
                        .map((o) => o.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Option 1, Option 2, Option 3"
                />
              </div>
            )}
          </div>
        ))}

        <button
          type="button"
          onClick={() => setFields((prev) => [...prev, newField()])}
          className="rounded-md border border-dashed border-brand-500 px-4 py-2 text-sm font-medium text-brand-600 hover:bg-brand-50"
        >
          + Add field
        </button>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save form"}
        </button>
      </div>
    </form>
  );
}
