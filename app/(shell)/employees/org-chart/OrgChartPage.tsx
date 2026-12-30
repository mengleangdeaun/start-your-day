"use client";

import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronRight, Network, RefreshCcw } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/hooks/use-auth";
import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { cn } from "@/lib/utils";
import { PageHeaderComposed } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ActionButton } from "@/components/shared/action-button";
import { EmployeeAvatar } from "@/components/shared/employee-avatar";
import { EmployeeSelect } from "@/components/shared/employee-filter";
import { DialogForm, DialogFormProps, FormDialog } from "@/components/shared/form-dialog";
import { MultiSelect } from "@/components/shared/multi-select";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableFilters } from "@/components/shared/table-filters";
import { TableLoading } from "@/components/shared/table-loading";
import { changeTeamAction, getOrgChartAction } from "@/app/actions/org-chart-actions";

import { Chart, Person, TeamChange, buildChart, findInChart } from "./org-chart";

export default function OrgChartPage() {
  return (
    <PermissionGuard permission={["view_employees", "manage_employees"]}>
      <OrgChartContent />
    </PermissionGuard>
  );
}

const toOptions = (people: Person[]) =>
  people.map(({ id, full_name, employee_id }) => ({
    value: String(id),
    label: [full_name, employee_id].filter(Boolean).join(" · "),
  }));

function OrgChartContent() {
  useBreadcrumbs([{ label: "Home", href: "/" }, { label: "Organization" }, { label: "Org Chart" }]);

  const canManage = useAuth().hasPermission("manage_employees");
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [personId, setPersonId] = useState("");
  // Teams at the top start open, the others closed
  const [toggled, setToggled] = useState<ReadonlySet<number>>(new Set());
  const [selected, setSelected] = useState<{ person: Person; manager: Person | null } | null>(null);
  const [isManagerOpen, setIsManagerOpen] = useState(false);
  const [isTeamOpen, setIsTeamOpen] = useState(false);

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ["org-chart"],
    queryFn: async () => {
      const res = await getOrgChartAction();
      if (!res.success) throw new Error(res.error);
      return res.data!;
    },
  });
  const chart = useMemo(() => buildChart(data ?? []), [data]);
  const found = useMemo(() => findInChart(chart, search, Number(personId)), [chart, search, personId]);
  const shown = (people: Person[]) => (found ? people.filter(({ id }) => found.has(id)) : people);
  const top = shown(chart.top);
  const alone = shown(chart.alone);

  const change = useMutation({
    mutationFn: async (teamChange: TeamChange) => {
      const res = await changeTeamAction(teamChange);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      toast.success("Changes saved");
      setIsManagerOpen(false);
      setIsTeamOpen(false);
      // This page also shows the manager
      queryClient.invalidateQueries({ queryKey: ["employee-setup"] });
    },
    onError: (err) => toast.error(err.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["org-chart"] }),
  });

  const rowProps = {
    chart,
    found,
    toggled,
    onToggle: (id: number) =>
      setToggled((prev) => {
        const next = new Set(prev);
        if (!next.delete(id)) next.add(id);
        return next;
      }),
    onChangeManager: canManage
      ? (person: Person, manager: Person | null) => { setSelected({ person, manager }); setIsManagerOpen(true); }
      : undefined,
    onAddPeople: canManage
      ? (person: Person) => { setSelected({ person, manager: null }); setIsTeamOpen(true); }
      : undefined,
  };

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Org Chart"
        description="Who leads whom. Managers approve the leave of their team."
        actions={
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCcw className={isFetching ? "animate-spin" : undefined} />
            Refresh
          </Button>
        }
      />

      <div className="table-container p-4">
        <TableFilters
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search by name, ID, job or branch..."
          hasActiveFilters={Boolean(search || personId)}
          onClearFilters={() => { setSearch(""); setPersonId(""); }}
        >
          <EmployeeSelect options={toOptions(chart.people)} value={personId} onChange={setPersonId} />
        </TableFilters>

        {error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : isLoading ? (
          <TableLoading columns={2} rows={8} />
        ) : top.length + alone.length === 0 ? (
          <TableEmpty icon={Network} title="No employees found" />
        ) : (
          <div className={cn("space-y-6", isFetching && "opacity-70")}>
            {top.length > 0 && (
              <ul aria-label="Teams">
                {top.map((person) => (
                  <PersonRow key={person.id} person={person} above={[]} {...rowProps} />
                ))}
              </ul>
            )}
            {alone.length > 0 && (
              <section className="space-y-2">
                <h2 className="text-base font-semibold">No manager ({alone.length})</h2>
                <ul>
                  {alone.map((person) => (
                    <PersonRow key={person.id} person={person} above={[]} {...rowProps} />
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>

      <FormDialog
        open={isManagerOpen}
        onOpenChange={setIsManagerOpen}
        title="Change manager"
        description={selected?.person.full_name ?? ""}
      >
        {selected && (
          <ManagerForm
            {...selected}
            people={chart.people}
            onSave={(teamChange) => change.mutate(teamChange)}
            submitLabel="Save changes"
            onCancel={() => setIsManagerOpen(false)}
            isSaving={change.isPending}
          />
        )}
      </FormDialog>

      <FormDialog
        open={isTeamOpen}
        onOpenChange={setIsTeamOpen}
        title="Add people"
        description={`To the team of ${selected?.person.full_name ?? ""}`}
      >
        {selected && (
          <TeamForm
            manager={selected.person}
            chart={chart}
            onSave={(teamChange) => change.mutate(teamChange)}
            submitLabel="Add people"
            onCancel={() => setIsTeamOpen(false)}
            isSaving={change.isPending}
          />
        )}
      </FormDialog>
    </div>
  );
}

function PersonRow({
  person,
  above,
  ...rowProps
}: {
  person: Person;
  /** From the top down to the manager of this row */
  above: Person[];
  chart: Chart;
  found: Set<number> | null;
  toggled: ReadonlySet<number>;
  onToggle: (id: number) => void;
  onChangeManager?: (person: Person, manager: Person | null) => void;
  onAddPeople?: (person: Person) => void;
}) {
  const { chart, found, toggled, onToggle, onChangeManager, onAddPeople } = rowProps;
  const manager = above.at(-1) ?? null;
  const path = [...above, person];
  // People who manage each other would go on forever
  const team = (chart.teams.get(person.id) ?? []).filter((member) => !path.includes(member));
  const members = found ? team.filter(({ id }) => found.has(id)) : team;
  const isOpen = found ? members.length > 0 : toggled.has(person.id) !== (above.length === 0);
  const others = chart.managersOf(person).filter((other) => other !== manager);

  return (
    <li>
      <div className="flex min-h-14 items-center gap-1 rounded-lg px-2 sm:gap-2.5 py-1.5 hover:bg-muted">
        {team.length > 0 ? (
          <Button
            variant="ghost"
            size="icon"
            className="size-8 shrink-0"
            aria-expanded={isOpen}
            aria-label={`Team of ${person.full_name}`}
            // A search opens the teams itself
            disabled={Boolean(found)}
            onClick={() => onToggle(person.id)}
          >
            <ChevronRight className={cn("transition-transform", isOpen && "rotate-90")} />
          </Button>
        ) : (
          <span className="size-8 shrink-0 max-sm:hidden" />
        )}
        {/* Phones need the room for the name */}
        <div className="max-sm:hidden">
          <EmployeeAvatar name={person.full_name} src={person.profile_image_url} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2">
            <span className="font-medium wrap-anywhere">{person.full_name}</span>
            {person.is_top_management && <Badge variant="secondary">Top management</Badge>}
            {team.length > 0 && (
              <span className="text-xs text-muted-foreground">
                {team.length} {team.length === 1 ? "person" : "people"}
              </span>
            )}
          </div>
          <div className="text-xs text-muted-foreground wrap-anywhere">
            {[person.employee_id, person.designation, person.branch].filter(Boolean).join(" · ")}
          </div>
          {others.length > 0 && (
            <div className="text-xs text-muted-foreground">
              Also led by {others.map(({ full_name }) => full_name).join(", ")}
            </div>
          )}
        </div>
        {onAddPeople && (
          <ActionButton
            actionType="add-people"
            aria-label={`Add people to the team of ${person.full_name}`}
            onClick={() => onAddPeople(person)}
          />
        )}
        {onChangeManager && (
          <ActionButton
            actionType="edit"
            tooltip="Change manager"
            aria-label={`Change manager of ${person.full_name}`}
            onClick={() => onChangeManager(person, manager)}
          />
        )}
      </div>
      {isOpen && members.length > 0 && (
        <ul className="ml-4 border-l pl-1 sm:ml-6 sm:pl-3">
          {members.map((member) => (
            <PersonRow key={member.id} person={member} above={path} {...rowProps} />
          ))}
        </ul>
      )}
    </li>
  );
}

function ManagerForm({
  person,
  manager,
  people,
  onSave,
  ...formProps
}: DialogFormProps & {
  person: Person;
  manager: Person | null;
  people: Person[];
  onSave: (change: TeamChange) => void;
}) {
  const before = manager ? String(manager.id) : "";
  const [chosen, setChosen] = useState(before);

  return (
    <DialogForm
      {...formProps}
      canSubmit={chosen !== before}
      onSubmit={() =>
        onSave({
          employee_ids: [person.id],
          from_manager_id: manager?.id,
          to_manager_id: chosen ? Number(chosen) : undefined,
        })
      }
    >
      <div className="space-y-1.5">
        <Label htmlFor="org-manager">Manager</Label>
        <SearchableSelect
          id="org-manager"
          options={toOptions(people.filter(({ id }) => id !== person.id))}
          value={chosen}
          onChange={setChosen}
          placeholder="None"
          allowClear
        />
        {manager && (
          <p className="text-xs text-muted-foreground">
            They leave the team of {manager.full_name}. Choose nobody to only take them out.
          </p>
        )}
      </div>
    </DialogForm>
  );
}

function TeamForm({
  manager,
  chart,
  onSave,
  ...formProps
}: DialogFormProps & { manager: Person; chart: Chart; onSave: (change: TeamChange) => void }) {
  const [chosen, setChosen] = useState<string[]>([]);
  const team = chart.teams.get(manager.id) ?? [];

  return (
    <DialogForm
      {...formProps}
      canSubmit={chosen.length > 0}
      onSubmit={() => onSave({ employee_ids: chosen.map(Number), to_manager_id: manager.id })}
    >
      <div className="space-y-1.5">
        <Label htmlFor="org-team">Employees *</Label>
        <MultiSelect
          id="org-team"
          options={toOptions(chart.people.filter((person) => person !== manager && !team.includes(person)))}
          value={chosen}
          onChange={setChosen}
          placeholder="Choose employees"
        />
        <p className="text-xs text-muted-foreground">Those who already have a manager keep that one too.</p>
      </div>
    </DialogForm>
  );
}
