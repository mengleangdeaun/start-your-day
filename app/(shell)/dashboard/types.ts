export interface HrDashboardSummary {
    total_employees: number;
    active_employees: number;
    total_candidates: number;
    total_job_postings: number;
    active_job_postings: number;
    total_interviews: number;
}

export interface CandidateBreakdown {
    applied: number;
    test_in_progress: number;
    test_completed: number;
    interviewing: number;
    shortlisted: number;
    rejected: number;
    hired: number;
}

export interface JobPostingBreakdown {
    published: number;
    draft: number;
    closed: number;
}

export interface InterviewBreakdown {
    scheduled: number;
    completed: number;
    cancelled: number;
    passed: number;
    failed: number;
}

export interface UpcomingInterview {
    id: number;
    interview_date: string;
    location?: string;
    meeting_link?: string;
    status: string;
    application?: {
        candidate?: {
            full_name: string;
            email: string;
            phone: string;
        };
        job_posting?: {
            title: string;
        };
    };
    job_application?: {
        candidate?: {
            full_name: string;
            email: string;
            phone: string;
        };
        job_posting?: {
            title: string;
        };
    };
}

export interface RecentCandidate {
    id: number;
    ulid: string;
    status: string;
    created_at: string;
    candidate?: {
        full_name: string;
        email: string;
        phone: string;
    };
    job_posting?: {
        title: string;
    };
}

export interface HrDashboardResponse {
    date_range: {
        start: string;
        end: string;
    };
    summary: HrDashboardSummary;
    candidate_breakdown: CandidateBreakdown;
    job_posting_breakdown: JobPostingBreakdown;
    interview_breakdown: InterviewBreakdown;
    upcoming_interviews: UpcomingInterview[];
    recent_candidates: RecentCandidate[];
}

export interface HrDashboardFilters {
    start_date?: string;
    end_date?: string;
    branch_id?: string | number;
    department_id?: string | number;
}
