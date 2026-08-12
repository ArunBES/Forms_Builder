import TemplateEditor from "@/components/TemplateEditor";

export default function NewTemplatePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">New notice template</h1>
      <TemplateEditor />
    </div>
  );
}
