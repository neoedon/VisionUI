import * as React from "react";
import { common, createLowlight } from "lowlight";

const highlighter = createLowlight(common);
type SyntaxNode = ReturnType<typeof highlighter.highlight>["children"][number];

// Only carry text and a known token category across the highlighting boundary.
function render(node: SyntaxNode, key: number): React.ReactNode {
  if (node.type === "text") return node.value;
  if (node.type !== "element") return null;
  const kind = String(node.properties.className ?? "").split(",")[0];
  const tone =
    kind === "hljs-comment"
      ? "text-fg-muted italic"
      : ["hljs-keyword", "hljs-built_in", "hljs-selector-tag", "hljs-tag"].includes(kind)
        ? "text-highlight-fg"
        : ["hljs-string", "hljs-attr", "hljs-regexp"].includes(kind)
          ? "text-success-fg"
          : ["hljs-number", "hljs-literal", "hljs-type", "hljs-title"].includes(kind)
            ? "text-info-fg"
            : undefined;
  return (
    <span key={key} className={tone}>
      {node.children.map(render)}
    </span>
  );
}

export default React.memo(function CodeHighlight({ code, language }: { code: string; language: string }) {
  const name = language.trim().toLowerCase().split(/\s/)[0];
  if (!highlighter.registered(name)) return code;
  try {
    return highlighter.highlight(name, code).children.map(render);
  } catch {
    return code;
  }
});
