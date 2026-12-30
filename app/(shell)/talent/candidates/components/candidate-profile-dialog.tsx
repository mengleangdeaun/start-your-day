import React, { useState, useEffect } from "react";
import { AlertCircle, ArrowDownToLine, Loader2, Maximize2, Plus, Star } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { ActionButton } from "@/components/shared/action-button";
import { FormSelect } from "@/components/form-select";
import { FilePreview } from "@/components/shared/file-preview";
import { useAuth } from "@/hooks/use-auth";
import {
  Application,
  interviewStatusConfig,
  ratingLabels,
  recommendationConfig,
  statusConfig,
  toOptions,
} from "../types";

const blockClass = "rounded-lg bg-muted p-4";
const linkClass = "font-medium text-primary underline-offset-4 hover:underline";
const ratingKeys = Object.keys(ratingLabels) as (keyof typeof ratingLabels)[];

const formatMoney = (value?: string) => (value ? `$${Number(value).toLocaleString()}` : "—");

/** Candidates can type a start date in words, so text that isn't a date is shown as it is. */
function formatDay(value?: string) {
  if (!value) return "N/A";
  const date = new Date(value);
  return isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

interface CandidateProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  app: Application | null;
  isLoading: boolean;
  onStatusChange: (ulid: string, status: string) => void;
  onScheduleInterview: (app: Application, interview?: any) => void;
  onAddFeedback: (app: Application) => void;
  onDeleteInterview: (ulid: string) => void;
}

export function CandidateProfileDialog({
  open,
  onOpenChange,
  app,
  isLoading,
  onStatusChange,
  onScheduleInterview,
  onAddFeedback,
  onDeleteInterview,
}: CandidateProfileDialogProps) {
  const { hasPermission } = useAuth();
  const canManageInterviews = hasPermission("manage_interviews");

  const [isCvPreviewOpen, setIsCvPreviewOpen] = useState(false);
  const [cvBlobUrl, setCvBlobUrl] = useState<string | null>(null);
  const [isDocFileType, setIsDocFileType] = useState(false);
  const [cvError, setCvError] = useState(false);

  const profile = app?.candidate;
  const rawCvUrl = profile?.cv_url || "";
  const candidateName = profile?.full_name || "Candidate";
  // The CRM looks candidates up by ULID, not by numeric id
  const cvUrl = profile?.ulid && rawCvUrl
    ? `/api/talent/candidates/${profile.ulid}/cv?name=${encodeURIComponent(candidateName)}`
    : "";
  const hasCv = Boolean(cvUrl);

  // Derived loading state to avoid calling setState synchronously within an effect body (React 19 pattern)
  const isCvLoading = Boolean(open && cvUrl && hasCv && !cvBlobUrl && !cvError);

  // Load PDF / Document as in-memory Blob to prevent browser auto-downloads when embedding in iframe
  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;

    if (open && cvUrl && hasCv) {
      fetch(cvUrl)
        .then((res) => {
          if (!res.ok) {
            if (active) setCvError(true);
            return null;
          }
          const contentType = (res.headers.get("content-type") || "").toLowerCase();
          const isDoc =
            contentType.includes("word") ||
            contentType.includes("officedocument") ||
            contentType.includes("msword") ||
            rawCvUrl.toLowerCase().endsWith(".doc") ||
            rawCvUrl.toLowerCase().endsWith(".docx");

          if (isDoc && active) {
            setIsDocFileType(true);
          }
          return res.blob();
        })
        .then((blob) => {
          if (!active || !blob) return;
          const isDoc =
            blob.type.includes("word") ||
            blob.type.includes("officedocument") ||
            blob.type.includes("msword") ||
            rawCvUrl.toLowerCase().endsWith(".doc") ||
            rawCvUrl.toLowerCase().endsWith(".docx");

          if (isDoc) {
            setIsDocFileType(true);
          }

          const pdfBlob = new Blob([blob], {
            type: isDoc ? blob.type : "application/pdf",
          });

          createdUrl = URL.createObjectURL(pdfBlob);
          setCvBlobUrl(createdUrl);
        })
        .catch((err) => {
          if (!active) return;
          console.warn("CV loading warning:", err);
          setCvError(true);
        });
    } else {
      setCvBlobUrl(null);
      setIsDocFileType(false);
      setCvError(false);
    }

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [open, cvUrl, hasCv, rawCvUrl]);

  if (!app && !isLoading) return null;

  const downloadFileName = `${candidateName}_CV.${isDocFileType ? "docx" : "pdf"}`;

  const facts = [
    ["Applying for", app?.job_posting?.title || "N/A"],
    ["Applied", formatDay(app?.created_at)],
    ["Age", profile?.age],
    ["Address", profile?.current_address],
    [
      "Current job",
      [profile?.current_position, profile?.current_company && `(${profile.current_company})`]
        .filter(Boolean)
        .join(" "),
    ],
    ["Experience", profile?.years_experience ? `${profile.years_experience} years` : "N/A"],
    ["Current salary", formatMoney(profile?.current_salary)],
    ["Expected salary", formatMoney(profile?.expected_salary)],
    ["Source", profile?.how_heard_about || "N/A"],
    ["Can start", formatDay(profile?.available_start_date)],
  ].filter(([, value]) => value);

  const screeningAnswers = Object.entries(app?.custom_answers ?? {});

  const links = [
    ["Facebook", profile?.facebook, "https://"],
    ["LinkedIn", profile?.linkedin, "https://"],
    ["Telegram", profile?.telegram?.replace("@", ""), "https://t.me/"],
    ["TikTok", profile?.tiktok, "https://"],
    ["Portfolio", profile?.portfolio, "https://"],
    ["Other link", profile?.other_links, "https://"],
  ].filter(([, value]) => value) as [string, string, string][];

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex h-[90svh] flex-col gap-0 p-0 sm:max-w-6xl">
          <DialogHeader className="border-b p-5 pr-12">
            <DialogTitle>{profile?.full_name || "Candidate"}</DialogTitle>
            <DialogDescription>
              {[profile?.email, profile?.phone].filter(Boolean).join(" · ")}
            </DialogDescription>
          </DialogHeader>

          {isLoading || !app ? (
            <div className="flex flex-1 items-center justify-center">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="grid min-h-0 flex-1 gap-6 overflow-y-auto p-5 lg:grid-cols-3">
              <div className="min-w-0 space-y-6">
                <div className="space-y-1.5">
                  <span className="block font-medium">Pipeline status</span>
                  {hasPermission("manage_candidates") ? (
                    <FormSelect
                      value={app.status}
                      onValueChange={(val) => val && onStatusChange(app.ulid, val)}
                      options={toOptions(statusConfig)}
                    />
                  ) : (
                    <Badge variant={statusConfig[app.status]?.variant ?? "secondary"}>
                      {statusConfig[app.status]?.label ?? app.status}
                    </Badge>
                  )}
                </div>

                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
                  {facts.map(([label, value]) => (
                    <React.Fragment key={label}>
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="min-w-0 wrap-break-word">{value}</dd>
                    </React.Fragment>
                  ))}
                  <dt className="text-muted-foreground">Links</dt>
                  <dd className="flex min-w-0 flex-wrap gap-x-3 gap-y-1">
                    {links.length === 0 && "None"}
                    {links.map(([label, value, prefix]) => (
                      <a
                        key={label}
                        href={value.startsWith("http") ? value : `${prefix}${value}`}
                        target="_blank"
                        rel="noreferrer"
                        className={linkClass}
                      >
                        {label}
                      </a>
                    ))}
                  </dd>
                </dl>

                {hasCv && (
                  <section className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-semibold">CV</h3>
                      <div className="flex gap-1">
                        {cvBlobUrl && !isDocFileType && (
                          <Button variant="ghost" size="sm" onClick={() => setIsCvPreviewOpen(true)}>
                            <Maximize2 /> Expand
                          </Button>
                        )}
                        <a
                          href={cvUrl}
                          download={downloadFileName}
                          className={buttonVariants({ variant: "ghost", size: "sm" })}
                        >
                          <ArrowDownToLine /> Download
                        </a>
                      </div>
                    </div>

                    <div className="flex h-88 flex-col items-center justify-center overflow-hidden rounded-lg bg-muted text-center text-muted-foreground">
                      {isCvLoading ? (
                        <Loader2 aria-label="Loading CV" className="size-6 animate-spin" />
                      ) : cvError ? (
                        <>
                          <AlertCircle aria-hidden className="mb-2 size-6 text-destructive" />
                          <p className="px-4">The CV could not be loaded.</p>
                        </>
                      ) : isDocFileType ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element -- small local SVG */}
                          <img src="/vector/DOC.svg" alt="" className="mb-3 size-12 object-contain" />
                          <p className="px-4">Word files can&apos;t be shown here. Download it to read it.</p>
                        </>
                      ) : (
                        cvBlobUrl && (
                          <iframe
                            title={`CV of ${candidateName}`}
                            src={`${cvBlobUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
                            className="size-full border-0"
                          />
                        )
                      )}
                    </div>
                  </section>
                )}
              </div>

              <div className="min-w-0 space-y-8 lg:col-span-2">
                {profile?.cover_letter && (
                  <section className="space-y-3">
                    <h3 className="text-base font-semibold">Cover letter</h3>
                    <p className={`${blockClass} whitespace-pre-line`}>{profile.cover_letter}</p>
                  </section>
                )}

                {screeningAnswers.length > 0 && (
                  <section className="space-y-3">
                    <h3 className="text-base font-semibold">Screening questions</h3>
                    <dl className={`${blockClass} space-y-3`}>
                      {screeningAnswers.map(([question, answer]) => (
                        <div key={question} className="space-y-1">
                          <dt className="text-muted-foreground">{question}</dt>
                          <dd className="wrap-break-word whitespace-pre-line">
                            {(Array.isArray(answer) ? answer.join(", ") : answer) || "No answer"}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                )}

                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold">Interviews</h3>
                    {canManageInterviews && (
                      <Button variant="secondary" size="sm" onClick={() => onScheduleInterview(app)}>
                        <Plus /> Schedule interview
                      </Button>
                    )}
                  </div>

                  {app.interviews?.length ? (
                    app.interviews.map((int: any) => {
                      const status = interviewStatusConfig[int.status];
                      return (
                        <div key={int.id} className={`${blockClass} space-y-1`}>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-medium tabular-nums">
                                {new Date(int.interview_date).toLocaleString("en-US", {
                                  dateStyle: "medium",
                                  timeStyle: "short",
                                })}
                              </span>
                              <Badge variant={status?.variant ?? "secondary"}>
                                {status?.label ?? int.status}
                              </Badge>
                            </div>
                            {canManageInterviews && (
                              <div className="-mt-1 -mr-1 flex">
                                <ActionButton
                                  actionType="edit"
                                  tooltip="Edit / Reschedule"
                                  onClick={() => onScheduleInterview(app, int)}
                                />
                                <ActionButton
                                  actionType="delete"
                                  tooltip="Delete Interview"
                                  onClick={() => onDeleteInterview(int.ulid)}
                                />
                              </div>
                            )}
                          </div>
                          <p className="wrap-break-word text-muted-foreground">
                            {int.location_or_link || "Online / not specified"}
                          </p>
                          <p className="text-muted-foreground">
                            With{" "}
                            {int.interviewers?.map((i: any) => i.full_name || i.name).join(", ") ||
                              "no interviewer yet"}
                          </p>
                          {int.notes && <p className="pt-1 whitespace-pre-line">{int.notes}</p>}
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-muted-foreground">No interviews scheduled yet.</p>
                  )}
                </section>

                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold">Interview feedback</h3>
                    {canManageInterviews && (
                      <Button variant="secondary" size="sm" onClick={() => onAddFeedback(app)}>
                        <Plus /> Add feedback
                      </Button>
                    )}
                  </div>

                  {app.feedbacks?.length ? (
                    app.feedbacks.map((f: any, fIdx: number) => {
                      const recommendation = recommendationConfig[f.recommendation];
                      return (
                        <div key={fIdx} className={`${blockClass} space-y-3`}>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium">{f.interviewer?.full_name || "System"}</span>
                            <Badge variant={recommendation?.variant ?? "secondary"}>
                              {recommendation?.label ?? f.recommendation}
                            </Badge>
                          </div>

                          {f.ratings && (
                            <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
                              {ratingKeys
                                .filter((key) => f.ratings[key] !== undefined)
                                .map((key) => (
                                  <div key={key} className="flex items-center justify-between gap-2">
                                    <dt className="text-muted-foreground">{ratingLabels[key]}</dt>
                                    <dd className="flex items-center gap-1 tabular-nums">
                                      <Star aria-hidden className="size-3.5 fill-warning text-warning" />
                                      {f.ratings[key]} / 5
                                    </dd>
                                  </div>
                                ))}
                            </dl>
                          )}

                          {f.comments && <p className="whitespace-pre-line">{f.comments}</p>}
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-muted-foreground">No interview feedback yet.</p>
                  )}
                </section>
              </div>
            </div>
          )}

          {cvBlobUrl && !isDocFileType && (
            <FilePreview
              files={[
                {
                  url: cvBlobUrl,
                  name: `CV of ${candidateName}`,
                  type: "application/pdf",
                  downloadName: downloadFileName,
                },
              ]}
              index={isCvPreviewOpen ? 0 : null}
              onChange={(index) => setIsCvPreviewOpen(index !== null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
