import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';
import { Application, ApplicationFilter } from '../models/application.model';
import { ApiResponse, PaginatedResponse } from '../models/shared.model';

@Injectable({ providedIn: 'root' })
export class ApplicationService {
  constructor(private api: ApiService) {}

  applyForInternship(internshipId: number): Observable<ApiResponse<null>> {
    return this.api.post<ApiResponse<null>>(`students/apply/${internshipId}`, {});
  }

  getMyApplications(filter?: ApplicationFilter): Observable<ApiResponse<PaginatedResponse<Application>>> {
    return this.api.get<ApiResponse<PaginatedResponse<Application> | Application[]>>('students/applications', filter as Record<string, string | number | boolean>).pipe(
      map(res => {
        if (Array.isArray(res.data)) {
          return {
            ...res,
            data: {
              data: res.data,
              total: res.data.length
            }
          } as ApiResponse<PaginatedResponse<Application>>;
        }
        return res as ApiResponse<PaginatedResponse<Application>>;
      })
    );
  }

  getAllApplications(filter?: ApplicationFilter): Observable<ApiResponse<PaginatedResponse<Application>>> {
    return this.api.get<ApiResponse<PaginatedResponse<Application> | Application[]>>('applications', filter as Record<string, string | number | boolean>).pipe(
      map(res => {
        if (Array.isArray(res.data)) {
          return {
            ...res,
            data: {
              data: res.data,
              total: res.data.length
            }
          } as ApiResponse<PaginatedResponse<Application>>;
        }
        return res as ApiResponse<PaginatedResponse<Application>>;
      })
    );
  }

  getApplicationById(id: string): Observable<ApiResponse<Application>> {
    return this.api.get<ApiResponse<Application>>(`applications/${id}`);
  }

  updateApplicationStatus(id: number, status: 'Pending' | 'Accepted' | 'Rejected'): Observable<ApiResponse<null>> {
    return this.api.put<ApiResponse<null>>(`applications/${id}/status`, { status });
  }
}
