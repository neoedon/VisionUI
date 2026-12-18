export const brandFields = {
  description: "Description",
  audience: "Audience",
  voiceAndTone: "Voice & tone",
};
export type BrandField = keyof typeof brandFields;
export type BrandCopy = Partial<Record<BrandField, string>>;
export const brandTextLimit = 4000;

// Keep only overrides in the draft. The default description follows brand renames.
export function brandText(brandName: string, copy: BrandCopy = {}) {
  return {
    description: brandName + " is a design system for product interfaces. Its controls, forms and layouts share a single set of foundations.",
    audience: "Designers and engineers building product workflows together.",
    voiceAndTone: "Direct, calm and specific. Put the action first.",
    ...copy,
  };
}

export function readBrandCopy(brandName: string, input: unknown = {}): BrandCopy | undefined {
  if (input === null || typeof input !== "object" || Array.isArray(input)) return;
  const defaults = brandText(brandName);
  const copy: BrandCopy = {};
  for (const [key, value] of Object.entries(input)) {
    if (!Object.hasOwn(brandFields, key) || typeof value !== "string" || value.length > brandTextLimit) return;
    const field = key as BrandField;
    if (value.trim() && value !== defaults[field]) copy[field] = value;
  }
  return copy;
}
