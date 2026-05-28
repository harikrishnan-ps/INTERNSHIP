export interface StudentProfile {
  id: number;
  name: string;
  email: string;
  college: string;
  cgpa: number;
  backlogCount: number;
  skills: string[];
  resumePath?: string;
  academicDocumentPath?: string;
  isVerified: boolean;
  createdAt: string;
  completionPercentage?: number; // Computed in frontend
}

export interface UpdateProfileRequest {
  name: string;
  college: string;
  cgpa: number;
  backlogCount: number;
  skills: string[];
}
