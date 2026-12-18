// Only portable PNGs enter the theme library. Uploaded vectors are rendered locally
// so a theme file can never supply markup, a remote URL or a browser-specific path.
export type LogoSlot = "mark" | "appIcon";
export type ThemeLogos = Partial<Record<LogoSlot, string>>;
export const maxLogoEdge = 1024;
// Leave room for both base64 images and the rest of a 1 MB theme export.
export const maxLogoBytes = 256 * 1024;
const prefix = "data:image/png;base64,";

export function isLogo(value: unknown): value is string {
  if (typeof value !== "string" || !value.startsWith(prefix) ||
      value.length > prefix.length + 4 * Math.ceil(maxLogoBytes / 3)) return false;
  try {
    const data = atob(value.slice(prefix.length));
    if (data.length > maxLogoBytes || !data.startsWith("\x89PNG\r\n\x1a\n\0\0\0\rIHDR") ||
        !data.endsWith("IEND\xaeB\x60\x82")) return false;
    const header = new DataView(Uint8Array.from(data.slice(16, 24), (byte) => byte.charCodeAt(0)).buffer);
    return [header.getUint32(0), header.getUint32(4)].every((n) => n > 0 && n <= maxLogoEdge);
  } catch {
    return false;
  }
}

export function readLogos(value: unknown): ThemeLogos | undefined {
  if (value === undefined) return;
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Invalid logos");
  const logos: ThemeLogos = {};
  for (const [slot, data] of Object.entries(value)) {
    if ((slot !== "mark" && slot !== "appIcon") || !isLogo(data)) throw Error("Invalid logo");
    logos[slot] = data;
  }
  return logos.mark || logos.appIcon ? logos : undefined;
}
