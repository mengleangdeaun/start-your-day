import React from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface DeleteModalProps {
  /** Controls the open state of the modal */
  open: boolean;
  /** Callback when the modal open state changes */
  onOpenChange: (open: boolean) => void;
  /** Function to execute when the delete button is clicked */
  onConfirm: () => void;
  /** Whether the deletion is currently processing (shows spinner, disables buttons) */
  isDeleting?: boolean;
  /** Optional: The title of the modal. Defaults to "Confirm deletion" */
  title?: string;
  /** Optional: The name of the item being deleted (used to auto-generate a description) */
  itemName?: string;
  /** Optional: A completely custom description. Overrides the auto-generated one. */
  description?: React.ReactNode;
  /** Optional: Text for the confirm button. Defaults to "Delete" */
  confirmText?: string;
  /** Optional: Text for the button that closes the modal. Defaults to "Cancel" */
  closeText?: string;
}

export function DeleteModal({
  open,
  onOpenChange,
  onConfirm,
  isDeleting = false,
  title = "Confirm deletion",
  itemName,
  description,
  confirmText = "Delete",
  closeText = "Cancel",
}: DeleteModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription render={<div />}>
            {description ? (
              description
            ) : (
              <>
                Are you sure you want to delete{" "}
                {itemName ? (
                  <strong className="text-foreground">"{itemName}"</strong>
                ) : (
                  "this item"
                )}
                ? This action cannot be undone.
              </>
            )}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
          >
            {closeText}
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting && <Loader2 className="animate-spin" />}
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}