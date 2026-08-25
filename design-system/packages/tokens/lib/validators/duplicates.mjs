/**
 * Two primitives in the same family holding the same value means two names for
 * one decision — and therefore two answers to the same question.
 */
export function validateDuplicates({ tokens }) {
  const errors = [];
  const warnings = [];
  const byFamily = new Map();

  for (const token of tokens.values()) {
    if (token.layer !== "primitive") continue;
    if (typeof token.value === "object") continue; // composites are not comparable this way
    const family = token.segments.slice(0, -1).join(".") || token.segments[0];
    const key = `${family}::${JSON.stringify(token.value)}`;
    if (!byFamily.has(key)) byFamily.set(key, []);
    byFamily.get(key).push(token);
  }

  for (const [key, group] of byFamily) {
    if (group.length < 2) continue;
    const [family, value] = key.split("::");
    errors.push(
      `Duplicate primitive value ${value} in family "${family}": ` +
        group.map((t) => t.path).join(", ") +
        ` — two names for one value means two answers to one question`,
    );
  }

  return { errors, warnings };
}
