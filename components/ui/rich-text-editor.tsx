"use client"

import dynamic from "next/dynamic"

import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"

export interface RichTextEditorProps {
  /** HTML, the same as the CRM stores. */
  value?: string
  /** Called when someone changes the text, never for just opening it. */
  onChange: (html: string) => void
  onBlur?: () => void
  placeholder?: string
  "aria-labelledby"?: string
  "aria-invalid"?: boolean
}

// The editor is large, so it loads when it is first shown. If that fails, writing still works.
// It only works in the browser, not while the server prepares the page.
const Editor = dynamic(() => import("./rich-text-editor-impl").catch(() => ({ default: PlainEditor })), {
  ssr: false,
  loading: () => <Skeleton className="h-32" />,
})

/** Text box with formatting. */
export function RichTextEditor(props: RichTextEditorProps) {
  return <Editor {...props} />
}

function PlainEditor({ onChange, ...props }: RichTextEditorProps) {
  return <Textarea {...props} onChange={(event) => onChange(event.target.value)} />
}
