import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface EmployeeAvatarProps {
  name?: string;
  src?: string | null;
  size?: "default" | "lg";
}

/** Decorative: the employee's name is always written next to it. */
export function EmployeeAvatar({ name = "", src, size }: EmployeeAvatarProps) {
  const initials = name.split(" ", 2).map((part) => part.charAt(0)).join("").toUpperCase();

  return (
    <Avatar size={size}>
      <AvatarImage src={src || undefined} alt="" />
      <AvatarFallback className="text-xs">{initials || "?"}</AvatarFallback>
    </Avatar>
  );
}
