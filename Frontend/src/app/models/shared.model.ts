export interface Material {
  id: number;
  title: string;
  description: string;
  filePath?: string;
  linkUrl?: string;
  createdAt: string;
}

export interface Feedback {
  id: number;
  studentId: number;
  studentName?: string;
  feedbackMessage: string;
  createdAt: string;
}

export interface FeedbackForm {
  isOpen: boolean;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: unknown;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page?: number;
  limit?: number;
}

export interface DashboardStats {
  totalStudents: number;
  totalInternships: number;
  activeInternships: number;
  expiredInternships: number;
  totalApplications: number;
  pendingApplications: number;
  acceptedApplications: number;
  rejectedApplications: number;
  totalStudyMaterials: number;
  totalFeedbacks: number;
  verifiedStudents: number;
  unverifiedStudents: number;
}
