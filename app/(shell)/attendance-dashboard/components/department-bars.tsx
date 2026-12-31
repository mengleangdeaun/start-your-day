import { type NameCount } from "../attendance-dashboard";

export function DepartmentBars({ departments }: { departments: NameCount[] }) {
  const sorted = [...departments].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  return (
    <ul className="space-y-1">
      {sorted.map(({ name, count }) => (
        <li key={name} className="grid min-h-7 grid-cols-[8rem_1fr_2rem] items-center gap-3 sm:grid-cols-[11rem_1fr_2rem]">
          <span className="truncate" title={name}>
            {name}
          </span>
          <span aria-hidden className="h-2 overflow-hidden rounded-sm bg-secondary">
            <span
              className="block h-full rounded-r-sm bg-primary"
              style={{ width: `${(count / sorted[0].count) * 100}%` }}
            />
          </span>
          <span className="text-right font-medium tabular-nums">{count}</span>
        </li>
      ))}
    </ul>
  );
}
