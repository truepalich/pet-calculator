/**
 * Discriminated result returned by domain functions.
 * Domain code validates input and returns errors instead of throwing on user input.
 */
export interface FieldError {
  /** Name of the input field the error belongs to. */
  field: string;
  /** Human-readable message rendered next to the field. */
  message: string;
}

export type Result<T> =
  { ok: true; value: T } | { ok: false; errors: FieldError[] };

export const ok = <T>(value: T): Result<T> => ({ ok: true, value });

export const fail = <T = never>(errors: FieldError[]): Result<T> => ({
  ok: false,
  errors,
});
