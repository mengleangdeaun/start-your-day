import React from "react";
import { ClipboardList } from "lucide-react";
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
import { Quiz } from "../../types/quiz";

interface QuizTableProps {
  quizzes: Quiz[];
  isLoading: boolean;
  isFetching?: boolean;
  canManage: boolean;
  onConfigure: (quiz: Quiz) => void;
  onEdit: (quiz: Quiz) => void;
  onDelete: (quiz: Quiz) => void;
}

function formatDuration(seconds?: number | null) {
  if (!seconds) return "No limit";
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return [minutes && `${minutes} min`, rest && `${rest} sec`].filter(Boolean).join(" ");
}

export function QuizTable({
  quizzes,
  isLoading,
  isFetching,
  canManage,
  onConfigure,
  onEdit,
  onDelete,
}: QuizTableProps) {
  if (isLoading && quizzes.length === 0) {
    return <TableLoading columns={8} rows={6} />;
  }

  if (quizzes.length === 0) {
    return (
      <TableEmpty
        icon={ClipboardList}
        title="No quizzes found"
        description="Create a quiz to test candidates and employees."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Time limit</TableHead>
          <TableHead>Difficulty</TableHead>
          <TableHead className="text-right">Pass mark</TableHead>
          <TableHead className="text-right">Questions</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {quizzes.map((q) => (
          <TableRow key={q.id} className={cn("tabular-nums", isFetching && "opacity-70")}>
            <TableCell className="max-w-72">
              <div className="truncate font-medium" title={q.title}>
                {q.title}
              </div>
              {q.description && (
                <div className="truncate text-xs text-muted-foreground" title={q.description}>
                  {q.description}
                </div>
              )}
            </TableCell>
            <TableCell>{q.quiz_type?.name || "—"}</TableCell>
            <TableCell>
              <div>{formatDuration(q.duration)}</div>
              {!!q.duration && (
                <div className="text-xs text-muted-foreground">
                  {q.timer_type === "overall" ? "Whole quiz" : "Per question"}
                </div>
              )}
            </TableCell>
            <TableCell>
              <DifficultyBadge difficulty={q.difficulty} />
            </TableCell>
            <TableCell className="text-right">{q.passing_percentage ?? 0}%</TableCell>
            <TableCell className="text-right">{q.questions_count ?? 0}</TableCell>
            <TableCell>
              <Badge variant={q.is_active ? "success" : "secondary"}>
                {q.is_active ? "Active" : "Inactive"}
              </Badge>
            </TableCell>
            <TableCell className={stickyActionsClass}>
              <div className="flex items-center justify-end gap-1">
                <ActionButton
                  actionType={canManage ? "settings" : "view"}
                  tooltip={canManage ? "Edit questions" : "View questions"}
                  onClick={() => onConfigure(q)}
                />
                {canManage && (
                  <>
                    <ActionButton
                      actionType="edit"
                      tooltip="Edit quiz"
                      onClick={() => onEdit(q)}
                    />
                    <ActionButton
                      actionType="delete"
                      tooltip="Delete quiz"
                      onClick={() => onDelete(q)}
                    />
                  </>
                )}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
