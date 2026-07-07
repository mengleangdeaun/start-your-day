import React from "react";
import { Database, CircleDot, ListChecks, AlignLeft } from "lucide-react";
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
import { BankQuestion } from "../../types/quiz";

interface QuestionBankTableProps {
  questions: BankQuestion[];
  isLoading: boolean;
  isFetching?: boolean;
  onEdit: (q: BankQuestion) => void;
  onDelete: (q: BankQuestion) => void;
}

export function QuestionBankTable({
  questions,
  isLoading,
  isFetching,
  onEdit,
  onDelete,
}: QuestionBankTableProps) {
  
  const getTypeBadge = (type: string) => {
    switch (type) {
      case "single_choice":
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20"><CircleDot className="h-3 w-3" /> Single</span>;
      case "multiple_choice":
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20"><ListChecks className="h-3 w-3" /> Multiple</span>;
      case "text":
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-muted text-muted-foreground border border-border"><AlignLeft className="h-3 w-3" /> Text</span>;
      default:
        return type;
    }
  };

  const getDifficultyBadge = (diff: string) => {
    switch (diff) {
      case "easy": return <span className="text-green-600 bg-green-500/10 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Easy</span>;
      case "medium": return <span className="text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Medium</span>;
      case "hard": return <span className="text-destructive bg-destructive/10 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Hard</span>;
      default: return diff;
    }
  };

  if (isLoading && questions.length === 0) {
    return <TableLoading columns={7} rows={6} />;
  }

  if (questions.length === 0) {
    return (
      <TableEmpty 
        icon={Database}
        title="No questions found"
        description="Add questions to the global repository to select them in quizzes later."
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
            <TableHead>Question</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Category & Tags</TableHead>
            <TableHead>Difficulty</TableHead>
            <TableHead className="text-center">Points</TableHead>
            <TableHead className="text-center">Choices</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {questions.map((q) => (
            <TableRow key={q.id} className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}>
              <TableCell className="font-medium text-foreground max-w-[300px] whitespace-pre-wrap leading-relaxed">
                {q.question_text}
              </TableCell>
              <TableCell>{getTypeBadge(q.question_type)}</TableCell>
              <TableCell className="max-w-[200px]">
                <div className="flex flex-wrap gap-1">
                  {q.category && (
                    <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-muted text-muted-foreground border">
                      {q.category}
                    </span>
                  )}
                  {q.tags && q.tags.map(tg => (
                    <span key={tg} className="px-1.5 py-0.5 text-[9px] font-semibold rounded bg-blue-500/10 text-blue-600 dark:text-blue-400">
                      {tg}
                    </span>
                  ))}
                </div>
              </TableCell>
              <TableCell>{getDifficultyBadge(q.difficulty)}</TableCell>
              <TableCell className="text-center font-bold text-muted-foreground">{q.points}</TableCell>
              <TableCell className="text-center text-xs text-muted-foreground">
                {q.question_type === 'text' ? '-' : `${q.options?.length || 0} options`}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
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