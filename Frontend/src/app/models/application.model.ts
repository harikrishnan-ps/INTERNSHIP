import { StudentProfile } from './student.model';
import { Internship } from './internship.model';

export type ApplicationStatus = 'Pending' | 'Accepted' | 'Rejected';

export interface Application {
  id: number;
  internshipId: number;
  studentId: number;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
  internship?: Internship;
  student?: StudentProfile;
}

export interface ApplicationFilter {
  status?: ApplicationStatus;
  internshipId?: number;
  search?: string;
  page?: number;
  limit?: number;
}
