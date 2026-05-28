import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';
import { InternshipFilter, Internship, CreateInternshipRequest } from '../models/internship.model';
import { ApiResponse, PaginatedResponse } from '../models/shared.model';

@Injectable({ providedIn: 'root' })
export class InternshipService {
  constructor(private api: ApiService) {}

  getInternships(filter?: InternshipFilter): Observable<ApiResponse<PaginatedResponse<Internship>>> {
    return this.api.get<ApiResponse<PaginatedResponse<Internship> | Internship[]>>('internships', filter as Record<string, string | number | boolean>).pipe(
      map(res => {
        if (Array.isArray(res.data)) {
          return {
            ...res,
            data: {
              data: res.data,
              total: res.data.length
            }
          } as ApiResponse<PaginatedResponse<Internship>>;
        }
        return res as ApiResponse<PaginatedResponse<Internship>>;
      })
    );
  }

  getInternshipById(id: string): Observable<ApiResponse<Internship>> {
    return this.api.get<ApiResponse<Internship>>(`internships/${id}`);
  }

  getEligibleInternships(): Observable<ApiResponse<PaginatedResponse<Internship>>> {
    return this.api.get<ApiResponse<PaginatedResponse<Internship> | Internship[]>>('students/internships').pipe(
      map(res => {
        if (Array.isArray(res.data)) {
          return {
            ...res,
            data: {
              data: res.data,
              total: res.data.length
            }
          } as ApiResponse<PaginatedResponse<Internship>>;
        }
        return res as ApiResponse<PaginatedResponse<Internship>>;
      })
    );
  }

  createInternship(data: CreateInternshipRequest): Observable<ApiResponse<Internship>> {
    return this.api.post<ApiResponse<Internship>>('internships', data);
  }

  updateInternship(id: string, data: Partial<CreateInternshipRequest>): Observable<ApiResponse<Internship>> {
    return this.api.put<ApiResponse<Internship>>(`internships/${id}`, data);
  }

  deleteInternship(id: string): Observable<ApiResponse<{ message: string }>> {
    return this.api.delete<ApiResponse<{ message: string }>>(`internships/${id}`);
  }
}
