export type Role = 'CANDIDATE' | 'RECRUITER' | 'ADMIN';

export interface User {
  id: number;
  email: string;
  full_name: string;
  avatar_url?: string | null;
  role: Role;
}

export interface CvExperience {
  company: string;
  position: string;
  period: string;
  description: string;
}

export interface CvEducation {
  school: string;
  degree: string;
  period: string;
}

export interface CvData {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  experiences: CvExperience[];
  education: CvEducation[];
  projects: { name: string; link?: string; description: string }[];
}

export interface CvRecord {
  id: number;
  user_id: number;
  title: string;
  target_position: string;
  experience_years: number;
  skills: string[];
  cv_data: CvData;
  template_id: 'minimal-pro' | 'modern-emerald';
  is_public: boolean;
  view_count: number;
  updated_at: string;
  full_name?: string;
  avatar_url?: string | null;
}

export interface Job {
  id: number;
  company_id: number;
  title: string;
  salary_min: number | null;
  salary_max: number | null;
  currency: string;
  location: string | null;
  work_type: 'ONSITE' | 'HYBRID' | 'REMOTE';
  description: string;
  requirements: string;
  status: 'OPEN' | 'CLOSED';
  created_at: string;
  company_name?: string;
  company_logo?: string | null;
  company_location?: string | null;
  is_verified?: boolean;
  application_count?: number;
}

export interface Company {
  id: number;
  recruiter_id: number;
  name: string;
  logo_url?: string | null;
  website?: string | null;
  location?: string | null;
  company_size?: string | null;
  description?: string | null;
  is_verified: boolean;
  open_jobs_count?: number;
}
