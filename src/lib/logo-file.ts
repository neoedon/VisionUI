import { isLogo, maxLogoEdge, type LogoSlot } from "@/design-system/theme-logos";

const formats = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
export const logoAccept = formats.join(",");
export const logoLimitMB = 10;

function dataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export async function readLogoFile(file: File, slot: LogoSlot) {
  if (!formats.includes(file.type)) throw Error("Unsupported format");
  const image = new Image();
  image.src = await dataUrl(file);
  await image.decode();
  const { naturalWidth: width, naturalHeight: height } = image;
  if (!width || !height) throw Error("Empty image");
  const square = slot === "appIcon";
  // Preserve original, small PNGs when no icon padding is needed.
  if ((!square || width === height) && isLogo(image.src)) return image.src;

  // Fit without cropping. Rasterize SVGs in image mode, never as inline HTML.
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Image conversion unavailable");
  const longest = Math.max(width, height);
  let edge = file.type === "image/svg+xml" ? maxLogoEdge : Math.min(longest, maxLogoEdge);
  while (edge > 0) {
    const w = Math.max(1, Math.round(width * edge / longest));
    const h = Math.max(1, Math.round(height * edge / longest));
    canvas.width = square ? edge : w;
    canvas.height = square ? edge : h;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, Math.floor((canvas.width - w) / 2), Math.floor((canvas.height - h) / 2), w, h);
    const png = canvas.toDataURL("image/png");
    if (isLogo(png)) return png;
    edge = Math.floor(edge * 0.75);
  }
  throw Error("Image conversion failed");
}
