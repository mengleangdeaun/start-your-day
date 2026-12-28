"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { ArrowLeft, Briefcase, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { isPastDay } from "@/lib/today";
import { useTranslation } from "@/lib/i18n/use-translation";

import { usePublicJob } from "../hooks/useCareersJobs";
import { useApplyJob } from "../hooks/useCareersApply";
import { ApplicationSubmitResponse, ApplicationValues } from "../types";

import PersonalInformationSection from "./PersonalInformationSection";
import ProfessionalInformationSection from "./ProfessionalInformationSection";
import AdditionalQuestionsSection from "./AdditionalQuestionsSection";
import DocumentsUploadSection from "./DocumentsUploadSection";
import ApplicationChecklist from "./ApplicationChecklist";
import ApplicationFormSkeleton from "./skeletons/ApplicationFormSkeleton";
import { EmptyState } from "./EmptyState";
import { FieldName, fieldId } from "./FormFields";
import { SuccessPanel } from "./SuccessPanel";

interface ApplicationFormProps {
  slug: string;
}

const STEPS = [
  { label: "personal", title: "personalSection" },
  { label: "professional", title: "professionalSection" },
  { label: "documents", title: "documentsSection" },
  { label: "review", title: "checklistSection" },
];
const REVIEW = STEPS.length;

export function ApplicationForm({ slug }: ApplicationFormProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: job, isLoading, isError } = usePublicJob(slug);
  const applyMutation = useApplyJob();
  const [result, setResult] = useState<ApplicationSubmitResponse | null>(null);

  const form = useForm<ApplicationValues>({
    defaultValues: {
      full_name: "",
      email: "",
      phone: "",
      age: "",
      current_address: "",
      facebook: "",
      tiktok: "",
      linkedin: "",
      telegram: "",
      portfolio: "",
      other_links: "",
      current_position: "",
      current_company: "",
      years_experience: "",
      current_salary: "",
      expected_salary: "",
      how_heard_about: "",
      available_start_date: "",
      cover_letter: "",
      cv_file: null,
      answers: [],
    },
  });
  const { isDirty } = form.formState;

  // The step is in the address, so the phone's back button goes one step back and doesn't lose the form
  const [reached, setReached] = useState(1);
  const asked = Number(useSearchParams().get("step")) || 1;
  const step = Math.min(Math.max(1, asked), reached);
  const heading = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(step);

  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    window.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  if (isLoading) return <ApplicationFormSkeleton />;

  // Someone still filling in the form when the closing day ends may finish it
  const closed = isPastDay(job?.expiry_date) && !isDirty;

  if (!job || closed) {
    const message = closed
      ? "careers.jobDetail.closed"
      : isError
        ? "careers.jobList.fetchError"
        : "careers.jobDetail.notFound";
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <EmptyState
          icon={<Briefcase className="size-8" />}
          title={t(message)}
          actionText={t("careers.jobDetail.backToVacancies")}
          actionLink="/careers"
        />
      </div>
    );
  }

  if (result) {
    return (
      <SuccessPanel
        candidateUlid={result.candidate_ulid}
        botUsername={result.bot_username || "sccg_bot"}
      />
    );
  }

  const questions = job.custom_questions ?? [];
  const sending = applyMutation.isPending || applyMutation.isSuccess;

  const goTo = (target: number) => window.history.pushState(null, "", `?step=${target}`);

  const fieldsOf = (number: number): FieldName[] =>
    [
      ["full_name", "phone", "email", "age"] as FieldName[],
      ["years_experience", "current_salary", "expected_salary"] as FieldName[],
      ["cv_file", ...questions.map((_, index) => `answers.${index}` as const)] as FieldName[],
    ][number - 1] ?? [];

  /** Opens a step. Going forward, the current one must be right first. */
  const openStep = async (target: number) => {
    if (target > step) {
      const fields = fieldsOf(step);
      if (!(await form.trigger(fields))) {
        const wrong = fields.find((name) => form.getFieldState(name).invalid);
        if (wrong) document.getElementById(fieldId(wrong))?.focus();
        return;
      }
      setReached((prev) => Math.max(prev, target));
    }
    goTo(target);
  };

  const submit = async ({ answers, cv_file, ...texts }: ApplicationValues) => {
    const formData = new FormData();
    formData.append("job_posting_id", String(job.id));
    for (const [name, value] of Object.entries(texts)) {
      // The CRM fails when the email is missing, but takes an empty one
      if (value.trim() || name === "email") formData.append(name, value.trim());
    }
    if (questions.length) {
      // The CRM reads these as question → answer
      const byQuestion = questions.map((question, index) => [question.label, answers[index] ?? ""]);
      formData.append("custom_answers", JSON.stringify(Object.fromEntries(byQuestion)));
    }
    if (cv_file) formData.append("cv_file", cv_file);

    try {
      const response = await applyMutation.mutateAsync(formData);
      toast.success(t("careers.apply.validation.submitSuccess"));
      if (response.quiz_token) router.push(`/test/take/${response.quiz_token}`);
      else setResult(response);
    } catch {
      // Shown above the buttons
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (step < REVIEW) return openStep(step + 1);
    if (sending) return;
    return form.handleSubmit(submit, () => {
      // Something was changed for the worse after its step was checked
      const wrong = [1, 2, 3].find((number) =>
        fieldsOf(number).some((name) => form.getFieldState(name).invalid)
      );
      if (wrong) goTo(wrong);
    })();
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <Link
        href={`/careers/${slug}`}
        className="inline-flex items-center gap-1.5 rounded-lg text-sm text-muted-foreground transition-colors duration-120 hover:text-foreground pointer-coarse:min-h-11"
      >
        <ArrowLeft aria-hidden className="size-4" /> {t("careers.jobDetail.backToVacancy")}
      </Link>

      <h1 className="text-2xl font-semibold text-balance wrap-break-word">
        {t("careers.apply.submittingFor", { title: job.title })}
      </h1>

      <ol className="grid grid-cols-4 gap-2">
        {STEPS.map(({ label }, index) => {
          const number = index + 1;
          return (
            <li key={label}>
              <button
                type="button"
                disabled={number > reached || sending}
                aria-current={number === step ? "step" : undefined}
                onClick={() => openStep(number)}
                className={cn(
                  "w-full space-y-2 rounded-lg pb-1 text-left text-sm font-medium text-muted-foreground",
                  number === step && "text-foreground"
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "block h-1 rounded-full bg-secondary transition-colors duration-120",
                    number <= step && "bg-primary"
                  )}
                />
                <span className="block max-sm:sr-only">
                  {number}. {t(`careers.apply.steps.${label}`)}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <FormProvider {...form}>
        <form noValidate onSubmit={handleSubmit} className="space-y-6 rounded-xl bg-card p-5 sm:p-6">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground tabular-nums sm:hidden">
              {step} / {REVIEW}
            </p>
            <h2 ref={heading} tabIndex={-1} className="text-base font-semibold outline-none">
              {t(`careers.apply.${STEPS[step - 1].title}.title`)}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t(`careers.apply.${STEPS[step - 1].title}.subtitle`)}
            </p>
          </div>

          {/* Hidden, not removed: fields that aren't on the page are skipped when the form is checked */}
          <div hidden={step !== 1} className="space-y-6">
            <PersonalInformationSection />
          </div>
          <div hidden={step !== 2} className="space-y-6">
            <ProfessionalInformationSection />
          </div>
          <div hidden={step !== 3} className="space-y-6">
            <DocumentsUploadSection />
            <AdditionalQuestionsSection questions={questions} />
          </div>
          {step === REVIEW && (
            <>
              <ApplicationChecklist questions={questions} onEdit={openStep} disabled={sending} />
              {applyMutation.isError && (
                <Alert variant="destructive">
                  {applyMutation.error.message || t("careers.apply.validation.submitError")}
                </Alert>
              )}
              <p className="text-sm text-muted-foreground">
                {t("careers.apply.checklistSection.termsNotice")}
              </p>
            </>
          )}

          <div className="flex justify-between gap-3 border-t pt-5">
            {step > 1 ? (
              <Button type="button" variant="secondary" disabled={sending} onClick={() => goTo(step - 1)}>
                {t("common.back")}
              </Button>
            ) : (
              <span />
            )}
            {/* A new button for the review, so a double click on "Next" can't send the application */}
            <Button key={step === REVIEW ? "send" : "next"} type="submit" disabled={sending}>
              {sending && <Loader2 className="animate-spin" />}
              {t(
                step < REVIEW
                  ? "common.next"
                  : sending
                    ? "common.submitting"
                    : "careers.apply.checklistSection.submitApplication"
              )}
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
