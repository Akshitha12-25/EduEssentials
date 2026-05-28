/** Mongoose populated users often use `_id`; JWT user uses `id`. */
export function getUserId(u: { id?: string; _id?: string } | null | undefined): string {
  if (!u) return "";
  return String(u._id ?? u.id ?? "");
}
