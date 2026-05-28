export interface Internship {
  id: number;
  title: string;
  description: string;
  requiredSkills: string[];
  minimumCgpa: number;
  maximumBacklogs: number;
  deadline: string;
  openings: number;
  status: string; // "Active" | "Expired" | etc.
  createdAt: string;
  applicationCount: number;
}

export interface CreateInternshipRequest {
  title: string;
  description: string;
  requiredSkills: string[];
  minimumCgpa: number;
  maximumBacklogs: number;
  deadline: string;
  openings: number;
}

export interface InternshipFilter {
  search?: string;
  page?: number;
  limit?: number;
}
