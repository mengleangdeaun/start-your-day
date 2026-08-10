"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Briefcase, FileText, Send } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { usePublicJob } from "../hooks/useCareersJobs";
import { useApplyJob } from "../hooks/useCareersApply";

import PersonalInformationSection from "./PersonalInformationSection";
import ProfessionalInformationSection from "./ProfessionalInformationSection";
import AdditionalQuestionsSection from "./AdditionalQuestionsSection";
import DocumentsUploadSection from "./DocumentsUploadSection";
import ApplicationChecklist from "./ApplicationChecklist";
import ApplicationFormSkeleton from "./skeletons/ApplicationFormSkeleton";
import { EmptyState } from "./EmptyState";

interface ApplicationFormProps {
  slug: string;
}

import { useTranslation } from "@/lib/i18n/use-translation";

export function ApplicationForm({ slug }: ApplicationFormProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: job, isLoading, isError } = usePublicJob(slug);
  const applyMutation = useApplyJob();

  // Personal Details
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [currentAddress, setCurrentAddress] = useState("");

  // Social Links
  const [facebook, setFacebook] = useState("");
  const [tiktok, setTiktok] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [portfolio, setPortfolio] = useState("");
  const [otherLinks, setOtherLinks] = useState("");
  const [telegram, setTelegram] = useState("");

  // Professional Details
  const [currentPosition, setCurrentPosition] = useState("");
  const [currentCompany, setCurrentCompany] = useState("");
  const [yearsExperience, setYearsExperience] = useState("");
  const [currentSalary, setCurrentSalary] = useState("");
  const [expectedSalary, setExpectedSalary] = useState("");
  const [howHeardAbout, setHowHeardAbout] = useState("");
  const [availableStartDate, setAvailableStartDate] = useState("");

  // Files & Statements
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [coverLetter, setCoverLetter] = useState("");

  // Custom Answers
  const [customAnswers, setCustomAnswers] = useState<Record<string, any>>({});

  // UI Flow States
  const [showChecklist, setShowChecklist] = useState(false);
  const [submittedSuccessfully, setSubmittedSuccessfully] = useState(false);
  const [candidateUlid, setCandidateUlid] = useState("");
  const [botUsername, setBotUsername] = useState("sccg_bot");

  if (isLoading) return <ApplicationFormSkeleton />;

  if (isError || !job) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <EmptyState
          icon={<Briefcase className="h-8 w-8" />}
          title={t("careers.jobDetail.notFound")}
          description={t("careers.jobDetail.notFound")}
          actionText={t("careers.jobDetail.backToVacancies")}
          actionLink="/careers"
        />
      </div>
    );
  }

  const handleCustomAnswerChange = (questionLabel: string, answer: any) => {
    setCustomAnswers((prev) => ({
      ...prev,
      [questionLabel]: answer,
    }));
  };

  const handleReviewClick = (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName || !phone || !cvFile) {
      toast.error("Please fill in all required fields (Name, Phone, and CV file).");
      return;
    }

    if (cvFile && cvFile.size > 10 * 1024 * 1024) {
      toast.error("CV file size exceeds the 10MB limit. Please upload a smaller file.");
      return;
    }

    const customQs = job.custom_questions || [];
    for (const q of customQs) {
      if (
        q.required &&
        (!customAnswers[q.label] ||
          (Array.isArray(customAnswers[q.label]) && customAnswers[q.label].length === 0))
      ) {
        toast.error(`Required field missing: ${q.label}`);
        return;
      }
    }

    setShowChecklist(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("job_posting_id", job.id.toString());
    formData.append("full_name", fullName);
    formData.append("email", email);
    formData.append("phone", phone);
    if (age) formData.append("age", age);
    if (currentAddress) formData.append("current_address", currentAddress);

    // Social links
    if (facebook) formData.append("facebook", facebook);
    if (tiktok) formData.append("tiktok", tiktok);
    if (linkedin) formData.append("linkedin", linkedin);
    if (portfolio) formData.append("portfolio", portfolio);
    if (otherLinks) formData.append("other_links", otherLinks);
    if (telegram) formData.append("telegram", telegram);

    // Professional details
    if (currentPosition) formData.append("current_position", currentPosition);
    if (currentCompany) formData.append("current_company", currentCompany);
    if (yearsExperience) formData.append("years_experience", yearsExperience);
    if (currentSalary) formData.append("current_salary", currentSalary);
    if (expectedSalary) formData.append("expected_salary", expectedSalary);
    if (howHeardAbout) formData.append("how_heard_about", howHeardAbout);
    if (availableStartDate) formData.append("available_start_date", availableStartDate);

    // Custom questions
    const formattedCustomAnswers = (job.custom_questions || []).map((q) => {
      const answer = customAnswers[q.label];
      return {
        label: q.label,
        type: q.type,
        value: Array.isArray(answer) ? answer.join(", ") : answer || "",
      };
    });
    formData.append("custom_questions_answers", JSON.stringify(formattedCustomAnswers));

    if (cvFile) formData.append("cv_file", cvFile);
    if (coverLetter) formData.append("cover_letter", coverLetter);

    try {
      const res = await applyMutation.mutateAsync(formData);
      toast.success("Application submitted successfully!");

      if (res.quiz_token) {
        // Redirect instantly to proctored quiz engine
        router.push(`/test/take/${res.quiz_token}`);
      } else {
        setCandidateUlid(res.candidate_ulid || "");
        setBotUsername(res.bot_username || "sccg_bot");
        setSubmittedSuccessfully(true);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to submit application");
    }
  };

  if (submittedSuccessfully) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <div className="p-8 border border-border bg-card text-center space-y-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mx-auto">
            <FileText className="h-7 w-7" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-foreground">{t("careers.apply.success.title")}</h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {t("careers.apply.success.description")}
            </p>
          </div>

          {candidateUlid && (
            <div className="p-4 border border-sky-500/30 bg-sky-500/10 text-left space-y-3">
              <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400">
                <Send className="h-4 w-4" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Get Application Updates via Telegram
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Connect with our HR bot to receive real-time application status updates and interview schedules.
              </p>
              <a
                href={`https://t.me/${botUsername}?start=cand_${candidateUlid}`}
                target="_blank"
                rel="noreferrer"
                className={cn(buttonVariants({ variant: "default", size: "sm" }), "w-full text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white")}
              >
                Link Telegram Bot
              </a>
            </div>
          )}

          <Link
            href="/careers"
            className={cn(buttonVariants({ variant: "default" }), "w-full text-xs font-semibold")}
          >
            {t("careers.apply.success.backHome")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 space-y-6">
      <Link
        href={`/careers/${slug}`}
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> {t("careers.jobDetail.backToVacancies")}
      </Link>

      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-foreground">{t("careers.apply.submittingFor", { title: job.title })}</h1>
        <p className="text-xs text-muted-foreground">{t("careers.apply.personalSection.subtitle")}</p>
      </div>

      {showChecklist ? (
        <ApplicationChecklist
          fullName={fullName}
          email={email}
          phone={phone}
          age={age}
          currentAddress={currentAddress}
          facebook={facebook}
          tiktok={tiktok}
          linkedin={linkedin}
          portfolio={portfolio}
          otherLinks={otherLinks}
          telegram={telegram}
          currentPosition={currentPosition}
          currentCompany={currentCompany}
          yearsExperience={yearsExperience}
          currentSalary={currentSalary}
          expectedSalary={expectedSalary}
          howHeardAbout={howHeardAbout}
          availableStartDate={availableStartDate}
          cvFile={cvFile}
          coverLetter={coverLetter}
          customQuestions={job.custom_questions || []}
          customAnswers={customAnswers}
          onEdit={() => setShowChecklist(false)}
          onSubmit={handleSubmit}
          submitting={applyMutation.isPending}
        />
      ) : (
        <form onSubmit={handleReviewClick} className="space-y-6">
          <PersonalInformationSection
            fullName={fullName}
            setFullName={setFullName}
            email={email}
            setEmail={setEmail}
            phone={phone}
            setPhone={setPhone}
            age={age}
            setAge={setAge}
            currentAddress={currentAddress}
            setCurrentAddress={setCurrentAddress}
            facebook={facebook}
            setFacebook={setFacebook}
            tiktok={tiktok}
            setTiktok={setTiktok}
            linkedin={linkedin}
            setLinkedin={setLinkedin}
            portfolio={portfolio}
            setPortfolio={setPortfolio}
            otherLinks={otherLinks}
            setOtherLinks={setOtherLinks}
            telegram={telegram}
            setTelegram={setTelegram}
          />

          <ProfessionalInformationSection
            currentPosition={currentPosition}
            setCurrentPosition={setCurrentPosition}
            currentCompany={currentCompany}
            setCurrentCompany={setCurrentCompany}
            yearsExperience={yearsExperience}
            setYearsExperience={setYearsExperience}
            currentSalary={currentSalary}
            setCurrentSalary={setCurrentSalary}
            expectedSalary={expectedSalary}
            setExpectedSalary={setExpectedSalary}
            howHeardAbout={howHeardAbout}
            setHowHeardAbout={setHowHeardAbout}
            availableStartDate={availableStartDate}
            setAvailableStartDate={setAvailableStartDate}
          />

          <AdditionalQuestionsSection
            customQuestions={job.custom_questions || []}
            customAnswers={customAnswers}
            onAnswerChange={handleCustomAnswerChange}
          />

          <DocumentsUploadSection
            cvFile={cvFile}
            setCvFile={setCvFile}
            coverLetter={coverLetter}
            setCoverLetter={setCoverLetter}
          />

          <div className="flex justify-end">
            <Button type="submit" size="lg" className="w-full sm:w-auto text-xs font-bold uppercase tracking-wider">
              {t("careers.apply.steps.review")}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
