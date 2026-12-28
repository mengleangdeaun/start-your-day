"use client"

import * as React from "react"
import { Drawer as DialogPrimitive } from "@base-ui/react/drawer"

import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { XIcon } from "lucide-react"

/**
 * A centred window from 768px, and a sheet from the bottom that can be dragged closed below it.
 * Both are the same elements, so turning the phone keeps what was typed. A form inside needs
 * `data-base-ui-swipe-ignore`, so that only the handle and the title drag the sheet.
 */
function Dialog({ ...props }: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 bg-scrim",
        "md:duration-200 md:data-open:animate-in md:data-open:fade-in-0 md:data-closed:animate-out md:data-closed:fade-out-0",
        // As long as the sheet's own movement: a shorter fade would end first and turn dark again
        "max-md:opacity-[calc(1-var(--drawer-swipe-progress))] max-md:transition-opacity max-md:duration-[450ms] max-md:ease-[cubic-bezier(0.32,0.72,0,1)] max-md:data-swiping:duration-0 max-md:data-starting-style:opacity-0 max-md:data-ending-style:opacity-0 max-md:data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)]",
        className
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean
}) {
  const isMobile = useIsMobile()
  const popupRef = React.useRef<HTMLDivElement>(null)

  return (
    <DialogPrimitive.VirtualKeyboardProvider>
      <DialogPortal>
        {/* A window over another window dims it on phones, where both are as wide as the screen */}
        <DialogOverlay forceRender={isMobile} />
        <DialogPrimitive.Viewport
          data-slot="dialog-viewport"
          className="fixed inset-0 z-50 flex items-end justify-center max-md:pb-[var(--drawer-keyboard-inset,0px)] md:items-center"
        >
          <DialogPrimitive.Popup
            ref={popupRef}
            data-slot="dialog-content"
            data-base-ui-swipe-ignore={isMobile ? undefined : ""}
            // On touch, going straight to the first field would open the keyboard
            initialFocus={(type) =>
              isMobile || type === "touch" ? popupRef.current : true
            }
            className={cn(
              "relative grid w-full max-w-[calc(100%-2rem)] gap-4 bg-popover p-5 text-sm text-popover-foreground outline-none sm:max-w-md",
              "md:rounded-2xl md:shadow-lg md:duration-120 md:data-open:animate-in md:data-open:fade-in-0 md:data-open:zoom-in-98 md:data-closed:animate-out md:data-closed:fade-out-0",
              // The shadow fills the gap under the sheet when it is pulled up
              "max-md:max-h-[calc(100%-2rem)] max-md:max-w-none! max-md:overflow-y-auto max-md:overscroll-contain max-md:rounded-t-2xl max-md:shadow-[0_3rem_0_var(--popover)]",
              "max-md:[transform:translateY(var(--drawer-swipe-movement-y))] max-md:transition-transform max-md:duration-[450ms] max-md:ease-[cubic-bezier(0.32,0.72,0,1)] max-md:data-starting-style:[transform:translateY(100%)] max-md:data-ending-style:[transform:translateY(100%)] max-md:data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)]",
              className
            )}
            {...props}
          >
            <div
              aria-hidden
              className="absolute top-0 left-1/2 flex h-5 w-24 -translate-x-1/2 justify-center pt-2 md:hidden"
            >
              <div className="h-1 w-10 rounded-full bg-input" />
            </div>
            {/* Content lets a mouse select text instead of dragging the sheet */}
            <DialogPrimitive.Content className="contents">
              {children}
            </DialogPrimitive.Content>
            {showCloseButton && (
              <DialogPrimitive.Close
                data-slot="dialog-close"
                render={
                  <Button
                    variant="ghost"
                    className="absolute top-3 right-3 text-muted-foreground"
                    size="icon-sm"
                  />
                }
              >
                <XIcon
                />
                <span className="sr-only">Close</span>
              </DialogPrimitive.Close>
            )}
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPortal>
    </DialogPrimitive.VirtualKeyboardProvider>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-1 text-left", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="outline" />}>
          Close
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-lg font-semibold", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
