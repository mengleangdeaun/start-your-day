import React from "react";
import { ClipboardList } from "lucide-react";
import { ActionButton } from "@/components/shared/action-button";
import { TableLoading } from "@/components/shared/table-loading";
import { TableEmpty } from "@/components/shared/table-empty";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Quiz } from "../../types/quiz";

interface QuizTableProps {
  quizzes: Quiz[];
  isLoading: boolean;
  isFetching?: boolean;
  onConfigure: (quiz: Quiz) => void;
  onEdit: (quiz: Quiz) => void;
  onDelete: (quiz: Quiz) => void;
}

export function QuizTable({
  quizzes,
  isLoading,
  isFetching,
  onConfigure,
  onEdit,
  onDelete,
}: QuizTableProps) {
  
  const getDifficultyBadge = (diff: string) => {
    switch (diff) {
      case "easy": return <span className="text-green-600 bg-green-500/10 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Easy</span>;
      case "medium": return <span className="text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Medium</span>;
      case "hard": return <span className="text-destructive bg-destructive/10 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Hard</span>;
      default: return diff;
    }
  };

  if (isLoading && quizzes.length === 0) {
    return <TableLoading columns={7} rows={6} />;
  }

  if (quizzes.length === 0) {
    return (
      <TableEmpty 
        icon={ClipboardList}
        title="No quizzes found"
        description="Create evaluation testing models to assess candidate capacity."
      />
    );
  }

  return (
    <div className="relative mt-4">
      {isFetching && !isLoading && (
        <>
          <style>{`
            @keyframes running-light {
              0% { transform: translateX(-100%); }
              100% { transform: translateX(300%); }
            }
          `}</style>
          <div className="absolute inset-x-0 -top-[1px] z-50 h-[2px] overflow-hidden bg-primary/10 rounded-t-lg">
            <div className="h-full w-1/3 bg-primary" style={{ animation: "running-light 1.2s infinite ease-in-out" }} />
          </div>
        </>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Timer Type</TableHead>
            <TableHead>Duration</TableHead>
            <TableHead>Difficulty</TableHead>
            <TableHead className="text-center">Pass %</TableHead>
            <TableHead className="text-center">Questions</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {quizzes.map((q) => (
            <TableRow key={q.id} className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}>
              <TableCell className="max-w-[250px]">
                <div className="font-semibold text-foreground truncate">{q.title}</div>
                <div className="text-[10px] text-muted-foreground truncate mt-0.5">
                  {q.description || "No description"}
                </div>
              </TableCell>
              <TableCell>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                  q.timer_type === 'overall' ? 'bg-muted text-muted-foreground' : 'bg-primary/10 text-primary'
                }`}>
                  {q.timer_type === 'overall' ? 'Overall Timer' : 'Per Question'}
                </span>
              </TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">
                {q.duration ? `${Math.floor(q.duration / 60)}m` : '-'}
              </TableCell>
              <TableCell>{getDifficultyBadge(q.difficulty)}</TableCell>
              <TableCell className="text-center font-medium text-muted-foreground">
                {q.passing_percentage ?? 0}%
              </TableCell>
              <TableCell className="text-center font-bold text-foreground">
                {q.questions_count ?? 0}
              </TableCell>
              <TableCell>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                  q.is_active ? 'bg-green-500/10 text-green-600 border-green-500/20' : 'bg-destructive/10 text-destructive border-destructive/20'
                }`}>
                  {q.is_active ? "Active" : "Inactive"}
                </span>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <ActionButton 
                    actionType="settings" 
                    tooltip="Configure Questions" 
                    onClick={() => onConfigure(q)} 
                    className="text-primary hover:text-primary hover:bg-primary/10"
                  />
                  <ActionButton actionType="edit" onClick={() => onEdit(q)} />
                  <ActionButton actionType="delete" onClick={() => onDelete(q)} />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}