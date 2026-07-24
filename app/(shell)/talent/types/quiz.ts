// ==========================================
// SHARED TYPES
// ==========================================
export interface Option {
  id?: number;
  ulid?: string;
  option_text: string;
  is_correct: boolean;
}

export type QuestionType = 'single_choice' | 'multiple_choice' | 'text';
export type DifficultyLevel = 'easy' | 'medium' | 'hard';
export type TimerType = 'overall' | 'per_question';

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  current_page: number;
  per_page: number;
  last_page?: number;
}

// ==========================================
// QUESTION BANK TYPES
// ==========================================
export interface BankQuestion {
  id: number;
  ulid: string;
  question_text: string;
  question_type: QuestionType;
  category?: string;
  tags?: string[];
  difficulty: DifficultyLevel;
  points: number;
  options: Option[];
  created_at?: string;
}

export interface BankQuestionPayload {
  question_text: string;
  question_type: QuestionType;
  category: string;
  tags: string[];
  difficulty: DifficultyLevel;
  points: number;
  options: Option[];
}

export interface QuestionBankQueryParams {
  search?: string;
  category?: string;
  tag?: string;
  difficulty?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc' | string;
  page?: number;
  per_page?: number;
}

export interface BankMetadataResponse {
  categories: string[];
  tags: string[];
}

export interface QuizType {
  id: number;
  ulid: string;
  name: string;
  description?: string;
  is_active?: boolean;
  created_at?: string;
}

export interface AssessmentType {
  id: number;
  ulid: string;
  name: string;
  description?: string;
  is_active?: boolean;
  created_at?: string;
}

// ==========================================
// QUIZ MODELS & BUILDER TYPES
// ==========================================
export interface Question {
  id?: number;
  ulid?: string;
  question_text: string;
  question_type: QuestionType;
  points: number;
  options: Option[];
}

export interface Quiz {
  id: number;
  ulid: string;
  title: string;
  description?: string;
  timer_type: TimerType;
  duration?: number | null; // in seconds
  passing_percentage?: number | null;
  points?: number;
  difficulty: DifficultyLevel;
  is_active: boolean;
  quiz_type_id?: number | null;
  quiz_type?: QuizType;
  questions_count?: number;
  questions?: Question[];
}

export interface QuizPayload {
  title: string;
  description: string;
  timer_type: TimerType;
  duration: number | null; // in seconds
  passing_percentage: number | null;
  difficulty: DifficultyLevel;
  is_active: boolean;
  quiz_type_id?: number | null;
}

export interface QuizQueryParams {
  search?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc' | string;
  page?: number;
  per_page?: number;
  all?: boolean;
}