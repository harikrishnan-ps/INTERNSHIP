import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse, DashboardStats } from '../models/shared.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  constructor(private api: ApiService) {}

  getStats(): Observable<ApiResponse<DashboardStats>> {
    return this.api.get<ApiResponse<DashboardStats>>('dashboard/stats');
  }

  getAnalytics(): Observable<ApiResponse<any>> {
    return this.api.get<ApiResponse<any>>('dashboard/analytics');
  }
}
