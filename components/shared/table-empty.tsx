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
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center mt-4 border border-dashed bg-muted/10">
      <div className="p-4 bg-muted/30 rounded-full mb-4">
        <Icon className="h-10 w-10 text-muted-foreground/50" />
      </div>
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground mt-1 max-w-sm">
          {description}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}