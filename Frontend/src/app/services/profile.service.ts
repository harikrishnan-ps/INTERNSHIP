import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { StudentProfile, UpdateProfileRequest } from '../models/student.model';
import { ApiResponse } from '../models/shared.model';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  constructor(private api: ApiService) {}

  getMyProfile(): Observable<ApiResponse<StudentProfile>> {
    return this.api.get<ApiResponse<StudentProfile>>('students/profile');
  }

  updateProfile(data: UpdateProfileRequest): Observable<ApiResponse<StudentProfile>> {
    return this.api.put<ApiResponse<StudentProfile>>('students/profile', data);
  }

  uploadResume(file: File): Observable<ApiResponse<{ filePath: string }>> {
    const formData = new FormData();
    formData.append('file', file);
    return this.api.uploadFile<ApiResponse<{ filePath: string }>>('students/upload/resume', formData);
  }

  uploadAcademicDocument(file: File): Observable<ApiResponse<{ filePath: string }>> {
    const formData = new FormData();
    formData.append('file', file);
    return this.api.uploadFile<ApiResponse<{ filePath: string }>>('students/upload/document', formData);
  }
}
