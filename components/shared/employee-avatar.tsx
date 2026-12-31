import { UserRound } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface EmployeeAvatarProps {
  name?: string;
  src?: string | null;
  size?: "default" | "lg" | "xl";
}

/** Decorative: the employee's name is always written next to it. */
export function EmployeeAvatar({ name = "", src, size }: EmployeeAvatarProps) {
  const initials = name.split(" ", 2).map((part) => part.charAt(0)).join("").toUpperCase();

  return (
    <Avatar {...(size === "xl" ? { className: "size-18" } : { size })}>
      <AvatarImage src={src || undefined} alt="" />
      <AvatarFallback className={size === "xl" ? "text-xl" : "text-xs"}>
        {initials || (size === "xl" ? <UserRound className="size-8" /> : "?")}
      </AvatarFallback>
    </Avatar>
  );
}
