"use client"

import { useEffect, useRef, useState } from "react"
import { Toolbar } from "@base-ui/react/toolbar"
import type { ChainedCommands, Editor } from "@tiptap/core"
import { Placeholder } from "@tiptap/extensions"
import { EditorContent, useEditor, useEditorState } from "@tiptap/react"
import { StarterKit } from "@tiptap/starter-kit"
import {
  Bold,
  Code,
  Heading,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  type LucideIcon,
  Quote,
  Redo2,
  Strikethrough,
  Undo2,
} from "lucide-react"

import { fromQuillHtml } from "@/lib/quill-html"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { controlClass } from "@/components/ui/control"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import type { RichTextEditorProps } from "@/components/ui/rich-text-editor"

const isSafeLink = (href: string) => /^(https?:\/\/|mailto:)\S/i.test(href)

export default function RichTextEditorImpl({
  value = "",
  onChange,
  onBlur,
  placeholder = "",
  "aria-labelledby": labelledBy,
  "aria-invalid": invalid,
}: RichTextEditorProps) {
  // What the editor holds, to tell a new value from outside from our own change coming back
  const current = useRef(value)

  const editor = useEditor({
    // Only ever loaded in the browser
    immediatelyRender: true,
    extensions: [
      StarterKit.configure({
        // The CRM's editor can't hold these
        codeBlock: false,
        horizontalRule: false,
        trailingNode: false,
        link: { openOnClick: false, defaultProtocol: "https", isAllowedUri: (url) => isSafeLink(url) },
      }),
      Placeholder.configure({ placeholder }),
    ],
    content: fromQuillHtml(value),
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        ...(labelledBy && { "aria-labelledby": labelledBy }),
        ...(invalid && { "aria-invalid": "true" }),
        class: "rich-text min-h-24 px-3 py-2 outline-none pointer-coarse:text-base",
      },
    },
    onUpdate: ({ editor }) => {
      current.current = editor.isEmpty ? "" : editor.getHTML()
      onChange(current.current)
    },
    onBlur: () => onBlur?.(),
  })

  useEffect(() => {
    if (value === current.current) return
    current.current = value
    editor.commands.setContent(fromQuillHtml(value), { emitUpdate: false })
  }, [editor, value])

  return (
    <div
      data-slot="rich-text-editor"
      className={cn(
        controlClass,
        "flex flex-col focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20 has-aria-invalid:border-destructive"
      )}
    >
      <Tools editor={editor} />
      <EditorContent editor={editor} className="max-h-[50dvh] overflow-y-auto overscroll-contain" />
    </div>
  )
}

interface Tool {
  name: string
  label: string
  icon: LucideIcon
  run: (chain: ChainedCommands) => ChainedCommands
}

const TOOLS: Tool[] = [
  { name: "bold", label: "Bold", icon: Bold, run: (c) => c.toggleBold() },
  { name: "italic", label: "Italic", icon: Italic, run: (c) => c.toggleItalic() },
  { name: "strike", label: "Strikethrough", icon: Strikethrough, run: (c) => c.toggleStrike() },
  { name: "heading", label: "Heading", icon: Heading, run: (c) => c.toggleHeading({ level: 2 }) },
  { name: "bulletList", label: "Bulleted list", icon: List, run: (c) => c.toggleBulletList() },
  { name: "orderedList", label: "Numbered list", icon: ListOrdered, run: (c) => c.toggleOrderedList() },
  { name: "blockquote", label: "Quote", icon: Quote, run: (c) => c.toggleBlockquote() },
  { name: "code", label: "Code", icon: Code, run: (c) => c.toggleCode() },
]

function ToolButton({
  label,
  icon: Icon,
  active,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "children"> & { label: string; icon: LucideIcon; active?: boolean }) {
  return (
    <Toolbar.Button
      render={
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={label}
          title={label}
          aria-pressed={active}
          // Keeps the cursor in the text.
          onMouseDown={(event) => event.preventDefault()}
          className="text-muted-foreground aria-pressed:bg-primary-soft aria-pressed:text-primary"
          {...props}
        >
          <Icon />
        </Button>
      }
    />
  )
}

function Tools({ editor }: { editor: Editor }) {
  const { active, canUndo, canRedo } = useEditorState({
    editor,
    selector: ({ editor }) => ({
      active: [...TOOLS.map((tool) => tool.name), "link"].filter((name) => editor.isActive(name)),
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  })

  return (
    <Toolbar.Root aria-label="Formatting" className="flex shrink-0 flex-wrap items-center gap-0.5 border-b p-1">
      {TOOLS.map((tool) => (
        <ToolButton
          key={tool.name}
          label={tool.label}
          icon={tool.icon}
          active={active.includes(tool.name)}
          onClick={() => tool.run(editor.chain().focus()).run()}
        />
      ))}
      <LinkTool editor={editor} active={active.includes("link")} />
      <ToolButton label="Undo" icon={Undo2} disabled={!canUndo} onClick={() => editor.chain().focus().undo().run()} />
      <ToolButton label="Redo" icon={Redo2} disabled={!canRedo} onClick={() => editor.chain().focus().redo().run()} />
    </Toolbar.Root>
  )
}

/** What someone typed as an address, made complete: "example.com" and "dara@example.com" work too. */
function toAddress(typed: string): string | null {
  const text = typed.trim()
  if (!text || /\s/.test(text)) return null
  const address = isSafeLink(text) ? text : `${/^[^\s/@]+@[^\s/@]+$/.test(text) ? "mailto:" : "https://"}${text}`
  return URL.canParse(address) ? address : null
}

function LinkTool({ editor, active }: { editor: Editor; active: boolean }) {
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState("")
  const [wrong, setWrong] = useState(false)

  const save = (event: React.FormEvent) => {
    event.preventDefault()
    // The editor is inside a form of its own.
    event.stopPropagation()
    const href = toAddress(typed)
    if (!href) {
      setWrong(true)
      return
    }
    const chain = editor.chain().focus()
    if (editor.state.selection.empty && !active) {
      chain.insertContent({ type: "text", text: typed.trim(), marks: [{ type: "link", attrs: { href } }] }).run()
    } else {
      chain.extendMarkRange("link").setLink({ href }).run()
    }
    setOpen(false)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setTyped((editor.getAttributes("link").href as string | undefined) ?? "")
        setWrong(false)
        setOpen(next)
      }}
    >
      <PopoverTrigger render={<ToolButton label="Link" icon={LinkIcon} active={active} />} />
      <PopoverContent
        align="start"
        finalFocus={() => editor.view.dom}
        // The toolbar around it moves between its buttons with these keys.
        onKeyDown={(event) => {
          if (event.key !== "Escape" && event.key !== "Tab") event.stopPropagation()
        }}
      >
        <form onSubmit={save} className="flex flex-col gap-3">
          <Field data-invalid={wrong}>
            <FieldLabel htmlFor="link-address">Link address</FieldLabel>
            <Input
              id="link-address"
              inputMode="url"
              autoComplete="off"
              placeholder="https://"
              aria-invalid={wrong}
              value={typed}
              onChange={(event) => {
                setTyped(event.target.value)
                setWrong(false)
              }}
            />
            {wrong && <FieldError>Enter a web or email address.</FieldError>}
          </Field>
          <div className="flex justify-end gap-2">
            {active && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  editor.chain().focus().extendMarkRange("link").unsetLink().run()
                  setOpen(false)
                }}
              >
                Remove link
              </Button>
            )}
            <Button type="submit" size="sm">
              Save link
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  )
}
