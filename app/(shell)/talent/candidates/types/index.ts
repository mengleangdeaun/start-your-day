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

export const statusConfig: Record<string, { label: string; className: string }> = {
  applied: { label: 'Applied', className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' },
  test_in_progress: { label: 'Quiz Testing', className: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300' },
  test_completed: { label: 'Quiz Completed', className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' },
  interviewing: { label: 'Interviewing', className: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' },
  shortlisted: { label: 'Shortlisted', className: 'bg-pink-100 text-pink-700 font-bold dark:bg-pink-900/40 dark:text-pink-300' },
  rejected: { label: 'Rejected', className: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300' },
  hired: { label: 'Hired', className: 'bg-green-100 text-green-700 font-bold dark:bg-green-900/40 dark:text-green-300' },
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
  ratings: {
    technical_knowledge: number;
    practical_skills: number;
    problem_solving: number;
    communication: number;
    relevant_experience: number;
    cultural_fit: number;
    attitude_professionalism: number;
  };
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