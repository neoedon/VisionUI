"use client";

import * as React from "react";
import { marked, type MarkedToken, type Token, type Tokens } from "marked";
import { Checkbox } from "./checkbox";
import { Separator } from "./separator";
import { Table } from "./table";
import { Bold, CircleSmall, Code, Italic, List, Quote } from "lucide-react";
import { useControlState } from "@/lib/control-state";
import { cn } from "@/lib/utils";
import { useComponentClass, useComponentSettings } from "./component-defaults";
import { Button } from "./button";
import { Toolbar, ToggleButton } from "./button-group";
import { CopyButton } from "./copy-button";
import { Textarea } from "./input";
import { Link } from "./navigation";
import { Typography } from "./surface";
import type { DocumentProps } from "./document-editor";

const CodeHighlight = React.lazy(() => import("./code-highlight"));
function CodeBlock({
  code,
  language,
  wrap = true,
  copy = true,
  highlight = true,
}: {
  code: string;
  language?: string;
  wrap?: boolean;
  copy?: boolean;
  highlight?: boolean;
}) {
  const defaults = useComponentClass("Code block");
  const override = useComponentSettings("Code block")?.Text;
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
        <code>
          {highlight && !override && language ? (
            <React.Suspense fallback={code}>
              <CodeHighlight code={code} language={language} />
            </React.Suspense>
          ) : (
            code
          )}
        </code>
      </pre>
    </div>
  );
}

function safeLink(href: string) {
  return /^(https?:\/\/|mailto:|#|\/(?!\/))/i.test(href) && !/[\\\s]/.test(href);
}
type MarkdownParts = {
  code?: React.ComponentType<React.ComponentProps<typeof CodeBlock>>;
  link?: React.ComponentType<React.ComponentProps<typeof Link>>;
  heading?: React.ComponentType<{ level: number; children: React.ReactNode }>;
};

type MarkdownProps = {
  id?: string;
  children: string;
  streaming?: boolean;
  components?: MarkdownParts;
  render?: (source: string) => React.ReactNode;
};

// Keep earlier text nodes in place. An update can contain part of a word or
// several sentences. Only the newly received suffix gets an entrance.
const StreamText = React.memo(function StreamText({ text, active, tail }: { text: string; active: boolean; tail: boolean }) {
  const [seen, setSeen] = React.useState({ text, runs: [text] });
  if (seen.text !== text) {
    const runs = text.startsWith(seen.text) ? [...seen.runs, text.slice(seen.text.length)] : [text];
    setSeen({ text, runs });
  }
  return (
    <>
      {seen.runs.map((run, index) => (
        <span key={index} className={active ? "relative motion-safe:animate-[ds-fade_var(--ds-duration-enter)_ease-out]" : undefined}>
          {run}
          {active && tail && index === seen.runs.length - 1 && (
            <span
              aria-hidden
              data-slot="stream-cursor"
              className="pointer-events-none absolute bottom-0 inline-block max-w-max select-none motion-reduce:hidden motion-safe:transition-transform motion-safe:duration-(--ds-duration-enter) motion-safe:ease-out motion-safe:starting:-translate-x-full rtl:motion-safe:starting:translate-x-full"
            >
              <CircleSmall className="size-(--ds-icon-size) fill-current text-fg-muted [stroke-width:var(--ds-icon-stroke)]" />
            </span>
          )}
        </span>
      ))}
    </>
  );
});

// The lexer supplies data only. Raw HTML is displayed as text and remote images are opt-in links.
function renderToken(token: MarkedToken, components?: MarkdownParts, streaming?: boolean, tail = !!streaming): React.ReactNode {
  const nodes = (tokens: Token[], atEnd = tail) =>
    tokens.map((item, i) => (
      <React.Fragment key={i}>
        {renderToken(item as MarkedToken, components, streaming, atEnd && i === tokens.length - 1)}
      </React.Fragment>
    ));
  const text = (value: string) => streaming === undefined ? value : (
    <StreamText text={value} active={streaming} tail={tail} />
  );
  switch (token.type) {
    case "heading": {
      const Heading = components?.heading;
      return Heading ? (
        <Heading level={token.depth}>{nodes(token.tokens)}</Heading>
      ) : (
        <Typography variant={token.depth === 1 ? "title" : "heading"}>{nodes(token.tokens)}</Typography>
      );
    }
    case "code": {
      const Block = components?.code ?? CodeBlock;
      return <Block language={token.lang} code={token.text} />;
    }
    case "html":
      return token.raw;
    case "text":
      return token.tokens ? nodes(token.tokens) : text(token.text);
    case "escape":
      return text(token.text);
    case "br":
      return <br />;
    case "hr":
      return <Separator decorative={false} />;
    case "codespan":
      return <Typography variant="code">{text(token.text)}</Typography>;
    case "paragraph":
      return <Typography>{nodes(token.tokens)}</Typography>;
    case "em":
      return <em>{nodes(token.tokens)}</em>;
    case "strong":
      return <strong>{nodes(token.tokens)}</strong>;
    case "del":
      return <del>{nodes(token.tokens)}</del>;
    case "blockquote":
      return <blockquote className="text-fg-muted italic">{nodes(token.tokens)}</blockquote>;
    case "list":
      return token.ordered ? (
        <ol start={Number(token.start)} className="list-inside list-decimal">
          {nodes(token.items)}
        </ol>
      ) : (
        <ul className="list-inside list-disc">{nodes(token.items)}</ul>
      );
    case "list_item":
      return token.task && token.tokens[0]?.type === "checkbox" ? (
        <li className="flex min-w-0 items-start gap-(--ds-space-2)">
          <Checkbox disabled aria-label={token.text} checked={token.checked} />
          <div className="min-w-0">{nodes(token.tokens.slice(1))}</div>
        </li>
      ) : (
        <li>{nodes(token.tokens)}</li>
      );
    case "checkbox":
      return (
        <>
          <Checkbox disabled aria-label="Task" checked={token.checked} />{" "}
        </>
      );
    case "table":
      return (
        <Table
          label="Markdown table"
          columns={token.header.map((h, i) => ({
            key: String(i),
            header: h.text,
            cell: ({ cells }: { cells: Tokens.TableCell[] }) => nodes(cells[i]?.tokens ?? [], false),
          }))}
          rows={token.rows.map((cells, i) => ({ cells, id: String(i) }))}
          rowKey={(row) => row.id}
        />
      );
    case "link":
    case "image": {
      if (!safeLink(token.href)) return token.raw;
      const Anchor = components?.link ?? Link;
      return (
        <Anchor href={token.href} title={token.title ?? undefined}>
          {token.type === "link" ? nodes(token.tokens) : token.text || token.href}
        </Anchor>
      );
    }
    default:
      return null;
  }
}

// A streamed suffix can complete a reference definition that changes an earlier link.
const MarkdownBlock = React.memo(
  function MarkdownBlock({
    token,
    components,
    streaming,
  }: {
    token: MarkedToken;
    components?: MarkdownParts;
    streaming?: boolean;
    references: string;
  }) {
    return renderToken(token, components, streaming);
  },
  (a, b) =>
    a.token.type === b.token.type &&
    a.token.raw === b.token.raw &&
    a.streaming === b.streaming &&
    a.references === b.references &&
    a.components === b.components,
);

function Markdown({ children, id, streaming, components, render }: MarkdownProps) {
  const defaults = useComponentClass("Markdown");
  const tokens = React.useMemo(() => (render ? null : marked.lexer(children)), [children, render]);
  const references = JSON.stringify(tokens?.links ?? {});
  return (
    <div
      id={id}
      aria-busy={streaming}
      data-slot="markdown"
      className={cn(
        "grid min-w-0 grid-cols-1 gap-(--ds-space-2) text-body-sm wrap-anywhere",
        // Reserve the cursor's lane even at rest so the last line stays put.
        streaming !== undefined && !render && "[&>:is(p,h3,h4,ol,ul,blockquote)]:pe-(--ds-space-5)",
        defaults,
      )}
    >
      {render
        ? render(children)
        : tokens?.map((t, i) => (
            <MarkdownBlock
              key={i}
              token={t as MarkedToken}
              references={references}
              components={components}
              streaming={streaming && i === tokens.length - 1}
            />
          ))}
    </div>
  );
}

type MarkdownEditorProps = {
  mode?: "markdown";
  disabled?: boolean;
  placeholder?: string;
  maxLength?: number;
  showCount?: boolean;
  commands?: readonly { label: string; icon: React.ElementType; mark: string }[];
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  readOnly?: boolean;
};
const DocumentEditor = React.lazy(() => import("./document-editor"));
function RichTextEditor(props: MarkdownEditorProps | DocumentProps) {
  if (props.mode === "rich")
    return (
      <React.Suspense fallback={<Textarea aria-label={props.label} disabled aria-busy />}>
        <DocumentEditor {...props} />
      </React.Suspense>
    );
  return <MarkdownEditor {...props} />;
}
function MarkdownEditor({
  label,
  value,
  defaultValue = "",
  onValueChange,
  readOnly,
  disabled,
  placeholder,
  maxLength,
  showCount,
  commands,
}: MarkdownEditorProps) {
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
    ...(commands ?? []),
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
    const next = source.slice(0, left) + marked + source.slice(end);
    if (disabled || readOnly || (maxLength !== undefined && next.length > maxLength)) return;
    change(next);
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
                  disabled={disabled}
                  onClick={() => apply(mark)}
                >
                  <Icon />
                </Button>
              ))}
            </Toolbar>
          )}
          <ToggleButton disabled={disabled} pressed={preview} onPressedChange={toggle}>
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
          disabled={disabled}
          placeholder={placeholder}
          maxLength={maxLength}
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
      {showCount && (
        <Typography variant="caption" role="status">
          {source.length}
          {maxLength !== undefined ? " / " + maxLength : ""} characters
        </Typography>
      )}
    </div>
  );
}
export { CodeBlock, Markdown, RichTextEditor, safeLink };
