const PLACEHOLDER_RE = /{{\s*([a-zA-Z0-9_]+)\s*}}/g;

export function extractPlaceholders(text: string): string[] {
  const found = new Set<string>();
  let match: RegExpExecArray | null;
  const re = new RegExp(PLACEHOLDER_RE);
  while ((match = re.exec(text)) !== null) {
    found.add(match[1]);
  }
  return Array.from(found);
}

export function renderTemplate(text: string, data: Record<string, string>): string {
  return text.replace(PLACEHOLDER_RE, (_, key: string) => data[key] ?? `{{${key}}}`);
}

export function labelFromKey(key: string): string {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
