export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "date"
  | "email"
  | "select"
  | "checkbox";

export interface FormField {
  id: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  required: boolean;
  options?: string[];
}

export interface FormDefinition {
  id: string;
  name: string;
  description?: string;
  fields: FormField[];
  createdAt: string;
  updatedAt: string;
}

export interface NoticeTemplate {
  id: string;
  name: string;
  category: string;
  subject?: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface GeneratedNotice {
  id: string;
  templateId: string;
  templateName: string;
  data: Record<string, string>;
  renderedSubject?: string;
  renderedBody: string;
  createdAt: string;
}

export interface Database {
  forms: FormDefinition[];
  templates: NoticeTemplate[];
  notices: GeneratedNotice[];
}
