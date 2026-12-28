import * as React from "react"
import { CircleAlertIcon, InfoIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/** Message inside a page or form. Errors interrupt screen readers; notices wait their turn. */
function Alert({
  className,
  variant = "default",
  children,
  ...props
}: React.ComponentProps<"div"> & { variant?: "default" | "destructive" }) {
  const isError = variant === "destructive"
  const Icon = isError ? CircleAlertIcon : InfoIcon

  return (
    <div
      data-slot="alert"
      role={isError ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-xl px-4 py-3 text-sm",
        isError ? "bg-destructive-soft text-destructive" : "bg-muted text-foreground",
        className
      )}
      {...props}
    >
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  )
}

export { Alert }
