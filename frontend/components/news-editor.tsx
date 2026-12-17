"use client";
import { useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Heading2,
  Heading3,
  Quote,
  Link2,
  Unlink,
  Undo2,
  Redo2,
  RemoveFormatting,
} from "lucide-react";
import type { Article } from "./admin";

const languages = { th: "ไทย", en: "English", "zh-CN": "中文" };
type Version = { title: string; html: string };
function RichEditor({
  value,
  update,
}: {
  value: string;
  update: (html: string) => void;
}) {
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        link: { openOnClick: false, defaultProtocol: "https", autolink: false },
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-label": "เนื้อหาข่าว",
        "aria-multiline": "true",
        class: "rich-body",
      },
    },
    onUpdate: ({ editor }) => update(editor.isEmpty ? "" : editor.getHTML()),
  });
  if (!editor) return <p role="status">กำลังโหลดเครื่องมือ…</p>;
  const chain = () => editor.chain().focus();
  function link() {
    const href = window.prompt(
      "URL (https:// หรือ mailto:)",
      editor?.getAttributes("link").href || "https://",
    );
    if (!href) return;
    if (!/^(https?:\/\/|mailto:)\S+$/i.test(href)) {
      window.alert("โปรดระบุ URL ที่ถูกต้อง");
      return;
    }
    chain().extendMarkRange("link").setLink({ href }).run();
  }
  const actions = [
    [
      "หัวข้อใหญ่",
      Heading2,
      () => chain().toggleHeading({ level: 2 }).run(),
      editor.isActive("heading", { level: 2 }),
    ],
    [
      "หัวข้อย่อย",
      Heading3,
      () => chain().toggleHeading({ level: 3 }).run(),
      editor.isActive("heading", { level: 3 }),
    ],
    ["ตัวหนา", Bold, () => chain().toggleBold().run(), editor.isActive("bold")],
    [
      "ตัวเอียง",
      Italic,
      () => chain().toggleItalic().run(),
      editor.isActive("italic"),
    ],
    [
      "ขีดเส้นใต้",
      Underline,
      () => chain().toggleUnderline().run(),
      editor.isActive("underline"),
    ],
    [
      "รายการ",
      List,
      () => chain().toggleBulletList().run(),
      editor.isActive("bulletList"),
    ],
    [
      "ลำดับเลข",
      ListOrdered,
      () => chain().toggleOrderedList().run(),
      editor.isActive("orderedList"),
    ],
    [
      "อ้างอิง",
      Quote,
      () => chain().toggleBlockquote().run(),
      editor.isActive("blockquote"),
    ],
    ["ใส่ลิงก์", Link2, link, editor.isActive("link")],
    ["นำลิงก์ออก", Unlink, () => chain().unsetLink().run()],
    [
      "ล้างรูปแบบ",
      RemoveFormatting,
      () => chain().unsetAllMarks().clearNodes().run(),
    ],
    ["เลิกทำ", Undo2, () => chain().undo().run()],
    ["ทำซ้ำ", Redo2, () => chain().redo().run()],
  ] as const;
  return (
    <div className="rich-box">
      <div className="rich-tools" role="group" aria-label="จัดรูปแบบข้อความ">
        {actions.map(([name, Icon, run, active]) => (
          <button
            type="button"
            key={name}
            title={name}
            aria-label={name}
            aria-pressed={active}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              editor.view.focus();
              run();
            }}
          >
            <Icon size={17} />
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
export default function NewsEditor({ article }: { article?: Article }) {
  const [versions, setVersions] = useState<Record<string, Version>>(() => {
    if (article?.versions && Object.keys(article.versions).length)
      return article.versions;
    if (!article) return {};
    const escaped = article.body
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll("\n", "<br>");
    return { th: { title: article.title, html: "<p>" + escaped + "</p>" } };
  });
  const [lang, setLang] = useState(Object.keys(versions)[0] || "th");
  const value = versions[lang] || { title: "", html: "" };
  function change(part: Partial<Version>) {
    setVersions((prev) => ({
      ...prev,
      [lang]: { ...(prev[lang] ?? { title: "", html: "" }), ...part },
    }));
  }
  return (
    <div className="versions">
      <div className="lang-tabs">
        {Object.entries(languages).map(([code, label]) => (
          <button
            type="button"
            key={code}
            onClick={() => setLang(code)}
            aria-pressed={lang === code}
          >
            {label}
            {versions[code]?.title && versions[code]?.html ? " ✓" : ""}
          </button>
        ))}
      </div>
      <small>กรอกอย่างน้อยหนึ่งภาษา แต่ละภาษาต้องมีทั้งหัวข้อและเนื้อหา</small>
      {Object.keys(languages).map((code) => (
        <div hidden key={code}>
          <input
            type="hidden"
            name={"versions[" + code + "][title]"}
            value={versions[code]?.title || ""}
          />
          <input
            type="hidden"
            name={"versions[" + code + "][html]"}
            value={versions[code]?.html || ""}
          />
        </div>
      ))}
      <label>
        หัวข้อข่าว
        <input
          lang={lang}
          value={value.title}
          maxLength={300}
          onChange={(e) => change({ title: e.target.value })}
        />
      </label>
      <strong>เนื้อหาข่าว</strong>
      <RichEditor
        key={lang}
        value={value.html}
        update={(html) => change({ html })}
      />
    </div>
  );
}
