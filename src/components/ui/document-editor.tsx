"use client";

import * as React from "react";
import { EditorContent, useEditor, type Editor, type JSONContent, type Extensions } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import { StarterKit } from "@tiptap/starter-kit";
import { CharacterCount, Placeholder } from "@tiptap/extensions";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Undo,
  Redo,
  Heading2,
  Quote,
  List,
  ListOrdered,
  Code,
  RemoveFormatting,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Toolbar } from "./button-group";
import { useComponentClass } from "./component-defaults";
import { useTextareaClasses } from "./input";
import { Typography } from "./surface";

// BubbleMenu dispatches a transaction whenever its portal destination changes.
const menuHost = () => document.body;

export type DocumentProps = {
  mode: "rich";
  label: string;
  value?: JSONContent;
  defaultValue?: JSONContent;
  onValueChange?: (content: JSONContent) => void;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  maxLength?: number;
  showCount?: boolean;
  selectionMenu?: boolean;
  extensions?: Extensions;
  toolbar?: (editor: Editor) => React.ReactNode;
};
function Formatting({
  editor,
  selection = false,
  disabled,
}: {
  editor: Editor;
  selection?: boolean;
  disabled?: boolean;
}) {
  const buttons = [
    { key: "bold", label: "Bold", Icon: Bold, apply: () => editor.chain().focus().toggleBold().run() },
    { key: "italic", label: "Italic", Icon: Italic, apply: () => editor.chain().focus().toggleItalic().run() },
    {
      key: "underline",
      label: "Underline",
      Icon: Underline,
      apply: () => editor.chain().focus().toggleUnderline().run(),
    },
    {
      key: "strike",
      label: "Strikethrough",
      Icon: Strikethrough,
      apply: () => editor.chain().focus().toggleStrike().run(),
    },
    { key: "code", label: "Inline code", Icon: Code, apply: () => editor.chain().focus().toggleCode().run() },
    ...(selection
      ? []
      : [
          {
            key: "heading",
            label: "Heading",
            Icon: Heading2,
            apply: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
          },
          {
            key: "bulletList",
            label: "Bullet list",
            Icon: List,
            apply: () => editor.chain().focus().toggleBulletList().run(),
          },
          {
            key: "orderedList",
            label: "Numbered list",
            Icon: ListOrdered,
            apply: () => editor.chain().focus().toggleOrderedList().run(),
          },
          {
            key: "blockquote",
            label: "Quote",
            Icon: Quote,
            apply: () => editor.chain().focus().toggleBlockquote().run(),
          },
        ]),
    {
      key: "",
      label: "Clear formatting",
      Icon: RemoveFormatting,
      apply: () => editor.chain().focus().unsetAllMarks().clearNodes().run(),
    },
    ...(selection
      ? []
      : [
          { key: "", label: "Undo edit", Icon: Undo, apply: () => editor.chain().focus().undo().run() },
          { key: "", label: "Redo edit", Icon: Redo, apply: () => editor.chain().focus().redo().run() },
        ]),
  ];
  return (
    <Toolbar
      aria-label={selection ? "Selection tools" : "Document tools"}
      className={cn(selection && "bg-floating shadow-menu")}
    >
      {buttons.map(({ key, label, Icon, apply }) => (
        <Button
          key={label}
          type="button"
          aria-label={label}
          tooltip={label}
          iconOnly
          disabled={disabled}
          size="small"
          variant="neutral"
          mode={key && editor.isActive(key) ? "outline" : "ghost"}
          aria-pressed={key ? editor.isActive(key) : undefined}
          onMouseDown={(e) => e.preventDefault()}
          onClick={apply}
        >
          <Icon />
        </Button>
      ))}
    </Toolbar>
  );
}

export default function DocumentEditor({
  label,
  value,
  defaultValue,
  onValueChange,
  disabled,
  readOnly,
  placeholder,
  maxLength,
  showCount,
  selectionMenu = true,
  toolbar,
  extensions,
}: DocumentProps) {
  const defaults = useComponentClass("Rich text editor");
  const editable = !disabled && !readOnly;
  const field = useTextareaClasses({
    disabled,
    className:
      "wrap-anywhere whitespace-pre-wrap [&_ul]:list-inside [&_ul]:list-disc [&_ol]:list-inside [&_ol]:list-decimal [&_li>p]:inline [&_h2]:text-heading-5 [&_blockquote]:text-fg-muted [&_blockquote]:italic [&_code]:font-mono [&_.is-editor-empty:first-child]:before:pointer-events-none [&_.is-editor-empty:first-child]:before:float-left [&_.is-editor-empty:first-child]:before:h-0 [&_.is-editor-empty:first-child]:before:text-fg-subtle [&_.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
  });
  const editor = useEditor(
    {
      immediatelyRender: false,
      injectCSS: false,
      shouldRerenderOnTransaction: true,
      extensions: [
        StarterKit.configure({ link: false, heading: { levels: [2] } }),
        CharacterCount.configure({ limit: maxLength }),
        Placeholder.configure({ placeholder: placeholder ?? "" }),
        ...(extensions ?? []),
      ],
      content: value ?? defaultValue ?? { type: "doc", content: [{ type: "paragraph" }] },
      editable,
      editorProps: {
        attributes: {
          "aria-label": label,
          role: "textbox",
          "aria-multiline": "true",
          "aria-readonly": String(!!readOnly),
          "aria-disabled": String(!!disabled),
          class: field,
        },
      },
      onUpdate: ({ editor }) => onValueChange?.(editor.getJSON()),
    },
    [maxLength, placeholder, extensions],
  );
  React.useEffect(() => {
    if (editor && !editor.isDestroyed && editor.isEditable !== editable) editor.setEditable(editable, false);
  }, [editor, editable]);
  React.useEffect(() => {
    if (editor && !editor.isDestroyed && value && JSON.stringify(editor.getJSON()) !== JSON.stringify(value))
      editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);
  return (
    <div data-slot="rich-text-editor" className={cn("grid min-w-0 grid-cols-1 gap-(--ds-space-2)", defaults)}>
      {editor && !readOnly && (toolbar ? toolbar(editor) : <Formatting editor={editor} disabled={disabled} />)}
      <EditorContent editor={editor} />
      {editor && selectionMenu && editable && (
        <BubbleMenu editor={editor} appendTo={menuHost} className="z-50">
          <Formatting editor={editor} selection />
        </BubbleMenu>
      )}
      {editor && showCount && (
        <Typography variant="caption" role="status">
          {editor.storage.characterCount.characters()}
          {maxLength !== undefined ? " / " + maxLength : ""} characters
        </Typography>
      )}
    </div>
  );
}
