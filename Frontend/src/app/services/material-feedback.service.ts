import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Material, Feedback, FeedbackForm } from '../models/shared.model';
import { ApiResponse } from '../models/shared.model';

@Injectable({ providedIn: 'root' })
export class MaterialService {
  constructor(private api: ApiService) {}

  getMaterials(): Observable<ApiResponse<Material[]>> {
    return this.api.get<ApiResponse<Material[]>>('materials');
  }

  uploadMaterial(title: string, description: string, file: File): Observable<ApiResponse<Material>> {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('file', file);
    return this.api.uploadFile<ApiResponse<Material>>('materials', formData);
  }

  addExternalLink(title: string, description: string, linkUrl: string): Observable<ApiResponse<Material>> {
    return this.api.post<ApiResponse<Material>>('materials/link', { title, description, linkUrl });
  }

  deleteMaterial(id: number): Observable<ApiResponse<{ message: string }>> {
    return this.api.delete<ApiResponse<{ message: string }>>(`materials/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class FeedbackService {
  constructor(private api: ApiService) {}

  getStudentFeedbackStatus(): Observable<ApiResponse<FeedbackForm>> {
    return this.api.get<ApiResponse<FeedbackForm>>('students/feedback/status');
  }

  submitFeedback(feedbackMessage: string): Observable<ApiResponse<null>> {
    return this.api.post<ApiResponse<null>>('students/feedback', { feedbackMessage });
  }

  getAllFeedback(): Observable<ApiResponse<Feedback[]>> {
    return this.api.get<ApiResponse<Feedback[]>>('feedback');
  }

  getFeedbackSettings(): Observable<ApiResponse<FeedbackForm>> {
    return this.api.get<ApiResponse<FeedbackForm>>('feedback/settings');
  }

  toggleFeedbackForm(isOpen: boolean): Observable<ApiResponse<FeedbackForm>> {
    return this.api.put<ApiResponse<FeedbackForm>>('feedback/settings', { isOpen });
  }
}
