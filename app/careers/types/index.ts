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
  duration: number; // in seconds
  questions: Question[];
}

export interface QuizSessionResponse {
  test_ulid: string;
  status: string;
  started_at: string | null;
  quiz: QuizData;
  candidate_ulid?: string;
  bot_username?: string;
}

export interface ApplicationSubmitResponse {
  message: string;
  candidate_ulid?: string;
  quiz_token?: string;
  bot_username?: string;
}
