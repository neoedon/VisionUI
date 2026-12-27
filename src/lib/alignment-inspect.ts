import type { Pointer } from "./inspect";

type Part = { name: string; rect: DOMRect; element?: Element };
export type InspectLayer = { id: string; label: string; rect: DOMRect; active: boolean };

type Measure = { name: string; between?: string; centered?: boolean; value: number; x1: number; x2: number; y1: number; y2: number };
export type AlignmentInspection = {
  owner: Element; name: string; rect: DOMRect; clip: DOMRect; scale: number; parts: Part[]; layers: InspectLayer[]; measures: Measure[];
};

const widthOf = (style: CSSStyleDeclaration, property: string) => parseFloat(style.getPropertyValue(property)) || 0;
const midX = (r: DOMRect) => r.left + r.width / 2;
const midY = (r: DOMRect) => r.top + r.height / 2;

function innerRect(element: Element, scale: number) {
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  const border = (side: string) => widthOf(style, "border-" + side + "-width") * scale;
  return new DOMRect(rect.left + border("left"), rect.top + border("top"),
    rect.width - border("left") - border("right"), rect.height - border("top") - border("bottom"));
}

function contentParts(element: Element, scale: number): Part[] {
  const parts: Part[] = [];
  const style = getComputedStyle(element);
  const inner = innerRect(element, scale);
  for (const node of element.childNodes) {
    if (node instanceof Text && node.textContent.trim()) {
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const run of range.getClientRects()) {
        const height = parseFloat(style.lineHeight) * scale || run.height;
        const center = style.display.includes("flex") && style.alignItems === "center" && !style.flexDirection.startsWith("column")
          ? midY(inner) + (widthOf(style, "padding-top") - widthOf(style, "padding-bottom")) * scale / 2 : midY(run);
        const textBox = new DOMRect(run.left, center - height / 2, run.width, height);
        const last = parts.at(-1);
        // React can split one visible label into literal and interpolated text nodes.
        if (last && !last.element && Math.abs(last.rect.right - textBox.left) < 0.1 &&
          last.rect.top === textBox.top && last.rect.height === textBox.height) {
          last.rect.width = textBox.right - last.rect.left;
        } else {
          parts.push({ name: "Text", rect: textBox });
        }
      }
    }
    if (!(node instanceof Element) || node.matches('.sr-only, [hidden], input[type="hidden"]')) continue;
    const child = getComputedStyle(node);
    if (child.visibility !== "visible" || child.opacity === "0" || child.position === "absolute" && child.clip !== "auto") continue;
    let rect = node.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    const icon = node.matches("svg") || node.matches("span:not([data-slot])") && node.firstElementChild?.matches("svg") && node.children.length === 1;
    const name = icon ? "Icon" : node instanceof HTMLInputElement ? "Input text area"
      : node.getAttribute("aria-label") || node.getAttribute("data-slot") || (node.textContent.trim() ? "Text" : "Content");
    if (node instanceof HTMLInputElement && node.type !== "range") {
      const area = innerRect(node, scale);
      const left = widthOf(child, "padding-left") * scale;
      const right = widthOf(child, "padding-right") * scale;
      const height = parseFloat(child.lineHeight) * scale || area.height;
      rect = new DOMRect(area.left + left, midY(area) - height / 2, area.width - left - right, height);
    }
    parts.push({ name, rect, element: node });
  }
  return parts;
}

function partLabel(part: Part) {
  const el = part.element;
  if (part.name === "Icon") return "图标";
  if (part.name === "Input text area") return "输入文字区";
  if (el?.matches('button, [role="tab"], [role="button"]')) {
    const label = el.getAttribute("aria-label") || el.textContent.trim();
    return label ? "按钮 · " + label : "按钮";
  }
  if (part.name === "Text" || el?.matches('[data-slot="typography"]')) return "文字";
  if (part.name === "switch-thumb") return "滑块";
  if (el?.matches("img")) return "图片";
  return part.name === "Content" ? "内容框" : part.name;
}

// Follow the hovered branch while preserving sibling order at every level.
function contentLayers(parts: Part[], point: Pointer, scale: number, prefix = ""): InspectLayer[] {
  const layers: InspectLayer[] = [];
  for (const [i, part] of parts.entries()) {
    const id = prefix + (i + 1);
    const { element, rect } = part;
    const active = point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom;
    const label = partLabel(part);
    layers.push({ id, label, rect, active });
    if (active && element && !["文字", "图标", "输入文字区", "图片"].includes(label)) {
      layers.push(...contentLayers(contentParts(element, scale), point, scale, id + "."));
    }
  }
  return layers;
}

function measurements(parts: Part[], vertical: boolean, scale: number, bounds?: DOMRect) {
  const lines: Measure[] = [];
  if (!parts.length) return lines;
  function line(name: string, x1: number, y1: number, x2: number, y2: number, distance: number, between?: string) {
    lines.push({ name, between, x1, x2, y1, y2, value: Math.round(distance / scale * 10) / 10 });
  }
  const boxes = parts.map(p => p.rect);
  if (bounds) {
    const left = boxes.reduce((a, b) => a.left < b.left ? a : b);
    const right = boxes.reduce((a, b) => a.right > b.right ? a : b);
    const top = boxes.reduce((a, b) => a.top < b.top ? a : b);
    const bottom = boxes.reduce((a, b) => a.bottom > b.bottom ? a : b);
    line("Top", midX(top), bounds.top, midX(top), top.top, top.top - bounds.top);
    line("Bottom", midX(bottom), bottom.bottom, midX(bottom), bounds.bottom, bounds.bottom - bottom.bottom);
    line("Left", bounds.left, midY(left), left.left, midY(left), left.left - bounds.left);
    line("Right", right.right, midY(right), bounds.right, midY(right), bounds.right - right.right);
  }
  const sorted = [...parts].sort((a, b) => vertical ? a.rect.top - b.rect.top : a.rect.left - b.rect.left);
  for (let i = 1; i < sorted.length; i++) {
    const a = sorted[i - 1].rect, b = sorted[i].rect;
    const name = "Gap " + i;
    const between = sorted[i - 1].name + " → " + sorted[i].name;
    const low = vertical ? Math.max(a.left, b.left) : Math.max(a.top, b.top);
    const high = vertical ? Math.min(a.right, b.right) : Math.min(a.bottom, b.bottom);
    if (low >= high) continue;
    const center = (low + high) / 2;
    if (vertical && a.bottom <= b.top) line(name, center, a.bottom, center, b.top, b.top - a.bottom, between);
    if (!vertical && a.right <= b.left) line(name, a.right, center, b.left, center, b.left - a.right, between);
  }
  return lines;
}

// Screen coordinates are used only for drawing. Report distances in the rail's document units.
export function alignmentInspection(hit: Element, point: Pointer, rail: Element): AlignmentInspection | undefined {
  const port = rail.closest('[role="region"]');
  const scale = rail.closest("foreignObject")?.getScreenCTM()?.a;
  if (!port || !scale) return;
  const clip = port.getBoundingClientRect();
  const sample = hit.closest("[data-axis-sample]:not([inert])");
  const vertical = rail.getAttribute("data-direction") === "vertical";
  if (!sample) {
    const items = Array.from(rail.querySelectorAll(":scope > [data-axis-sample]:not([inert])"),
      el => ({ name: el.getAttribute("data-axis-sample")!, rect: el.getBoundingClientRect() }));
    for (let i = 1; i < items.length; i++) {
      const parts = items.slice(i - 1, i + 1);
      const [a, b] = parts.map(p => p.rect);
      const rect = vertical
        ? new DOMRect(Math.max(a.left, b.left), a.bottom, Math.min(a.right, b.right) - Math.max(a.left, b.left), b.top - a.bottom)
        : new DOMRect(a.right, Math.max(a.top, b.top), b.left - a.right, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
      if (point.x < rect.left || point.x > rect.right || point.y < rect.top || point.y > rect.bottom) continue;
      return { owner: rail, name: parts.map(p => p.name).join(" → "), rect, clip, scale, parts, layers: contentLayers(parts, point, scale), measures: measurements(parts, vertical, scale) };
    }
    return;
  }
  let owner = sample.firstElementChild;
  if (!owner) return;
  const nested = hit.closest('button, a, [role="tab"], [data-slot="avatar-fallback"]');
  if (point.deep && nested && sample.contains(nested)) owner = nested;
  // Transparent same-size wrappers (e.g. InlineSelect) carry no separate spacing.
  let parts = contentParts(owner, scale);
  while (owner.children.length === 1 && parts.length === 1 && owner.firstElementChild instanceof HTMLElement &&
    !owner.firstElementChild.matches("input, img") && !owner.matches("button,a") &&
    Math.abs(parts[0].rect.width - owner.getBoundingClientRect().width) < 0.1 &&
    Math.abs(parts[0].rect.height - owner.getBoundingClientRect().height) < 0.1) {
    owner = owner.firstElementChild;
    parts = contentParts(owner, scale);
  }
  const rect = owner.getBoundingClientRect();
  const style = getComputedStyle(owner);
  const column = style.flexDirection.startsWith("column");
  const measures = measurements(parts, column, scale, innerRect(owner, scale));
  if (parts.length && style.display.includes("flex")) {
    const [top, bottom, left, right] = measures;
    // Equal distances alone are ambiguous: equal padding also produces symmetry.
    // Attribute only the free space beyond the declared padding on a centered axis.
    const centered = (start: Measure, end: Measure, alignment: string, axis: "x" | "y") => {
      if (alignment !== "center" || start.value !== end.value) return;
      const before = widthOf(style, axis === "x" ? "padding-left" : "padding-top");
      const after = widthOf(style, axis === "x" ? "padding-right" : "padding-bottom");
      if (before !== after || start.value <= before) return;
      if (Array.from(owner.children).some(child => {
        const childStyle = getComputedStyle(child);
        const crossAxis = (axis === "x") === column;
        // A single-line input centers its text within its stretched editing area.
        const centeredInput = child instanceof HTMLInputElement && axis === "y" && childStyle.alignSelf === "stretch";
        return childStyle.position === "absolute" || childStyle.transform !== "none" ||
          (crossAxis && !["auto", "center"].includes(childStyle.alignSelf) && !centeredInput) ||
          widthOf(childStyle, axis === "x" ? "margin-left" : "margin-top") !== 0 ||
          widthOf(childStyle, axis === "x" ? "margin-right" : "margin-bottom") !== 0;
      })) return;
      start.centered = end.centered = true;
    };
    centered(top, bottom, column ? style.justifyContent : style.alignItems, "y");
    centered(left, right, column ? style.alignItems : style.justifyContent, "x");
  }
  return { owner, name: sample.getAttribute("data-axis-sample")!, rect, clip, scale, parts, layers: contentLayers(parts, point, scale), measures };
}
