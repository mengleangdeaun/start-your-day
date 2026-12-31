"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Label } from "@/components/ui/label";
import { FieldNote } from "@/components/shared/form-dialog";
import { MultiSelect } from "@/components/shared/multi-select";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { type Choice, type ChoiceKind, getChoicesAction } from "@/app/actions/choice-actions";

export function useChoices(kind: ChoiceKind) {
  return useQuery<Choice[]>({
    queryKey: ["choices", kind],
    queryFn: async () => {
      const res = await getChoicesAction(kind);
      if (!res.success) throw new Error(res.error);
      return res.data ?? [];
    },
    // Many pages use the same lists, and saving one loads it again
    staleTime: 5 * 60 * 1000,
  });
}

interface FieldProps {
  id: string;
  label: string;
  kind: ChoiceKind;
  hint?: string;
  /** What the item uses already: shown while the list loads, and when it is no longer in the list */
  current?: Choice[];
  /** Offers only a part of the list */
  only?: (choice: Choice) => boolean;
}

interface OneFieldProps extends FieldProps {
  value: number | null;
  onChange: (value: number | null) => void;
  allowClear?: boolean;
  placeholder?: string;
  disabled?: boolean;
  /** What is wrong with it, in place of the hint */
  error?: string;
}

function useOptions(kind: ChoiceKind, current: Choice[] = [], only: FieldProps["only"] = () => true) {
  const { data, error } = useChoices(kind);
  const list = (data ?? []).filter(only);
  const gone = current.filter(({ id }) => !list.some((choice) => choice.id === id));
  return { options: [...gone, ...list].map(({ id, name }) => ({ value: String(id), label: name })), error };
}

function Field({ id, label, hint, error, loadError, children }: Pick<OneFieldProps, "id" | "label" | "hint" | "error"> & {
  loadError: Error | null;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {loadError && (
        <p role="alert" className="text-xs text-destructive">
          {loadError.message}
        </p>
      )}
      <FieldNote id={id} hint={hint} error={error} />
    </div>
  );
}

export function ChoicesField({
  id,
  label,
  kind,
  hint,
  current,
  only,
  value,
  onChange,
}: FieldProps & { value: number[]; onChange: (value: number[]) => void }) {
  const { options, error } = useOptions(kind, current, only);
  return (
    <Field id={id} label={label} hint={hint} loadError={error}>
      <MultiSelect
        id={id}
        options={options}
        value={value.map(String)}
        onChange={(ids) => onChange(ids.map(Number))}
        placeholder={`Choose ${kind}`}
      />
    </Field>
  );
}

export function ChoiceField({
  id,
  label,
  kind,
  hint,
  current,
  only,
  value,
  onChange,
  allowClear,
  placeholder = allowClear ? "None" : "Choose one",
  disabled,
  error,
}: OneFieldProps) {
  const { options, error: loadError } = useOptions(kind, current, only);
  return (
    <Field id={id} label={label} hint={hint} error={error} loadError={loadError}>
      <SearchableSelect
        id={id}
        options={options}
        value={value === null ? "" : String(value)}
        onChange={(chosen) => onChange(chosen ? Number(chosen) : null)}
        placeholder={placeholder}
        allowClear={allowClear}
        disabled={disabled}
        error={Boolean(error)}
        describedBy={hint || error ? `${id}-hint` : undefined}
      />
    </Field>
  );
}
