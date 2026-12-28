export type ResourceType = 'google_slide' | 'canva' | 'google_doc' | 'pdf' | 'video' | 'other';
export type ResourceStatus = 'active' | 'inactive';
export interface Department {
  id: number;
  name: string;
}

export interface Creator {
  id: number;
  name: string;
}

export interface TrainingResource {
  id: number;
  ulid: string;
  title: string;
  description?: string;
  resource_type: ResourceType;
  department_id?: number;
  link: string;
  embed_code?: string;
  status: ResourceStatus;
  created_by?: number;
  updated_by?: number;
  created_at: string;
  updated_at?: string;
  creator?: Creator;
  department?: Department;
}

export interface PaginatedResponse<T> {
  current_page: number;
  data: T[];
  first_page_url: string;
  last_page: number;
  per_page: number;
  total: number;
}

export interface TrainingFilters {
  page?: number;
  per_page?: number;
  search?: string;
  department_id?: string | number;
  resource_type?: string;
  status?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
  compact?: boolean;
}

export interface TrainingPayload {
  title: string;
  description?: string;
  resource_type: string;
  department_id?: string | number;
  link: string;
  embed_code?: string;
  status: string;
}

export const resourceTypeLabels: Record<ResourceType, string> = {
  google_slide: "Google Slides",
  canva: "Canva",
  google_doc: "Google Docs",
  pdf: "PDF",
  video: "Video",
  other: "Other",
};

export const resourceTypeOptions = Object.entries(resourceTypeLabels).map(([value, label]) => ({
  value,
  label,
}));
