"use client";

import { useEffect, useState, useCallback } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

interface LessonEditorProps {
  initialHTML?: string;
  onChange: (html: string) => void;
}

type BlockTypeLabel =
  | "Paragraf"
  | "Heading 1"
  | "Heading 2"
  | "Heading 3"
  | "Quote"
  | "Code";

export default function LessonEditor({
  initialHTML,
  onChange,
}: LessonEditorProps) {
  const [blockType, setBlockType] = useState<BlockTypeLabel>("Paragraf");
  const [blockMenuOpen, setBlockMenuOpen] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        orderedList: {
          keepMarks: true,
          keepAttributes: true,
        },
      }),
    ],
    content: initialHTML || "<p>Tulis materi modul di sini...</p>",
    onUpdate({ editor }) {
      const html = editor.getHTML();
      onChange(html);
    },
    immediatelyRender: false,
  });

  // Sync konten awal
  useEffect(() => {
    if (!editor) return;
    if (!initialHTML) return;
    editor.commands.setContent(initialHTML, false);
  }, [editor, initialHTML]);

  // Helper: tentukan label block type berdasarkan selection
  const computeBlockTypeLabel = useCallback(
    (ed: typeof editor): BlockTypeLabel => {
      if (!ed) return "Paragraf";
      if (ed.isActive("heading", { level: 1 })) return "Heading 1";
      if (ed.isActive("heading", { level: 2 })) return "Heading 2";
      if (ed.isActive("heading", { level: 3 })) return "Heading 3";
      if (ed.isActive("blockquote")) return "Quote";
      if (ed.isActive("codeBlock")) return "Code";
      return "Paragraf";
    },
    []
  );

  // Pantau perubahan selection untuk update label block type
  useEffect(() => {
    if (!editor) return;

    const update = () => {
      setBlockType(computeBlockTypeLabel(editor));
    };

    update(); // initial

    editor.on("selectionUpdate", update);
    editor.on("transaction", update);

    return () => {
      editor.off("selectionUpdate", update);
      editor.off("transaction", update);
    };
  }, [editor, computeBlockTypeLabel]);

  if (!editor) return null;

  const buttonBase =
    "inline-flex h-7 items-center justify-center rounded-md border border-slate-200 bg-white px-2.5 text-[11px] font-medium text-slate-700 transition hover:bg-slate-50 active:bg-slate-100";
  const buttonActive =
    "border-slate-900 bg-slate-900 text-slate-50 hover:bg-slate-900/90";

  const toolbarGroup =
    "inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-1.5 py-1";

  // Action untuk switch block type dari dropdown
  const setBlockTypeFromMenu = (type: BlockTypeLabel) => {
    if (!editor) return;
    const chain = editor.chain().focus();

    switch (type) {
      case "Paragraf":
        chain.setParagraph().run();
        break;
      case "Heading 1":
        chain.toggleHeading({ level: 1 }).run();
        break;
      case "Heading 2":
        chain.toggleHeading({ level: 2 }).run();
        break;
      case "Heading 3":
        chain.toggleHeading({ level: 3 }).run();
        break;
      case "Quote":
        chain.toggleBlockquote().run();
        break;
      case "Code":
        chain.toggleCodeBlock().run();
        break;
    }

    setBlockMenuOpen(false);
  };

  const isEmpty = editor.isEmpty && editor.isEmpty;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/95 shadow-sm">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          {/* Block type dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setBlockMenuOpen((prev) => !prev)}
              className="
                inline-flex h-8 items-center justify-between gap-2 rounded-md 
                border border-slate-200 bg-white px-3 text-[11px] font-medium 
                text-slate-700 shadow-sm transition hover:bg-slate-50
              "
            >
              <span className="flex items-center gap-1">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-slate-900 text-[10px] font-semibold text-slate-50">
                  {blockType.startsWith("Heading")
                    ? blockType.split(" ")[1]
                    : "P"}
                </span>
                <span>{blockType}</span>
              </span>
              <span className="text-[10px] text-slate-500">▾</span>
            </button>

            {blockMenuOpen && (
              <div className="absolute z-20 mt-1 w-40 rounded-xl border border-slate-200 bg-white py-1 text-[11px] shadow-lg">
                {(
                  [
                    "Paragraf",
                    "Heading 1",
                    "Heading 2",
                    "Heading 3",
                    "Quote",
                    "Code",
                  ] as BlockTypeLabel[]
                ).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setBlockTypeFromMenu(opt)}
                    className={`
                      flex w-full items-center gap-2 px-3 py-1.5 text-left 
                      transition hover:bg-slate-50
                      ${
                        opt === blockType
                          ? "bg-slate-900 text-slate-50 hover:bg-slate-900/95"
                          : "text-slate-700"
                      }
                    `}
                  >
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-slate-100 text-[10px] font-semibold text-slate-500">
                      {opt === "Paragraf"
                        ? "P"
                        : opt === "Quote"
                        ? "❝"
                        : opt === "Code"
                        ? "</>"
                        : opt.split(" ")[1]}
                    </span>
                    <span>{opt}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Text styles */}
          <div className={toolbarGroup}>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBold().run()}
              className={`${buttonBase} ${
                editor.isActive("bold") ? buttonActive : ""
              }`}
              title="Bold"
            >
              <span className="text-xs font-semibold">B</span>
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleItalic().run()}
              className={`${buttonBase} ${
                editor.isActive("italic") ? buttonActive : ""
              }`}
              title="Italic"
            >
              <span className="text-xs italic">I</span>
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleStrike().run()}
              className={`${buttonBase} ${
                editor.isActive("strike") ? buttonActive : ""
              }`}
              title="Strikethrough"
            >
              <span className="text-xs line-through">S</span>
            </button>
          </div>

          {/* Lists */}
          <div className={toolbarGroup}>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              className={`${buttonBase} ${
                editor.isActive("bulletList") ? buttonActive : ""
              }`}
              title="Bullet list"
            >
              • List
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              className={`${buttonBase} ${
                editor.isActive("orderedList") ? buttonActive : ""
              }`}
              title="Numbered list"
            >
              1. List
            </button>
          </div>
        </div>

        {/* Undo / Redo */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => editor.chain().focus().undo().run()}
            className={buttonBase}
            title="Undo"
          >
            ↶ Undo
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().redo().run()}
            className={buttonBase}
            title="Redo"
          >
            ↷ Redo
          </button>
        </div>
      </div>

      {/* Area editor */}
      <div
        className="
        relative min-h-[220px] max-h-[520px] overflow-y-auto
        rounded-2xl bg-white px-4 py-3
        text-sm leading-relaxed text-slate-800
        focus-within:outline-none focus-within:ring-2 focus-within:ring-slate-900/10
      "
        onClick={() => editor.chain().focus().run()}
      >
        {isEmpty && (
          <p className="pointer-events-none select-none text-xs text-slate-400">
            Tulis materi modul di sini… gunakan heading, list, dan quote untuk
            merapikan struktur.
          </p>
        )}

        <EditorContent editor={editor} className="tiptap max-w-none" />
      </div>
    </div>
  );
}
