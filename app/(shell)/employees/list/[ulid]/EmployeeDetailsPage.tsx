"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { ClipboardList, Pencil } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmployeeAvatar } from "@/components/shared/employee-avatar";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { TableLoading } from "@/components/shared/table-loading";
import { getEmployeeAction } from "@/app/actions/employee-actions";
import { reportPermissions } from "@/app/(shell)/reports/attendance/report";

import { type EmployeeDetails, employeePermissions, employmentTypes, genders } from "../employees";

const formatDay = (day: string | null) => (day ? format(parseISO(day), "MMM d, yyyy") : "");

const getPanels = (employee: EmployeeDetails): { title: string; facts: [label: string, value: string][] }[] => [
  {
    title: "Job",
    facts: [
      ["Designation", employee.designation],
      ["Department", employee.department],
      ["Branch", employee.branch],
      ["Manager", employee.manager],
      ["Employment type", employmentTypes[employee.employment_type] ?? employee.employment_type],
      ["Joined", formatDay(employee.date_of_joining)],
      ["Working shift", employee.working_shift],
      ["Attendance policy", employee.attendance_policy],
    ],
  },
  {
    title: "Contact",
    facts: [
      ["Phone", employee.phone],
      ["Email", employee.email],
      ["Address", employee.address],
    ],
  },
  {
    title: "Personal",
    facts: [
      ["Gender", genders[employee.gender] ?? employee.gender],
      ["Date of birth", formatDay(employee.date_of_birth)],
    ],
  },
  {
    title: "Emergency contact",
    facts: [
      ["Name", employee.emergency_name],
      ["Relationship", employee.emergency_relationship],
      ["Phone", employee.emergency_phone],
    ],
  },
];

export default function EmployeeDetailsPage({ ulid }: { ulid: string }) {
  return (
    <PermissionGuard permission={employeePermissions}>
      <Details ulid={ulid} />
    </PermissionGuard>
  );
}

function Details({ ulid }: { ulid: string }) {
  const { hasPermission } = useAuth();
  const { data: employee, error } = useQuery({
    queryKey: ["employee", ulid],
    queryFn: async () => {
      const res = await getEmployeeAction(ulid);
      if (!res.success) throw new Error(res.error);
      return res.data!;
    },
  });

  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Employee Records" },
    { label: "Employee List", href: "/employees/list" },
    { label: employee?.full_name ?? "Employee" },
  ]);

  return (
    <div className="flex flex-col gap-4">
      <PageHeaderComposed
        className="mb-2"
        showBack
        title={employee?.full_name ?? "Employee"}
        description={
          employee && (
            <span className="flex items-center gap-2">
              <EmployeeAvatar name={employee.full_name} src={employee.profile_image_url} size="lg" />
              {employee.employee_id}
              <Badge variant={employee.is_active ? "success" : "secondary"}>
                {employee.is_active ? "Active" : "Inactive"}
              </Badge>
            </span>
          )
        }
        actions={
          employee && (
            <>
              {hasPermission([reportPermissions.totals, reportPermissions.events]) && (
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link href={`/reports/attendance/${employee.id}`} />}
                >
                  <ClipboardList />
                  Attendance report
                </Button>
              )}
              {hasPermission("manage_employees") && (
                <Button nativeButton={false} render={<Link href={`/employees/list/${ulid}/edit`} />}>
                  <Pencil />
                  Edit
                </Button>
              )}
            </>
          )
        }
      />

      {error ? (
        <Alert variant="destructive">{error.message}</Alert>
      ) : !employee ? (
        <div className="table-container p-4">
          <TableLoading columns={2} rows={6} />
        </div>
      ) : (
        getPanels(employee).map(({ title, facts }) => (
          <section key={title} aria-label={title} className="space-y-4 rounded-xl bg-card p-4">
            <h2 className="font-semibold">{title}</h2>
            <dl className="grid gap-4 text-sm tabular-nums sm:grid-cols-2 lg:grid-cols-4">
              {facts.map(([label, value]) => (
                <div key={label} className="min-w-0 space-y-0.5">
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="wrap-break-word">{value || "—"}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))
      )}
    </div>
  );
}
