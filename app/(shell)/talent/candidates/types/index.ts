export interface CandidateProfile {
  id: number;
  ulid: string;
  full_name: string;
  email: string;
  phone: string;
  cv_url?: string;
  cover_letter?: string;
  current_position?: string;
  current_company?: string;
  years_experience?: number;
  current_salary?: string;
  expected_salary?: string;
  how_heard_about?: string;
  age?: number;
  current_address?: string;
  facebook?: string;
  tiktok?: string;
  linkedin?: string;
  portfolio?: string;
  other_links?: string;
  telegram?: string;
  telegram_chat_id?: string;
  available_start_date?: string;
  tests?: any[];
}

type StatusConfig = Record<
  string,
  { label: string; variant: "secondary" | "info" | "success" | "destructive" }
>;

/** In the order of the pipeline. `variant` is the Badge variant. */
export const statusConfig: StatusConfig = {
  applied: { label: "Applied", variant: "secondary" },
  test_in_progress: { label: "Quiz Testing", variant: "info" },
  test_completed: { label: "Quiz Completed", variant: "info" },
  interviewing: { label: "Interviewing", variant: "info" },
  shortlisted: { label: "Shortlisted", variant: "info" },
  hired: { label: "Hired", variant: "success" },
  rejected: { label: "Rejected", variant: "destructive" },
};

export const interviewStatusConfig: StatusConfig = {
  scheduled: { label: "Scheduled", variant: "info" },
  completed: { label: "Completed", variant: "success" },
  cancelled: { label: "Cancelled", variant: "destructive" },
};

export const recommendationConfig: StatusConfig = {
  strong_reject: { label: "Strong reject", variant: "destructive" },
  reject: { label: "Reject", variant: "destructive" },
  backup: { label: "Backup", variant: "secondary" },
  maybe: { label: "Maybe", variant: "secondary" },
  shortlist: { label: "Shortlist for next round", variant: "info" },
  hire: { label: "Hire", variant: "success" },
  strong_hire: { label: "Strong hire", variant: "success" },
};

export const toOptions = (config: StatusConfig) =>
  Object.entries(config).map(([value, { label }]) => ({ value, label }));

export const ratingLabels = {
  technical_knowledge: "Technical knowledge",
  practical_skills: "Practical skills",
  problem_solving: "Problem solving",
  communication: "Communication",
  relevant_experience: "Relevant experience",
  cultural_fit: "Cultural fit",
  attitude_professionalism: "Attitude & professionalism",
};

export type ApplicationStatus = keyof typeof statusConfig;

export interface Application {
  id: number;
  ulid: string;
  candidate_id: number;
  job_posting_id: number;
  status: ApplicationStatus;
  custom_answers?: Record<string, any>;
  candidate?: CandidateProfile;
  job_posting?: { title: string; id: number };
  feedbacks?: any[];
  interviews?: any[];
  created_at?: string;
}

export interface CandidateFilters {
  search?: string;
  status?: string;
  job_posting_id?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
  page?: number;
  per_page?: number;
}

export interface InterviewFeedbackPayload {
  job_application_id: number;
  ratings: Record<keyof typeof ratingLabels, number>;
  comments: string;
  recommendation: 'shortlist' | 'reject' | 'hire' | 'maybe' | 'backup' | 'strong_hire' | 'strong_reject';
}

export interface InterviewPayload {
  ulid?: string;
  job_application_id: number;
  interview_date: string;
  location_or_link: string;
  notes: string;
  interviewer_ids: (string | number)[];
  status?: string;
}