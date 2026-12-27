export function formData(
  data: Record<string, string | number | Blob | undefined> | undefined,
): FormData {
  const form = new FormData();
  const entries = Object.entries(data ?? {});
  for (const [key, value] of entries) {
    if (value == null) continue;
    form.append(key, typeof value === "number" ? String(value) : value);
  }
  return form;
}

export type UnwrapContent<T> = T extends {
  content: { "application/json": infer U };
}
  ? U
  : never;
