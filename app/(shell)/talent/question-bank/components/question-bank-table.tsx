import React from "react";
import { Database } from "lucide-react";
import { ActionButton } from "@/components/shared/action-button";
import { TableLoading } from "@/components/shared/table-loading";
import { TableEmpty } from "@/components/shared/table-empty";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  stickyActionsClass,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { DifficultyBadge } from "../../components/difficulty-badge";
import { BankQuestion, questionTypeLabels } from "../../types/quiz";

interface QuestionBankTableProps {
  questions: BankQuestion[];
  isLoading: boolean;
  isFetching?: boolean;
  canManage: boolean;
  onEdit: (q: BankQuestion) => void;
  onDelete: (q: BankQuestion) => void;
}

export function QuestionBankTable({
  questions,
  isLoading,
  isFetching,
  canManage,
  onEdit,
  onDelete,
}: QuestionBankTableProps) {
  if (isLoading && questions.length === 0) {
    return <TableLoading columns={canManage ? 6 : 5} rows={6} />;
  }

  if (questions.length === 0) {
    return (
      <TableEmpty
        icon={Database}
        title="No questions found"
        description="Questions you add here can be used in any quiz."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Question</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Category & tags</TableHead>
          <TableHead>Difficulty</TableHead>
          <TableHead className="text-right">Points</TableHead>
          {canManage && (
            <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
          )}
        </TableRow>
      </TableHeader>
      <TableBody>
        {questions.map((q) => (
          <TableRow key={q.id} className={cn("tabular-nums", isFetching && "opacity-70")}>
            <TableCell className="min-w-64 max-w-md whitespace-normal">
              <div className="line-clamp-2 font-medium" title={q.question_text}>
                {q.question_text}
              </div>
            </TableCell>
            <TableCell>
              <div>{questionTypeLabels[q.question_type] ?? q.question_type}</div>
              {q.question_type !== "text" && (
                <div className="text-xs text-muted-foreground">
                  {q.options?.length || 0} options
                </div>
              )}
            </TableCell>
            <TableCell className="max-w-60 whitespace-normal">
              <div>{q.category || "—"}</div>
              {!!q.tags?.length && (
                <div className="mt-1 flex flex-wrap gap-1">
                  {q.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </TableCell>
            <TableCell>
              <DifficultyBadge difficulty={q.difficulty} />
            </TableCell>
            <TableCell className="text-right">{q.points}</TableCell>
            {canManage && (
              <TableCell className={stickyActionsClass}>
                <div className="flex items-center justify-end gap-1">
                  <ActionButton
                    actionType="edit"
                    tooltip="Edit question"
                    onClick={() => onEdit(q)}
                  />
                  <ActionButton
                    actionType="delete"
                    tooltip="Delete question"
                    onClick={() => onDelete(q)}
                  />
                </div>
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
