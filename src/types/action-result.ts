export type ActionFailure = {
  ok: false;
  message: string;
  /** HTTP status, or null when the backend couldn't be reached. */
  status: number | null;
  /** Messages per field, keyed by the backend's field names. */
  fields?: Record<string, string>;
};

export type ActionResult<T = null> = { ok: true; value: T } | ActionFailure;
