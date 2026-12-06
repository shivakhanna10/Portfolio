// Contact form types and helpers shared by client and server. Zod-free on
// purpose: the schema lives in ./contact-schema and loads lazily on the client.

// What a visitor is getting in touch about. Shown as the form's select options.
export const TOPICS = ["Full-time role", "Internship", "Freelance project", "Something else"] as const;

export type ContactField = "name" | "email" | "topic" | "message";

export interface ContactState {
  status: "idle" | "success" | "error";
  errors?: Partial<Record<ContactField, string>>;
  message?: string;
  /** Echoed back so a no-JS submission with errors doesn't lose what was typed. */
  values?: Partial<Record<ContactField, string>>;
}

export function fieldErrors(error: { issues: readonly { path: readonly PropertyKey[]; message: string }[] }): Partial<
  Record<ContactField, string>
> {
  const out: Partial<Record<ContactField, string>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as ContactField | undefined;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}

export function readForm(formData: FormData): Record<ContactField, string> {
  const get = (k: string) => {
    const v = formData.get(k);
    return typeof v === "string" ? v : "";
  };
  return { name: get("name"), email: get("email"), topic: get("topic"), message: get("message") };
}
