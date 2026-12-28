import * as React from "react"

import { cn } from "@/lib/utils"
import { controlClass } from "@/components/ui/control"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        controlClass,
        "flex field-sizing-content min-h-20 w-full px-3 py-2",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
