"use client";

import { PermissionGuard } from "@/components/shared/permission-guard";
import {
  getQuizTypesAction,
  createQuizTypeAction,
  updateQuizTypeAction,
  deleteQuizTypeAction,
} from "@/app/actions/quiz-actions";
import { TypeSettings } from "../components/type-settings";

export default function QuizTypesPage() {
  return (
    <PermissionGuard permission={["view_quizzes", "manage_quizzes"]}>
      <TypeSettings
        title="Quiz Types"
        description="Groups for quizzes, such as Compliance, Technical or Onboarding."
        noun="quiz type"
        nounPlural="quiz types"
        queryKey="quiz-types"
        managePermission="manage_quizzes"
        namePlaceholder="e.g. Compliance"
        activeHint="Available for new quizzes"
        deleteNote="A type that is used by a quiz cannot be deleted."
        actions={{
          list: () => getQuizTypesAction({ all: true }),
          create: createQuizTypeAction,
          update: updateQuizTypeAction,
          remove: deleteQuizTypeAction,
        }}
      />
    </PermissionGuard>
  );
}
