import { formatHex, formatHex8, parse } from "culori";
import { alignmentInspection, type AlignmentInspection } from "./alignment-inspect";
import { bindings } from "@/design-system/catalog";

// Keep the identity of the declaration. Equal RGB values or lengths do not
// imply the same token. The ordering follows the editor's inspection popover.
const properties = [
  "--tw-shadow", "border-radius", "border-top-left-radius", "border-top-right-radius",
  "border-bottom-left-radius", "border-bottom-right-radius", "font-family", "font-size",
  "font-weight", "line-height", "letter-spacing", "background-color", "color",
  "border-color", "--tw-ring-color", "outline-color", "fill", "stroke", "stroke-width",
  "width", "height", "padding", "padding-inline", "padding-block", "gap",
];
const paints = new Set(["background-color", "color", "border-color", "--tw-ring-color", "outline-color", "fill", "stroke"]);
export type InspectionToken = { property: string; name: string; value: string; color?: string };

type Rule = { selector: string; media: MediaQueryList[]; order: number; rule: CSSStyleRule };
type RuleIndex = {
  classes: Map<string, Rule[]>;
  variables: Record<string, string>;
  declarations: Map<CSSStyleRule, Map<string, string>>;
};

// Index once while Inspect is on. Only local utility rules can supply names.
// Let the browser match hover, group, disabled and dark variants itself.
export function inspectionRules(variables: Record<string, string>): RuleIndex {
  const classes = new Map<string, Rule[]>();
  let order = 0;
  function visit(rules: CSSRuleList, media: MediaQueryList[]) {
    for (const rule of rules) {
      if (rule instanceof CSSStyleRule) {
        const selector = rule.selectorText;
        const key = /^\.((?:\\.|[\w-])+)/.exec(selector)?.[1];
        if (!key || selector.includes("::")) continue;
        const group = classes.get(key) ?? [];
        group.push({ selector, media, rule, order: order++ });
        classes.set(key, group);
      } else if (rule instanceof CSSMediaRule) {
        visit(rule.cssRules, [...media, matchMedia(rule.conditionText)]);
      } else if (rule instanceof CSSGroupingRule) {
        visit(rule.cssRules, media);
      }
    }
  }
  for (const sheet of document.styleSheets) {
    if (sheet.disabled || (sheet.href && new URL(sheet.href).origin !== location.origin)) continue;
    try { visit(sheet.cssRules, []); } catch (error) {
      if (!(error instanceof DOMException && error.name === "SecurityError")) throw error;
    }
  }
  return { classes, variables, declarations: new Map() };
}

function matchingRules(element: Element, boundary: Element, index: RuleIndex) {
  const rules: Rule[] = [];
  for (let node: Element | null = element; node; node = node.parentElement) {
    for (const utility of node.getAttribute("class")?.split(/\s+/) ?? []) {
      if (node !== element && !utility.includes("&") && !utility.startsWith("*:")) continue;
      for (const match of index.classes.get(CSS.escape(utility)) ?? []) {
        if (match.media.every((query) => query.matches) && element.matches(match.selector)) rules.push(match);
      }
    }
    if (node === boundary) break;
  }
  return rules.sort((a, b) => a.order - b.order);
}

function valueFor(style: CSSStyleDeclaration, property: string, name: string): InspectionToken | undefined {
  const token = style.getPropertyValue(name).trim();
  if (!token) return;
  const rendered = style.getPropertyValue(property).trim();
  if (paints.has(property)) {
    const color = parse(rendered);
    if (!color) return;
    const hex = color.alpha == null || color.alpha === 1 ? formatHex(color) : formatHex8(color);
    return { property, name, value: hex.toUpperCase(), color: rendered };
  }
  const value = property === "font-family" ? rendered.split(",")[0].replaceAll('"', "") : rendered;
  return { property, name, value };
}

function ruleTokens(rule: CSSStyleRule, index: RuleIndex) {
  const cached = index.declarations.get(rule);
  if (cached) return cached;
  const declarations = new Map<string, string>();
  if (rule.styleMap) {
    // Use Typed OM when available. It preserves the var() declarations which
    // getComputedStyle has already resolved, including compound text styles.
    for (const property of properties) {
      const declaration = rule.styleMap.get(property);
      if (declaration == null) continue;
      const text = String(declaration);
      const reference = Array.from(text.matchAll(/var\((--[\w-]+)/g), ([, name]) => name)
        .find((name) => Object.hasOwn(index.variables, name.slice(2)));
      // A literal or reset in a matching state clears the base declaration.
      if (text) declarations.set(property, reference && !text.startsWith("calc(") ? reference : "");
    }
  } else {
    // Browsers without Typed OM still have the studio's build-time bindings.
    const utility = rule.selectorText.replaceAll("\\", "").split(":").findLast((s) => /^(bg|text|font|rounded|shadow)-/.test(s));
    if (utility) {
      const key = utility.replace(/^rounded-(parent-)?/, "radius-");
      const color = bindings[key.replace(/^(bg|text)-/, "color-")];
      const property = key.startsWith("radius-") ? "border-radius" : key.startsWith("shadow-") ? "--tw-shadow"
        : key.startsWith("font-") ? "font-family" : key.startsWith("bg-") ? "background-color" : color ? "color" : "font-size";
      const token = /var\((--[\w-]+)\)/.exec(color ?? bindings[key])?.[1];
      if (token) declarations.set(property, token);
    }
  }
  index.declarations.set(rule, declarations);
  return declarations;
}

function tokensFor(element: Element, boundary: Element, index: RuleIndex) {
  const style = getComputedStyle(element);
  const declarations = new Map<string, string>();
  for (const { rule } of matchingRules(element, boundary, index)) {
    for (const [property, name] of ruleTokens(rule, index)) declarations.set(property, name);
  }
  if (element instanceof SVGElement) {
    for (const property of ["fill", "stroke"]) {
      const token = /^var\((--[\w-]+)\)$/.exec(element.getAttribute(property) ?? "")?.[1];
      if (token && !declarations.has(property) && Object.hasOwn(index.variables, token.slice(2))) declarations.set(property, token);
    }
  }
  const result = new Map<string, InspectionToken>();
  for (const property of properties) {
    const name = declarations.get(property);
    if (!name || result.has(name)) continue;
    const item = valueFor(style, property, name);
    if (item) result.set(name, item);
  }
  return Array.from(result.values());
}

// Radix mounts open lists and dialogs outside main. Only follow a portal
// back to a trigger in the current preview, never the studio settings.
function previewAt(element: Element) {
  const main = element.closest("main[data-platform]");
  if (main) return main;
  const layers = '[role="dialog"],[role="alertdialog"],[role="menu"],[role="listbox"]';
  const scope = element.closest(layers);
  const visited = new Set<Element>();
  let layer = scope;
  while (layer && !visited.has(layer)) {
    visited.add(layer);
    // A list inside Command belongs to the surrounding dialog. A separately
    // portalled submenu belongs to the menu containing its trigger.
    const owner: Element | null = layer.parentElement?.closest(layers) ??
      (layer.id ? document.querySelector('[aria-controls~="' + CSS.escape(layer.id) + '"]') : null);
    if (owner?.closest("main[data-platform]")) return scope;
    layer = owner?.closest(layers) ?? null;
  }
  return null;
}

export type Pointer = { x: number; y: number; deep: boolean };
export function inspectAt(point: Pointer, index: RuleIndex) {
  const hit = document.elementFromPoint(point.x, point.y);
  if (!hit) return;
  const scope = previewAt(hit);
  if (!scope || hit === scope && hit.matches("main")) return;

  const rail = hit.closest("#alignment-lab [data-direction]");
  if (rail) {
    const layout = alignmentInspection(hit, point, rail);
    if (!layout) return;
    const element = point.deep && hit !== rail ? hit : layout.owner;
    const bound = tokensFor(element, scope, index);
    const tokens = layout.owner === rail ? bound.filter(t => ["gap", "column-gap", "row-gap"].includes(t.property)) : bound;
    return { point: { ...point }, rect: layout.rect, tokens, layout };
  }
  const read = (element: Element) => ({
    layout: undefined as AlignmentInspection | undefined, point: { ...point }, rect: element.getBoundingClientRect(), tokens: tokensFor(element, scope, index),
  });
  // Nested icons and disabled controls often have pointer-events:none.
  // Probe only the cursor's branch, starting with the last painted child.
  function nested(parent: Element): ReturnType<typeof read> | undefined {
    for (const child of Array.from(parent.children).reverse()) {
      const rect = child.getBoundingClientRect();
      if (!rect.width || !rect.height || point.x < rect.left || point.x > rect.right ||
        point.y < rect.top || point.y > rect.bottom || getComputedStyle(child).visibility !== "visible") continue;
      const found = nested(child) ?? read(child);
      if (found.tokens.length) return found;
    }
  }
  // The visible input shell owns the outline, radius and padding.
  const target = read(!point.deep && hit.matches("input") ? hit.closest('[data-slot="input"]') ?? hit : hit);
  if (point.deep || !target.tokens.length) {
    const inside = nested(hit);
    if (inside) return inside;
  }
  if (!target.tokens.length) {
    // A formatted number can span several unstyled parts. Follow only
    // inline wrappers to its styled owner, stopping at the first container.
    let owner = hit.parentElement?.closest("button, a, [role=option], [data-slot]");
    while (owner && scope.contains(owner)) {
      const candidate = read(owner);
      if (candidate.tokens.length) return candidate;
      if (!owner.matches("span")) break;
      owner = owner.parentElement;
    }
  }
  return target;
}
