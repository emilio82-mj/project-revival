import type { z } from "zod";

// The first validation message per field, keyed by the field's name.
export function fieldErrors(error: z.ZodError): ReadonlyMap<string, string> {
  const messages = new Map<string, string>();
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "");
    if (!messages.has(field)) {
      messages.set(field, issue.message);
    }
  }
  return messages;
}
