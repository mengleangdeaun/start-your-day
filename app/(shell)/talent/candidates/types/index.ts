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

export type ApplicationStatus = 
  | 'applied' 
  | 'test_in_progress' 
  | 'test_completed' 
  | 'interviewing' 
  | 'shortlisted' 
  | 'rejected' 
  | 'hired';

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