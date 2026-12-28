import React from "react";
import { SearchX } from "lucide-react";

interface TableEmptyProps {
  /** Optional: Pass a Lucide icon. Defaults to SearchX */
  icon?: React.ElementType;
  /** Main message to display */
  title: string;
  /** Optional: Secondary descriptive text */
  description?: string;
  /** Optional: A slot to pass a button (e.g., "Clear Filters" or "Create New") */
  action?: React.ReactNode;
}

export function TableEmpty({
  icon: Icon = SearchX,
  title,
  description,
  action,
}: TableEmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <Icon className="mb-3 h-6 w-6 text-subtle-foreground" />
      <h3 className="text-sm font-medium">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground mt-1 max-w-sm">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}