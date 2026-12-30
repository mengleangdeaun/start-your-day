import {
  Trash2,
  Eye,
  EyeOff,
  Info,
  Settings,
  Copy,
  SquarePen,
  Link as LinkIcon,
  MessageSquare,
  Send,
  Mail,
  Megaphone,
  QrCode,
  Smartphone,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export type ActionType =
  | "edit"
  | "delete"
  | "view"
  | "show"
  | "hide"
  | "info"
  | "settings"
  | "copy"
  | "link"
  | "message"
  | "send"
  | "mail"
  | "add-people"
  | "qr"
  | "phone";

interface ActionButtonProps extends React.ComponentProps<typeof Button> {
  actionType: ActionType;
  /** Optional: Overrides the default title/tooltip for the button */
  tooltip?: string;
}

const iconMap: Record<ActionType, React.ElementType> = {
  edit: SquarePen,
  delete: Trash2,
  view: Eye,
  show: Megaphone,
  hide: EyeOff,
  info: Info,
  settings: Settings,
  copy: Copy,
  link: LinkIcon,
  message: MessageSquare,
  send: Send,
  mail: Mail,
  "add-people": UserPlus,
  qr: QrCode,
  phone: Smartphone,
};

const defaultTooltipMap: Record<ActionType, string> = {
  edit: "Edit",
  delete: "Delete",
  view: "View details",
  show: "Show again",
  hide: "Hide",
  info: "Information",
  settings: "Settings",
  copy: "Copy to clipboard",
  link: "Open link",
  message: "Send message",
  send: "Send alert",
  mail: "Send email",
  "add-people": "Add people",
  qr: "QR code",
  phone: "Phone",
};

export function ActionButton({
  actionType,
  tooltip,
  className,
  variant = "ghost",
  size = "icon",
  ...props
}: ActionButtonProps) {
  const Icon = iconMap[actionType];

  // Automatically apply destructive styling for the delete action
  const isDestructive = actionType === "delete";
  const destructiveClasses = isDestructive
    ? "text-destructive hover:text-destructive hover:bg-destructive-soft"
    : "text-muted-foreground hover:text-foreground";

  const tooltipText = tooltip || defaultTooltipMap[actionType];

  return (
    <TooltipProvider delay={200}>
      <Tooltip>
        {/* We use the render prop pattern expected by your Base UI setup */}
        <TooltipTrigger
          render={
            <Button
              variant={variant}
              size={size}
              className={cn("h-8 w-8", destructiveClasses, className)}
              {...props}
            />
          }
        >
          <Icon />
          <span className="sr-only">{tooltipText}</span>
        </TooltipTrigger>
        <TooltipContent side="top" align="center" sideOffset={4}>
          {tooltipText}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}