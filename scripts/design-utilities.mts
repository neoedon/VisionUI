import ts from "typescript";
import { readFileSync } from "node:fs";

// These are renderer inputs, not a general style escape hatch. Match the
// enclosing owner AND the complete expression, consuming each entry once.
const renderData: Record<string, string[]> = JSON.parse(
  readFileSync(new URL("render-data.json", import.meta.url), "utf8"),
);
const theme = readFileSync(new URL("../src/app/theme.css", import.meta.url), "utf8");
const palette = new Set([...theme.matchAll(/^\s*--color-([\w-]+):/gm)].map((m) => m[1]));
const type = new Set([...theme.matchAll(/^\s*--text-([\w-]+):/gm)].map((m) => m[1]));
const sizes = new Set(
  "0 0.5 1 1.5 2 2.5 3 3.5 4 5 6 7 8 9 10 11 12 14 16 20 24 28 32 36 40 44 48 52 56 60 64 72 80 96".split(" "),
);
const layout = new Set(
  (
    "absolute align-middle align-top aspect-square aspect-video auto-cols-fr auto-rows-fr auto-rows-min backface-hidden block box-content " +
    "col-span-3 col-start-1 col-start-2 col-start-3 col-start-auto content-center content-end content-start contents " +
    "cursor-col-resize cursor-crosshair cursor-default cursor-grab cursor-grabbing cursor-not-allowed cursor-pointer cursor-row-resize " +
    "fixed flex flex-1 flex-auto flex-col flex-col-reverse flex-nowrap flex-row flex-wrap grid grid-cols-1 grid-cols-2 grid-cols-3 grid-cols-7 columns-1 columns-2 columns-3 break-inside-avoid top-auto " +
    "grid-flow-col grid-rows-1 grid-rows-3 grid-rows-subgrid group grow-2 hidden inline inline-block inline-flex inline-grid " +
    "invisible isolate italic items-baseline items-center items-end items-start items-stretch justify-between justify-center justify-end " +
    "justify-items-center justify-items-end justify-items-start justify-self-end justify-self-start justify-start line-through list-decimal " +
    "list-disc list-inside object-contain object-cover order-last overflow-auto overflow-clip overflow-hidden overflow-visible overflow-x-auto " +
    "overflow-y-auto overscroll-contain peer place-items-center pointer-events-auto pointer-events-none relative resize-none rotate-180 " +
    "rotate-45 rotate-90 rotate-y-180 row-span-2 row-start-1 scrollbar-gutter-stable select-none select-text self-center self-end self-start " +
    "self-stretch shrink shrink-0 sr-only sticky table-fixed tabular-nums touch-auto touch-none touch-pan-y float-left transform-3d transform-none transition " +
    "transition-all transition-colors transition-none transition-opacity transition-transform truncate underline underline-offset-4 uppercase " +
    "visible whitespace-normal whitespace-nowrap whitespace-pre-wrap wrap-anywhere"
  ).split(" "),
);
const structural =
  /^(?:grid-(?:cols|rows)-\[(?:minmax\(0,[0-3]fr\)|1fr|auto|_)+\]|aspect-\[4\/3\]|content-\[attr\(data-placeholder\)\]|h-\[100cqw\]|w-\[100cqh\]|(?:gap|font|rounded)-\[inherit\]|transition-\[(?:grid-template-rows|margin|opacity|visibility|color|background-color|box-shadow|filter|scale|rotate|flex-grow|,)+\]|\[(?:overflow-wrap:anywhere|container-type:size|font-family:inherit|scrollbar-width:thin|stroke-width:var\(--ds-icon-stroke\))\]|max-h-\[min\(var\(--radix-select-content-available-height\),var\(--ds-select-max-height-(?:sm|md|lg|xl)\)\)\])$/;
const unsafeValue =
  /#[\da-f]{3,8}\b|(?:^|[\s:([,])(?:rgba?|hsla?|oklch|color-mix|calc|clamp)\(|\b\d+(?:\.\d+)?(?:px|em|rem|vh|vw|dvh|ms)\b|var\(--[\w-]+\s*,/i;
const visual =
  /^(?:bg|text|border|ring|outline|shadow|rounded|font|leading|tracking|duration|delay|ease|animate|scale|size|p[xysetrbl]?|m[xysetrbl]?|gap(?:-[xy])?|(?:min-|max-)?[hw]|fill|stroke|via|from|to|divide|opacity|z|backdrop-blur|blur)-/;
const paint = /^(bg|text|border|outline|ring|fill|stroke|via|from|to|divide|decoration|caret)-([\w-]+)(?:\/\d+)?$/;
const paintModes =
  /^(?:none|current|inherit|transparent|center|start|end|left|right|justify|wrap|nowrap|ellipsis|balance|pretty|clip|clip-padding|cover|contain|radial|linear-to-r|solid|dashed|dotted|double|inset|t|r|b|l|x|y|s|e|0|1|2|4)$/;
const trustedCalls = new Set([
  "cn",
  "surfaceClasses",
  "alertVariants",
  "avatarVariants",
  "badgeBase",
  "badgeVariants",
  "buttonVariants",
  "inputWrapper",
  "categoryColor",
  "overlayColor",
  "useComponentClass",
]);
const modifiers = /(?:^|:)(?:[^:[\]]+-)?(?:\[(?:[^\[\]]|\[[^\]]*\])*\](?:\/[\w-]+)?|[\w@*/!-]+)(?=:)/g;
function ownerName(node: ts.Node) {
  return ts.findAncestor(node, ts.isFunctionDeclaration)?.name?.text ?? "default";
}
function isMenuFocus(file: string, n: ts.Node, word: string) {
  // An inset outline on all four sides keeps keyboard focus visible in a scrolling menu.
  return (
    file === "lib/utils.ts" &&
    ts.findAncestor(n, ts.isVariableDeclaration)?.name.getText() === "menuFocus" &&
    /^(?:focus-visible|data-highlighted:group-focus-visible\/options):after:outline-(?:solid|\(length:--ds-focus-width\)|line-focus)$/.test(word)
  );
}
function baseClass(word: string) {
  return word.replace(modifiers, "").replace(/^:+/, "").replace(/^-|!$/g, "");
}
function utilityError(word: string, component: boolean, direct: boolean) {
  const base = baseClass(word);
  if (/^\[/.test(base) || /-\[/.test(base)) return structural.test(base) ? "" : "arbitrary CSS";
  if (
    direct &&
    !visual.test(base) &&
    !layout.has(base) &&
    !/^(?:(?:group|@container)\/[\w-]+|(?:inset(?:-[xy])?|end|start|left|right|top|bottom|translate(?:-[xy])?|space-[xy]|scroll-p[xy]?)-(?:0|1|2|3|4|1\/2|1\/4|full|\(--ds-space-\d+\))|mask-[blrt]-from-80%|origin-\(--radix-(?:popover|select)-content-transform-origin\))$/.test(
      base,
    )
  )
    return "unregistered layout utility";
  if (unsafeValue.test(word)) return "raw or calculated value";
  if (
    /^(?:duration|delay|ease|animate|scale|blur|backdrop-blur)-/.test(base) &&
    !/^(?:duration-\(--ds-duration-(?:enter|exit|fast|normal)\)|ease-(?:tactile|out|in-out|linear)|animate-(?:in|menu-(?:fade-)?(?:in|out)|accordion-(?:up|down)|none|pulse|spin)|scale-(?:x-)?100|scale-\(--ds-(?:icon-)?press-scale\)|backdrop-blur-\(--ds-material-blur\))$/.test(
      base,
    )
  )
    return "motion or material outside the system";
  if (
    /^(?:font|leading|tracking|rounded|shadow)-/.test(base) &&
    !/^(?:font-(?:sans|display|mono|inherit)|rounded-(?:(?:[tblrse]|parent)-)?(?:none|full|xs|sm|md|lg|xl|2xl|3xl|button|button-sm|concentric-\d+)|shadow-(?:none|xs|sm|md|lg|xl|2xl|field|control|button|primary|inverse|danger|badge|menu|focus(?:-primary|-danger)?)|(?:shadow|rounded|font|leading|tracking)-\((?:length:)?--ds-[\w-]+\))$/.test(
      base,
    )
  )
    return "unapproved typography, radius or elevation";
  const color = paint.exec(base);
  if (/^border-(?:\d+|double)$/.test(base) && base !== "border-0" && base !== "border-1")
    return "unsupported stroke width";
  if (
    /^(?:bg|text|border|ring|outline|fill|stroke|via|from|to|divide|decoration|caret)-/.test(base) &&
    !color &&
    !/^(?:(?:border|ring|outline)-\(length:--ds-[\w-]+\)|outline-offset-\((?:length:)?--ds-focus-offset\))$/.test(base)
  )
    return "unregistered paint expression";
  if (color && !paintModes.test(color[2]) && !(color[1] === "text" && type.has(color[2]))) {
    if (!palette.has(color[2]) || /^(?:neutral|primary)-\d+$/.test(color[2])) return "unknown or primitive color";
    if (
      component &&
      ((color[1] === "bg" && /^fg(?:-|$)/.test(color[2])) ||
        (color[1] === "text" &&
          /^(?:surface|canvas|raised|field|tray|control|hover|selected|track|floating|line)$/.test(color[2])))
    )
      return "wrong semantic role";
  }
  if (
    direct &&
    /^(?:size|[mp][xysetrbl]?|gap(?:-[xy])?|(?:min-|max-)?[hw])-/.test(base) &&
    !/^(?:size|[mp][xysetrbl]?|gap(?:-[xy])?|(?:min-|max-)?[hw])-(?:\d+(?:\.\d+)?|\d+\/\d+|auto|fit|full|max|min|none|px|screen|dvh|[2-7]?xl|xs|sm|md|lg|prose|\(--(?:ds|radix)-[\w-]+\))$/.test(
      base,
    )
  )
    return "unregistered dimension";
  if (
    /^(?:z|opacity)-/.test(base) &&
    !/^(?:z-(?:0|1|10|20|30|40|50|auto)|opacity-(?:0|10|20|25|30|40|50|60|70|75|80|90|100))$/.test(base)
  )
    return "unregistered opacity or layer";
  const step = /^(?:size|[mp][xysetrbl]?|gap(?:-[xy])?|(?:min-|max-)?[hw])-(\d+(?:\.\d+)?)$/.exec(base);
  if (step && !sizes.has(step[1])) return "outside spacing scale";
  if (
    component &&
    /\[&[^\s]*?(?:_(?:button|input|textarea|select|kbd)\b|data-slot=)/.test(word) &&
    /^(?:bg|rounded|shadow|ring|font|text|border|duration|scale|opacity)-/.test(base)
  )
    return "parent overrides nested component";
  return "";
}
export function checkVisualSource(
  src: ts.SourceFile,
  kind: string,
  report: (n: ts.Node, s: string) => void,
  checker: ts.TypeChecker,
) {
  const file = src.fileName.replace(/^.*?src\//, "");
  const component = kind === "component";
  const utilityFile = component || ["lib/utils.ts", "lib/component-options.ts"].includes(file);
  let count = 0;
  const seen = new Set<ts.Node>();
  function text(n: ts.StringLiteralLike, direct = false) {
    if (seen.has(n)) return;
    if (!direct && file === "lib/utils.ts" && n.text === "bg-" && n.parent.getText() === 'defaults?.includes("bg-")')
      return;
    const words = n.text.trim().split(/\s+/);
    for (const word of words) {
      const base = baseClass(word);
      if (
        utilityFile &&
        paint.test(base) &&
        base.includes("/") &&
        !(file === "components/ui/checkbox.tsx" && word === "hover:ring-line-focus/40") &&
        !(file === "components/ui/alert.tsx" && base === "text-white/90")
      )
        report(n, "unreviewed color opacity · " + word);
      // Limit separators and the line-tab underline to their actual owning functions.
      if (utilityFile && /(?:^|:)!?border-[trblsexy](?:-|!?$)/.test(word)) {
        const owner = ownerName(n);
        const divider =
          (file === "components/ui/dialog.tsx" && ["DialogBody", "DialogFooter"].includes(owner) && word === "border-t") ||
          (file === "components/ui/tabs.tsx" && owner === "TabList" && word === "border-b");
        if (!divider) report(n, "one-sided border · " + word);
      }
      if (
        utilityFile &&
        /(?:^|:)(?:before|after):(?:[^:]+:)*!?(?:bg|border|shadow|ring|outline)(?:-|!?$)/.test(word) &&
        !(file === "components/ui/tabs.tsx" && ownerName(n) === "TabTrigger" && word === "after:bg-primary") &&
        !isMenuFocus(file, n, word)
      )
        report(n, "unreviewed pseudo-element paint · " + word);
      if (!word || (!direct && !visual.test(base) && !/^\[.*:.*\]$/.test(word))) continue;
      if (
        !direct &&
        ((n.text.includes(" ") && /[.!?]$/.test(n.text)) ||
          (ts.isJsxAttribute(n.parent) && n.parent.name.getText() !== "className"))
      )
        continue;
      const problem = utilityError(word, component, direct);
      if (problem) report(n, problem + " · " + word);
    }
    if (direct) seen.add(n);
  }
  function classes(n?: ts.Expression) {
    if (!n) return;
    if (ts.isStringLiteralLike(n)) return text(n, true);
    if (ts.isArrayLiteralExpression(n)) return n.elements.forEach(classes);
    if (ts.isParenthesizedExpression(n) || ts.isAsExpression(n)) return classes(n.expression);
    if (ts.isConditionalExpression(n)) {
      classes(n.whenTrue);
      classes(n.whenFalse);
      return;
    }
    if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken)
      return classes(n.right);
    if (ts.isCallExpression(n) && trustedCalls.has(n.expression.getText())) return;
    if (
      ts.isCallExpression(n) &&
      ((file.endsWith("/accordion.tsx") && n.expression.getText() === "useRowLayout") ||
        ((file.endsWith("/input.tsx") || file.endsWith("/document-editor.tsx")) &&
          n.expression.getText() === "useTextareaClasses") ||
        (file.endsWith("/avatar.tsx") && n.getText() === "React.useContext(AvatarGroupDefaults)"))
    )
      return;
    if (ts.isObjectLiteralExpression(n)) {
      for (const p of n.properties) {
        if (ts.isPropertyAssignment(p)) classes(p.initializer);
        else report(p, "unverified class map entry");
      }
      return;
    }
    if (ts.isElementAccessExpression(n)) {
      if (file.endsWith("/charts.tsx") && n.getText() === "colors[i]") return;
      return classes(n.expression);
    }
    if (n.kind === ts.SyntaxKind.NullKeyword || n.kind === ts.SyntaxKind.FalseKeyword) return;
    if (ts.isIdentifier(n) || ts.isPropertyAccessExpression(n) || ts.isElementAccessExpression(n)) {
      if (n.getText() === "undefined") return;
      const symbol = checker.getSymbolAtLocation(n);
      const decl = symbol?.valueDeclaration;
      if (
        decl &&
        ts.isVariableDeclaration(decl) &&
        decl.initializer &&
        decl.getSourceFile() === src &&
        !seen.has(decl)
      ) {
        seen.add(decl);
        classes(decl.initializer);
        return;
      }
      if (decl && seen.has(decl)) return;
      if (
        /^(?:className|defaults|contentClassName|wrapperClassName)$/.test(n.getText()) &&
        decl &&
        (ts.isBindingElement(decl) || ts.isParameter(decl))
      )
        return;
      if (n.getText() === "props.className" && file.endsWith("/input.tsx")) return;
      if (file.endsWith("/charts.tsx") && ["d.color", "color"].includes(n.getText())) return;
      if (file.endsWith("/badge.tsx") && n.getText() === "r.extra") return;
      if (file.endsWith("/overlays.tsx") && n.getText() === "color" && decl && ts.isBindingElement(decl)) return;
      if (symbol?.declarations?.some(ts.isImportSpecifier)) return;
      if (
        decl &&
        ts.isParameter(decl) &&
        ["base", "defaults", "className"].includes(n.getText()) &&
        file === "lib/utils.ts"
      )
        return;
    }
    report(n, "unresolved utility expression · " + n.getText().slice(0, 75));
  }
  function visit(n: ts.Node) {
    if (utilityFile && (ts.isPropertyAssignment(n) || ts.isShorthandPropertyAssignment(n))) {
      const key = (ts.isComputedPropertyName(n.name) ? n.name.expression : n.name).getText().replace(/['"]/g, "");
      if (
        ["style", "dangerouslySetInnerHTML", "css", "sx", "cssText"].includes(key) &&
        !(
          key === "style" &&
          ts.isPropertyAssignment(n) &&
          ts.isStringLiteral(n.initializer) &&
          n.initializer.text === "percent"
        )
      )
        report(n, "indirect style field " + key);
      if (ts.isPropertyAssignment(n) && /^(?:class|className)$/.test(key)) classes(n.initializer);
    }
    if (component && ts.isJsxSpreadAttribute(n)) {
      function checkProps(value: ts.Expression) {
        if (ts.isParenthesizedExpression(value)) return checkProps(value.expression);
        if (ts.isConditionalExpression(value)) {
          checkProps(value.whenTrue);
          checkProps(value.whenFalse);
          return;
        }
        if (
          ts.isAsExpression(value) ||
          ts.isTypeAssertionExpression(value) ||
          (ts.isCallExpression(value) &&
            !(
              (file === "components/ui/agenda.tsx" && value.expression.getText() === "gesture") ||
              (file === "components/ui/collections.tsx" && value.expression.getText() === "drop") ||
              (file === "components/ui/charts.tsx" && value.expression.getText() === "anchor")
            ))
        )
          report(value, "unverified component props");
      }
      checkProps(n.expression);
    }
    if (
      utilityFile &&
      ts.isElementAccessExpression(n) &&
      ts.isStringLiteral(n.argumentExpression) &&
      /^(?:style|className|classList|innerHTML|cssText|setAttribute|setProperty)$/.test(n.argumentExpression.text)
    )
      report(n, "computed DOM styling");
    if (
      component &&
      ts.isBinaryExpression(n) &&
      n.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      /\.(?:className|innerHTML|outerHTML)$/.test(n.left.getText())
    )
      report(n, "DOM mutation");
    if (ts.isJsxAttribute(n)) {
      const name = n.name.getText();
      const value = n.initializer && ts.isJsxExpression(n.initializer) ? n.initializer.expression : n.initializer;
      if (
        component &&
        ["stroke", "fill"].includes(name) &&
        value &&
        ts.isStringLiteralLike(value) &&
        !["none", "currentColor", "transparent"].includes(value.text)
      )
        report(n, "literal SVG paint");
      if (component && name === "trackImage" && file !== "components/ui/color-picker.tsx")
        report(n, "track image belongs to the color picker");
      if (name === "style") {
        count++;
        const key = file + "#" + ownerName(n);
        const expressions = renderData[key];
        const index = expressions?.indexOf(value?.getText().trim().replace(/\s+/g, " ") ?? "") ?? -1;
        if (index === -1) report(n, "inline style outside reviewed renderer " + key);
        else expressions.splice(index, 1);
      }
      if (/^(?:class|.*[cC]lassName)$/.test(name)) {
        count++;
        if (component) classes(value as ts.Expression);
      }
      if (/^(?:css|sx|tw|classNames|styles)$/.test(name)) report(n, "unapproved styling prop " + name);
    }
    if (utilityFile && ts.isCallExpression(n)) {
      const callee = n.expression.getText();
      if (["cn", "surfaceClasses"].includes(callee)) n.arguments.forEach(classes);
      if (callee === "cva") {
        classes(n.arguments[0]);
        const options = n.arguments[1];
        if (options && ts.isObjectLiteralExpression(options)) {
          for (const field of options.properties) {
            if (!ts.isPropertyAssignment(field) || ts.isComputedPropertyName(field.name))
              report(field, "unverified variant configuration");
            else if (field.name.getText().replace(/['"]/g, "") === "variants") classes(field.initializer);
          }
        } else if (options) report(options, "unverified variant configuration");
      }
      if (
        callee.endsWith(".animate") &&
        !(
          file === "components/ui/messaging.tsx" &&
          n.getText().replace(/\s+/g, " ") ===
            'el.animate([{ transform: "translateX(-100%)" }, { transform: "translateX(300%)" }], { duration, iterations: Infinity, })'
        )
      )
        report(n, "unapproved imperative motion");
    }
    if (utilityFile && ts.isStringLiteralLike(n)) {
      if (!(ts.isPropertyAssignment(n.parent) && n.parent.name === n)) text(n);
      if (
        /(?:^|[\s:])(?:bg|text|fill|stroke|ring|shadow|rounded|p[xy]?|m[xy]?|gap|duration)-$/.test(n.text) &&
        (ts.isTemplateHead(n) || ts.isBinaryExpression(n.parent))
      )
        report(n, "computed utility");
      if (/(?:^|\s)#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|color-mix)\(/i.test(n.text)) report(n, "raw color");
    }
    if (
      utilityFile &&
      ts.isTemplateExpression(n) &&
      /(?:^|[\s:])(?:bg|text|fill|stroke|ring|shadow|rounded|p[xy]?|m[xy]?|gap|duration)-/.test(n.head.text)
    )
      report(n, "computed utility");
    if (
      ts.isPropertyAccessExpression(n) &&
      !(
        file === "components/studio/theme-provider.tsx" &&
        n.parent.parent.getText() === 'document.documentElement.classList.toggle("dark", config.mode === "dark")'
      ) &&
      /^(?:style|classList|innerHTML|outerHTML|cssText|adoptedStyleSheets)$/.test(n.name.text)
    )
      report(n, "imperative style or HTML access");
    ts.forEachChild(n, visit);
  }
  visit(src);
  return count;
}
export function unusedRenderers() {
  return Object.keys(renderData).filter((key) => renderData[key].length);
}
