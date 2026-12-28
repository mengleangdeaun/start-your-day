export interface CustomQuestion {
  label: string;
  type: "text" | "paragraph" | "select" | "checkbox";
  required: boolean;
  options?: string[];
}

export interface Job {
  id: number;
  ulid: string;
  title: string;
  slug: string;
  category?: { name: string };
  branch?: { name: string };
  department?: { name: string };
  employment_type: string;
  salary_min?: string;
  salary_max?: string;
  description: string;
  requirements?: string;
  benefits?: string;
  quiz_id?: number;
  expiry_date?: string;
  priority?: number;
  custom_questions?: CustomQuestion[];
}

/** The application form. The names are the ones the CRM reads. */
export interface ApplicationValues {
  full_name: string;
  email: string;
  phone: string;
  age: string;
  current_address: string;
  facebook: string;
  tiktok: string;
  linkedin: string;
  telegram: string;
  portfolio: string;
  other_links: string;
  current_position: string;
  current_company: string;
  years_experience: string;
  current_salary: string;
  expected_salary: string;
  how_heard_about: string;
  available_start_date: string;
  cover_letter: string;
  cv_file: File | null;
  /** In the order of the job's custom questions */
  answers: (string | string[])[];
}

export interface Option {
  id: number;
  option_text: string;
}

export interface Question {
  id: number;
  question_text: string;
  question_type: "single_choice" | "multiple_choice" | "text";
  points: number;
  options: Option[];
}

export interface QuizData {
  title: string;
  description: string;
  timer_type: "overall" | "per_question";
  duration: number | null; // in seconds, for the whole quiz or for each question; null is no limit
  questions: Question[];
}

export interface QuizSessionResponse {
  test_ulid: string;
  status: string;
  started_at: string | null;
  elapsed_ms?: number;
  quiz: QuizData;
  candidate_ulid?: string;
  bot_username?: string;
}

export interface QuizSession extends QuizSessionResponse {
  startedAt: number | null; // on this device's clock
}

export interface QuizAnswer {
  selected_options?: number[];
  text_answer?: string;
}

export interface QuizProgress {
  answers: Record<number, QuizAnswer>;
  index: number;
  questionStartedAt: number | null; // only moves in a quiz timed per question
}

export interface QuizSubmitResponse {
  candidate_ulid?: string;
  bot_username?: string;
}

export interface ApplicationSubmitResponse {
  message: string;
  candidate_ulid?: string;
  quiz_token?: string;
  bot_username?: string;
}
