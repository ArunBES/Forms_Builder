import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import type { Database, FormDefinition, NoticeTemplate, GeneratedNotice } from "./types";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

function seedTemplates(): NoticeTemplate[] {
  const now = new Date().toISOString();
  return [
    {
      id: randomUUID(),
      name: "Welcome Letter",
      category: "HR",
      subject: "Welcome to {{company_name}}, {{employee_name}}!",
      body:
        "Dear {{employee_name}},\n\n" +
        "Welcome to {{company_name}}! We are delighted to have you join us as {{designation}} in the {{department}} department, effective {{joining_date}}.\n\n" +
        "Over the coming days, {{reporting_manager}} will help you get settled in. Please report to {{reporting_location}} at {{reporting_time}} on your first day.\n\n" +
        "We are confident you will make a great addition to our team and look forward to working with you.\n\n" +
        "Warm regards,\n{{sender_name}}\n{{sender_designation}}",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: randomUUID(),
      name: "Panchnama",
      category: "Legal",
      subject: "Panchnama - {{subject_matter}}",
      body:
        "PANCHNAMA\n\n" +
        "Place: {{place}}\nDate: {{date}}\nTime: {{time}}\n\n" +
        "This panchnama is drawn up in the presence of the undersigned panch witnesses at {{place}} on {{date}} regarding {{subject_matter}}.\n\n" +
        "Description of proceedings:\n{{description}}\n\n" +
        "Items / property involved:\n{{items_involved}}\n\n" +
        "Prepared by: {{prepared_by}} ({{designation}})\n\n" +
        "Witnesses:\n1. {{witness_1}}\n2. {{witness_2}}",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: randomUUID(),
      name: "Notice of Meeting",
      category: "General",
      subject: "Notice of Meeting - {{meeting_topic}}",
      body:
        "NOTICE\n\n" +
        "This is to inform all concerned that a meeting on {{meeting_topic}} will be held on {{meeting_date}} at {{meeting_time}} in {{meeting_location}}.\n\n" +
        "All members are requested to attend without fail.\n\n" +
        "By order,\n{{sender_name}}\n{{sender_designation}}",
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function emptyDb(): Database {
  return { forms: [], templates: seedTemplates(), notices: [] };
}

async function ensureDb(): Promise<Database> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(raw) as Database;
  } catch (err: any) {
    if (err.code === "ENOENT") {
      const fresh = emptyDb();
      await writeDb(fresh);
      return fresh;
    }
    throw err;
  }
}

async function writeDb(db: Database): Promise<void> {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

let writeQueue: Promise<unknown> = Promise.resolve();
function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(fn, fn);
  writeQueue = result.catch(() => undefined);
  return result;
}

export const db = {
  async getAll(): Promise<Database> {
    return withLock(() => ensureDb());
  },

  async listForms(): Promise<FormDefinition[]> {
    const data = await ensureDb();
    return data.forms;
  },
  async getForm(id: string): Promise<FormDefinition | undefined> {
    const data = await ensureDb();
    return data.forms.find((f) => f.id === id);
  },
  async saveForm(form: Omit<FormDefinition, "id" | "createdAt" | "updatedAt"> & { id?: string }): Promise<FormDefinition> {
    return withLock(async () => {
      const data = await ensureDb();
      const now = new Date().toISOString();
      if (form.id) {
        const idx = data.forms.findIndex((f) => f.id === form.id);
        if (idx === -1) throw new Error("Form not found");
        const updated: FormDefinition = { ...data.forms[idx], ...form, id: form.id, updatedAt: now };
        data.forms[idx] = updated;
        await writeDb(data);
        return updated;
      }
      const created: FormDefinition = {
        id: randomUUID(),
        name: form.name,
        description: form.description,
        fields: form.fields,
        createdAt: now,
        updatedAt: now,
      };
      data.forms.push(created);
      await writeDb(data);
      return created;
    });
  },
  async deleteForm(id: string): Promise<void> {
    return withLock(async () => {
      const data = await ensureDb();
      data.forms = data.forms.filter((f) => f.id !== id);
      await writeDb(data);
    });
  },

  async listTemplates(): Promise<NoticeTemplate[]> {
    const data = await ensureDb();
    return data.templates;
  },
  async getTemplate(id: string): Promise<NoticeTemplate | undefined> {
    const data = await ensureDb();
    return data.templates.find((t) => t.id === id);
  },
  async saveTemplate(
    template: Omit<NoticeTemplate, "id" | "createdAt" | "updatedAt"> & { id?: string }
  ): Promise<NoticeTemplate> {
    return withLock(async () => {
      const data = await ensureDb();
      const now = new Date().toISOString();
      if (template.id) {
        const idx = data.templates.findIndex((t) => t.id === template.id);
        if (idx === -1) throw new Error("Template not found");
        const updated: NoticeTemplate = { ...data.templates[idx], ...template, id: template.id, updatedAt: now };
        data.templates[idx] = updated;
        await writeDb(data);
        return updated;
      }
      const created: NoticeTemplate = {
        id: randomUUID(),
        name: template.name,
        category: template.category,
        subject: template.subject,
        body: template.body,
        createdAt: now,
        updatedAt: now,
      };
      data.templates.push(created);
      await writeDb(data);
      return created;
    });
  },
  async deleteTemplate(id: string): Promise<void> {
    return withLock(async () => {
      const data = await ensureDb();
      data.templates = data.templates.filter((t) => t.id !== id);
      await writeDb(data);
    });
  },

  async listNotices(): Promise<GeneratedNotice[]> {
    const data = await ensureDb();
    return data.notices;
  },
  async createNotice(notice: Omit<GeneratedNotice, "id" | "createdAt">): Promise<GeneratedNotice> {
    return withLock(async () => {
      const data = await ensureDb();
      const created: GeneratedNotice = {
        ...notice,
        id: randomUUID(),
        createdAt: new Date().toISOString(),
      };
      data.notices.unshift(created);
      await writeDb(data);
      return created;
    });
  },
  async deleteNotice(id: string): Promise<void> {
    return withLock(async () => {
      const data = await ensureDb();
      data.notices = data.notices.filter((n) => n.id !== id);
      await writeDb(data);
    });
  },
};
