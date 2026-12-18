"use client";

import * as React from "react";
import { Bold, Code, Italic, List, Quote } from "lucide-react";
import { useControlState } from "@/lib/control-state";
import { cn } from "@/lib/utils";
import { useComponentClass } from "./component-defaults";
import { Button } from "./button";
import { Toolbar, ToggleButton } from "./button-group";
import { CopyButton } from "./copy-button";
import { Textarea } from "./input";
import { Link } from "./navigation";
import { Typography } from "./surface";

function CodeBlock({
  code,
  language,
  wrap = true,
  copy = true,
}: {
  code: string;
  language?: string;
  wrap?: boolean;
  copy?: boolean;
}) {
  const defaults = useComponentClass("Code block");
  return (
    <div data-slot="code-block" className="grid min-w-0 grid-cols-1 gap-(--ds-space-2)">
      {(language || copy) && (
        <div className="flex flex-wrap items-center justify-between gap-(--ds-space-2)">
          {language && <Typography variant="caption">{language}</Typography>}
          {copy && <CopyButton text={code} label="Copy code" variant="neutral" mode="ghost" size="small" />}
        </div>
      )}
      <pre
        className={cn(
          "min-w-0 overflow-auto font-mono text-body-xs text-fg",
          wrap && "whitespace-pre-wrap wrap-anywhere",
          defaults,
        )}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

function safeLink(href: string) {
  return /^(https?:\/\/|mailto:|#|\/(?!\/))/i.test(href) && !/[\\\s]/.test(href);
}
const fence = "```";
function inline(text: string) {
  return text.split(/(\*\*[^*\n]+\*\*|_[^_\n]+_|`[^`\n]+`|\[[^\]\n]+\]\([^()\s]+\))/g).map((part, i) => {
    if (i % 2 === 0) return part;
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("_")) return <em key={i}>{part.slice(1, -1)}</em>;
    if (part.startsWith("`"))
      return (
        <Typography variant="code" key={i}>
          {part.slice(1, -1)}
        </Typography>
      );
    const at = part.indexOf("]("),
      href = part.slice(at + 2, -1);
    return safeLink(href) ? (
      <Link key={i} href={href}>
        {part.slice(1, at)}
      </Link>
    ) : (
      part
    );
  });
}

// Parse a small documented subset into React nodes. Raw markup stays visible as text.
function Markdown({ children }: { children: string }) {
  const defaults = useComponentClass("Markdown");
  const lines = children.replaceAll("\r\n", "\n").split("\n");
  const output: React.ReactNode[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i],
      key = i;
    if (!line.trim()) continue;
    if (line.startsWith(fence)) {
      const block: string[] = [];
      while (++i < lines.length && !lines[i].startsWith(fence)) block.push(lines[i]);
      output.push(<CodeBlock key={key} language={line.slice(3)} code={block.join("\n")} />);
      continue;
    }
    if (/^[-*] /.test(line)) {
      const list = [line];
      while (/^[-*] /.test(lines[i + 1] ?? "")) list.push(lines[++i]);
      output.push(
        <ul key={key} className="list-inside list-disc">
          {list.map((s, j) => (
            <li key={j}>{inline(s.slice(2))}</li>
          ))}
        </ul>,
      );
      continue;
    }
    if (/^#{1,3} /.test(line))
      output.push(
        <Typography key={i} variant={line.startsWith("# ") ? "title" : "heading"}>
          {inline(line.replace(/^#+ /, ""))}
        </Typography>,
      );
    else if (line.startsWith("> "))
      output.push(
        <blockquote className="text-fg-muted italic" key={i}>
          {inline(line.slice(2))}
        </blockquote>,
      );
    else output.push(<Typography key={i}>{inline(line)}</Typography>);
  }
  return (
    <div
      data-slot="markdown"
      className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-2) text-body-sm wrap-anywhere", defaults)}
    >
      {output}
    </div>
  );
}

function RichTextEditor({
  label,
  value,
  defaultValue = "",
  onValueChange,
  readOnly,
}: {
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  readOnly?: boolean;
}) {
  const defaults = useComponentClass("Rich text editor");
  const [source, change] = useControlState(value, defaultValue, onValueChange);
  const [preview, toggle] = React.useState(false);
  const ref = React.useRef<HTMLTextAreaElement>(null);
  const formats = [
    { label: "Bold", icon: Bold, mark: "**" },
    { label: "Italic", icon: Italic, mark: "_" },
    { label: "Inline code", icon: Code, mark: "`" },
    { label: "Bullet list", icon: List, mark: "- " },
    { label: "Quote", icon: Quote, mark: "> " },
  ];
  function apply(mark: string) {
    const field = ref.current;
    if (!field) return;
    const start = field.selectionStart,
      end = field.selectionEnd;
    const prefix = mark.endsWith(" "),
      left = prefix ? source.lastIndexOf("\n", start - 1) + 1 : start;
    const selected = source.slice(left, end);
    const marked = prefix
      ? selected
          .split("\n")
          .map((s) => mark + s)
          .join("\n")
      : mark + selected + mark;
    change(source.slice(0, left) + marked + source.slice(end));
    requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(left + mark.length, left + marked.length - (prefix ? 0 : mark.length));
    });
  }
  return (
    <div data-slot="rich-text-editor" className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-2)", defaults)}>
      {!readOnly && (
        <>
          {!preview && (
            <Toolbar aria-label="Formatting">
              {formats.map(({ label, icon: Icon, mark }) => (
                <Button
                  type="button"
                  size="small"
                  iconOnly
                  key={label}
                  variant="neutral"
                  mode="ghost"
                  aria-label={label}
                  tooltip={label}
                  onClick={() => apply(mark)}
                >
                  <Icon />
                </Button>
              ))}
            </Toolbar>
          )}
          <ToggleButton pressed={preview} onPressedChange={toggle}>
            {preview ? "Edit" : "Preview"}
          </ToggleButton>
        </>
      )}
      {preview || readOnly ? (
        <Markdown>{source}</Markdown>
      ) : (
        <Textarea
          ref={ref}
          aria-label={label}
          value={source}
          onChange={(e) => change(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || !(e.ctrlKey || e.metaKey)) return;
            const k = e.key.toLowerCase();
            if (k === "b" || k === "i") {
              e.preventDefault();
              apply(k === "b" ? "**" : "_");
            }
          }}
        />
      )}
    </div>
  );
}
export { CodeBlock, Markdown, RichTextEditor, safeLink };
