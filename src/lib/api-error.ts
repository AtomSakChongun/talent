export class ApiError extends Error {
  status: number;
  /** The backend's own explanation, when it sent one. */
  detail?: string;
  /** What's wrong with each field, keyed by the backend's field names. */
  fields?: Record<string, string>;

  constructor(
    status: number,
    message: string,
    { detail, fields }: { detail?: string; fields?: Record<string, string> } = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
    this.fields = fields;
  }
}

// Read an error body: { detail: "..." }, FastAPI-style { detail: [{ msg }] },
// { message: "..." }, or
// { error: "Validation failed", fields: { name: "name is required" } }.
// Whether fields came back says it's a validation error; the status doesn't,
// since older endpoints answer 400 and newer ones 422.
export function parseErrorBody(body: unknown): {
  detail?: string;
  fields?: Record<string, string>;
} {
  if (!body || typeof body !== "object") return {};
  const { detail, message, error, fields } = body as Record<string, unknown>;
  const named = Object.entries(
    fields && typeof fields === "object" ? fields : {},
  ).filter((entry): entry is [string, string] => typeof entry[1] === "string");
  const found = named.length ? Object.fromEntries(named) : undefined;
  const first = Array.isArray(detail)
    ? (detail[0] as { msg?: unknown } | undefined)?.msg
    : undefined;
  // A field's own message says more than "Validation failed".
  const reason = [detail, first, message, named[0]?.[1], error].find(
    (value): value is string => typeof value === "string" && value !== "",
  );
  return { detail: reason, fields: found };
}
