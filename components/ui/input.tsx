import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"
import { controlClass } from "@/components/ui/control"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        controlClass,
        "h-9 w-full px-3 file:mr-3 file:h-full file:border-0 file:bg-transparent file:font-medium pointer-coarse:min-h-11",
        className
      )}
      {...props}
    />
  )
}

export { Input }
