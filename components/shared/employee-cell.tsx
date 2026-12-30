import Link from "next/link";
import { TableCell } from "@/components/ui/table";
import { EmployeeAvatar } from "@/components/shared/employee-avatar";

export function EmployeeCell({
  employee,
  href,
}: {
  employee?: { full_name: string; employee_id?: string | null; profile_image_url?: string | null } | null;
  /** Makes the name a link */
  href?: string;
}) {
  const name = employee?.full_name || "Unknown employee";
  return (
    <TableCell className="max-w-72">
      <div className="flex items-center gap-2.5">
        <EmployeeAvatar name={employee?.full_name} src={employee?.profile_image_url} />
        <div className="min-w-0">
          <div className="truncate font-medium" title={employee?.full_name}>
            {href ? (
              <Link href={href} className="underline-offset-4 hover:underline">
                {name}
              </Link>
            ) : (
              name
            )}
          </div>
          <div className="truncate text-xs text-muted-foreground">{employee?.employee_id}</div>
        </div>
      </div>
    </TableCell>
  );
}
