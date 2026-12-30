"use client";

import { useChoices } from "@/components/shared/choice-field";
import { SearchableSelect } from "@/components/shared/searchable-select";

interface ChoiceFilterProps {
  kind: "branches" | "departments" | "designations";
  value: string;
  onChange: (value: string) => void;
}

/** Always there, also while the list loads: a field that appears later moves the others under the mouse. */
export function ChoiceFilter({ kind, value, onChange }: ChoiceFilterProps) {
  const { data, error } = useChoices(kind);
  return (
    <div className="w-44">
      <SearchableSelect
        options={
          data
            ? [{ value: "", label: `All ${kind}` }, ...data.map(({ id, name }) => ({ value: String(id), label: name }))]
            : []
        }
        emptyMessage={error ? error.message : data ? undefined : "Loading..."}
        value={value}
        onChange={onChange}
        placeholder={`All ${kind}`}
      />
    </div>
  );
}
