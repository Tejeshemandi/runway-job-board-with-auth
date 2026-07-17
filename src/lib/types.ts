export type JobType = "Full-time" | "Part-time" | "Contract" | "Internship";
export type WorkMode = "Remote" | "Hybrid" | "Onsite";

export interface Job {
  id: string;
  role: string;
  company: string;
  location: string;
  work_mode: WorkMode;
  job_type: JobType;
  salary_min: number | null;
  salary_max: number | null;
  currency: string;
  tags: string[];
  description: string;
  requirements: string[];
  company_site?: string | null;
  posted_at: string; // ISO date
  closes_at: string | null; // ISO date
  status: "open" | "closed";
}

export interface Applicant {
  id?: string;
  job_id: string;
  name: string;
  email: string;
  resume_url: string | null;
  cover_note: string | null;
  applied_at?: string;
}
