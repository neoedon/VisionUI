import type { ArtLayer, Artwork } from "@/components/ui/artboard";

export const inks = { Spruce: 0x143d32, Vermilion: 0xc84629, Parchment: 0xf4edda, Graphite: 0x212820 };
const type = (id: string, text: string, x: number, y: number, width: number, height: number): ArtLayer => ({
  id,
  name: text,
  kind: "type",
  x,
  y,
  width,
  height,
  ink: inks.Spruce,
  text,
});
export const firstEdition: Artwork = {
  name: "Field Signals — spring edition",
  width: 960,
  height: 560,
  paper: inks.Parchment,
  layers: [
    {
      id: "panel",
      name: "Vermilion panel",
      kind: "block",
      x: 545,
      y: 0,
      width: 415,
      height: 560,
      ink: inks.Vermilion,
      text: "",
    },
    {
      id: "wave",
      name: "Signal study",
      kind: "signal",
      x: 571,
      y: 40,
      width: 355,
      height: 478,
      ink: inks.Parchment,
      text: "",
    },
    type("folio", "EDITION 04    /    SOUND ARCHIVE", 40, 34, 460, 15),
    type("field", "Field", 32, 140, 455, 114),
    type("signals", "Signals", 32, 273, 485, 114),
    {
      id: "rule",
      name: "Colophon rule",
      kind: "block",
      x: 40,
      y: 448,
      width: 458,
      height: 2,
      ink: inks.Spruce,
      text: "",
    },
    type("foot", "LISTENING ROOM     •     APR 18—21", 40, 495, 455, 17),
  ],
};

export function isArtwork(input: unknown): input is Artwork {
  if (!input || typeof input !== "object") return false;
  const art = input as Artwork;
  const bounded = (n: number, max: number, min = 0) => Number.isInteger(n) && n >= min && n <= max;
  const color = (v: number) => bounded(v, 0xffffff);
  return (
    typeof art.name === "string" &&
    art.name.length > 0 &&
    art.name.length <= 150 &&
    bounded(art.width, 4096, 1) &&
    bounded(art.height, 4096, 1) &&
    color(art.paper) &&
    Array.isArray(art.layers) &&
    art.layers.length <= 100 &&
    new Set(art.layers.map((l) => l?.id)).size === art.layers.length &&
    art.layers.every(
      (l) =>
        l &&
        typeof l.id === "string" &&
        typeof l.name === "string" &&
        typeof l.text === "string" &&
        l.text.length <= 250 &&
        ["type", "block", "signal"].includes(l.kind) &&
        color(l.ink) &&
        bounded(l.width, art.width, 1) &&
        bounded(l.height, art.height, 1) &&
        bounded(l.x, art.width - l.width) &&
        bounded(l.y, art.height - l.height),
    )
  );
}
