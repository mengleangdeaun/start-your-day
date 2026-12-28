"use client"

import { lazy, Suspense } from "react"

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
const Editor = lazy(() => import("./rich-text-editor-impl").catch(() => ({ default: PlainEditor })))

/** Text box with formatting. */
export function RichTextEditor(props: RichTextEditorProps) {
  return (
    <Suspense fallback={<Skeleton className="h-32" />}>
      <Editor {...props} />
    </Suspense>
  )
}

function PlainEditor({ onChange, ...props }: RichTextEditorProps) {
  return <Textarea {...props} onChange={(event) => onChange(event.target.value)} />
}
